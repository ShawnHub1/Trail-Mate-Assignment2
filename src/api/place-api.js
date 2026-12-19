import Boom from "@hapi/boom";
import { db } from "../models/db.js";
import { PlaceSpec, PlaceUpdateSpec } from "../models/joi-schemas.js";

export const placeApi = {
  find: {
    handler: async (request) => db.placeStore.getUserPlaces(request.auth.credentials._id),
    tags: ["api"],
    description: "Get places for the current user",
  },
  findOne: {
    handler: async (request) => {
      const place = await db.placeStore.getPlaceById(request.params.id);
      if (!place || String(place.userId) !== String(request.auth.credentials._id)) return Boom.notFound("Place not found");
      return place;
    },
    tags: ["api"],
    description: "Get one of the current user's places",
  },
  create: {
    validate: { payload: PlaceSpec },
    handler: async (request, h) => {
      const place = await db.placeStore.addPlace({
        userId: request.auth.credentials._id,
        name: request.payload.name,
        description: request.payload.description,
        difficulty: request.payload.difficulty ?? "",
        category: request.payload.category ?? "",
        distanceKm: request.payload.distanceKm ?? null,        
        latitude: request.payload.latitude ?? null,
        longitude: request.payload.longitude ?? null,
      });
      return h.response(place).code(201);
    },
    tags: ["api"],
    description: "Create a place for the current user",
  },
  update: {
    validate: { payload: PlaceUpdateSpec },
    handler: async (request) => {
      const place = await db.placeStore.getPlaceById(request.params.id);
      if (!place || String(place.userId) !== String(request.auth.credentials._id)) return Boom.notFound("Place not found");
      return db.placeStore.updatePlace(place._id, request.payload, place.userId);
    },
    tags: ["api"],
    description: "Update one of the current user's places",
  },
    renderJson: {
    handler: async (request, h) => {
      const json = await db.placeStore.getPlaceJson(request.params.id, request.auth.credentials._id);
      if (!json) return Boom.notFound("Place not found");
      return h.response(json).type("application/json");
    },
    tags: ["api"],
    description: "Get one of the current user's places as JSON",
  },
  delete: {
    handler: async (request, h) => {
      const deleted = await db.placeStore.deletePlaceById(request.params.id, request.auth.credentials._id);
      if (!deleted) return Boom.notFound("Place not found");
      return h.response().code(204);
    },
    tags: ["api"],
    description: "Delete one of the current user's places",
  },
};
