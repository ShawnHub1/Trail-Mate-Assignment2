import { placeApi } from "./api/place-api.js";
import { userApi } from "./api/user-api.js";

export const apiRoutes = [
  { method: "POST", path: "/api/users", config: { ...userApi.register, auth: false } },
  { method: "POST", path: "/api/users/authenticate", config: { ...userApi.login, auth: false } },
  { method: "GET", path: "/api/places", config: { ...placeApi.find, auth: "jwt" } },
  { method: "GET", path: "/api/users/me", config: { ...userApi.findMe, auth: "jwt" } },
  { method: "PUT", path: "/api/users/me", config: { ...userApi.updateMe, auth: "jwt" } },
  { method: "POST", path: "/api/places", config: { ...placeApi.create, auth: "jwt" } },
  { method: "GET", path: "/api/places/{id}", config: { ...placeApi.findOne, auth: "jwt" } },
  { method: "GET", path: "/api/places/{id}.json", config: { ...placeApi.renderJson, auth: "jwt" } },
  { method: "PUT", path: "/api/places/{id}", config: { ...placeApi.update, auth: "jwt" } },
  { method: "DELETE", path: "/api/places/{id}", config: { ...placeApi.delete, auth: "jwt" } },
];
