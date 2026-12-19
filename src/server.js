import Hapi from "@hapi/hapi";
import { randomBytes } from "node:crypto";
import Joi from "joi";
import Jwt from "@hapi/jwt";
import Vision from "@hapi/vision";
import dotenv from "dotenv";
import Handlebars from "handlebars";
import path from "path";
import { fileURLToPath } from "url";
import Cookie from "@hapi/cookie";
import Inert from "@hapi/inert";
import HapiSwagger from "hapi-swagger";
import { apiRoutes } from "./api-routes.js";
import { webRoutes } from "./web-routes.js";
import { usersController } from "./controllers/users-controller.js";
import { connectMongo } from "./models/mongo/connect.js";
import { db, useMongoStores } from "./models/db.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerOptions = {
  info: {
    title: "Trail Mate API",
    version: "0.1",
  },
};

async function init() {
  if (process.env.DATABASE_URL) {
    await connectMongo();
    useMongoStores();
    console.log("Connected to MongoDB.");
  } else {
    console.warn("DATABASE_URL is not set; using temporary in-memory storage.");
  }

  const server = Hapi.server({ port: Number(process.env.PORT) || 3000, host: process.env.HOST || "0.0.0.0" });

  let jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set in production.");
  }
  if (!jwtSecret) {
    jwtSecret = randomBytes(32).toString("hex");
    console.warn("JWT_SECRET is not set; using a temporary development secret. API tokens will stop working after restart.");
  }
  if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }
  server.app.jwtSecret = jwtSecret;

  const corsOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (process.env.NODE_ENV !== "production") {
    corsOrigins.push("http://localhost:5173", "http://127.0.0.1:5173");
  }
  const uniqueCorsOrigins = [...new Set(corsOrigins)];

await server.register([
  Jwt,
  Vision,
  Cookie,
  Inert,
  {
    plugin: HapiSwagger,
    options: swaggerOptions,
  },
]);

  server.auth.strategy("jwt", "jwt", {
    keys: { key: jwtSecret, algorithms: ["HS256"] },
    verify: {
      aud: "trailmate-sveltekit",
      iss: "trail-mate-api",
      sub: false,
      nbf: true,
      exp: true,
      maxAgeSec: 3600,
      timeSkewSec: 15,
    },
    validate: async (artifacts) => {
      const user = await db.userStore.getUserById(artifacts.decoded.payload.sub);
      return user ? { isValid: true, credentials: user } : { isValid: false };
    },
  });

  
  server.validator(Joi);
  server.auth.strategy("session", "cookie", {
    cookie: {
      name: process.env.COOKIE_NAME || "trailmate",
      password: process.env.COOKIE_PASSWORD,
      isSecure: process.env.NODE_ENV === "production",
      path: "/",
    },
    redirectTo: "/login",
    validate: usersController.validate,
  });
  server.auth.default("session");
  server.views({
    engines: { hbs: Handlebars },
    relativeTo: __dirname,
    path: "./views",
    layoutPath: "./views/layouts",
    partialsPath: "./views/partials",
    layout: true,
    isCached: false,
  });
  server.route(webRoutes);
  server.route(apiRoutes.map((route) => ({
    ...route,
    config: {
      ...route.config,
      cors: uniqueCorsOrigins.length ? { origin: uniqueCorsOrigins } : false,
    },
  })));
  await server.start();
  console.log("Server running on %s", server.info.uri);
}

init();
