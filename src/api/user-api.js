import Boom from "@hapi/boom";
import Jwt from "@hapi/jwt";
import { db } from "../models/db.js";
import { UserCredentialsSpec, UserProfileSpec, UserSpec } from "../models/joi-schemas.js";

function issueToken(user, secret) {
  return Jwt.token.generate(
    { aud: "trailmate-sveltekit", iss: "trail-mate-api", sub: String(user._id) },
    { key: secret, algorithm: "HS256" },
    { ttlSec: 3600 },
  );
}

function authResponse(user, secret, h, status = 200) {
  return h.response({
    token: issueToken(user, secret),
    user: { _id: String(user._id), firstName: user.firstName, lastName: user.lastName, email: user.email },
  }).code(status);
}

export const userApi = {
  register: {
    validate: { payload: UserSpec },
    handler: async (request, h) => {
      try {
        const user = await db.userStore.addUser(request.payload);
        return authResponse(user, request.server.app.jwtSecret, h, 201);
      } catch (error) {
        if (error.code === 11000 || error.message.includes("already exists")) {
          return Boom.conflict("An account with that email already exists.");
        }
        throw error;
      }
    },
    tags: ["api"],
    description: "Create an account",
    notes: "Creates an account and returns a JWT for API access",
  },
  login: {
    validate: { payload: UserCredentialsSpec },
    handler: async (request, h) => {
      const user = await db.userStore.getUserByEmail(request.payload.email);
      if (!user || !(await db.userStore.verifyPassword(user, request.payload.password))) {
        return Boom.unauthorized("Invalid email or password.");
      }
      const safeUser = await db.userStore.getUserById(user._id);
      return authResponse(safeUser, request.server.app.jwtSecret, h);
    },
    tags: ["api"],
    description: "Log in to the API",
    notes: "Returns a JWT for API access",
  },
  findMe: { handler: (request) => db.userStore.getUserById(request.auth.credentials._id),
    tags: ["api"],
    description: "Get current user",
    notes: "Returns the details of the currently logged-in user",
   },
  updateMe: {
    validate: { payload: UserProfileSpec },
    handler: async (request) => {
      try {
        const user = await db.userStore.updateUser(request.auth.credentials._id, request.payload);
        if (!user) return Boom.notFound("User not found");
        return user;
      } catch (error) {
        if (error.code === 11000 || error.message.includes("already exists")) return Boom.conflict("An account with that email already exists.");
        throw error;
      }
    },
    tags: ["api"],
    description: "Update current user",
    notes: "Updates the profile details of the currently logged-in user",
  },
};
