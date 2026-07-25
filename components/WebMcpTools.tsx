"use client";

import { useEffect } from "react";
import { RESTAURANTS } from "@/app/const/restaurants";

type Tool = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
  annotations: {
    readOnlyHint: boolean;
    untrustedContentHint: boolean;
  };
};

type ModelContext = {
  registerTool?: (tool: Tool, options?: { signal?: AbortSignal }) => Promise<void> | void;
  provideContext?: (context: { tools: Tool[] }) => void;
};

const publicRestaurants = RESTAURANTS.map((restaurant) => ({
  id: restaurant.id,
  name: restaurant.name,
  bookingUrl: restaurant.url ?? null,
}));

const tools: Tool[] = [
  {
    name: "list_dinner_restaurants",
    title: "List dinner restaurants",
    description: "List the Auckland restaurants supported by dinner time and their booking links.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    execute: async () => ({ restaurants: publicRestaurants }),
    annotations: {
      readOnlyHint: true,
      untrustedContentHint: false,
    },
  },
  {
    name: "check_dinner_availability",
    title: "Check dinner availability",
    description:
      "Check live Now Book It availability for one supported Auckland restaurant, date, and party size.",
    inputSchema: {
      type: "object",
      properties: {
        restaurant: {
          type: "string",
          description: "A supported restaurant name or ID from list_dinner_restaurants.",
        },
        date: {
          type: "string",
          format: "date",
          description: "Date in YYYY-MM-DD format.",
        },
        partySize: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          description: "Number of people.",
        },
      },
      required: ["restaurant", "date", "partySize"],
      additionalProperties: false,
    },
    execute: async (input) => {
      const requested = typeof input.restaurant === "string" ? input.restaurant.trim().toLowerCase() : "";
      const date = typeof input.date === "string" ? input.date.trim() : "";
      const partySize =
        typeof input.partySize === "number" ? Math.floor(input.partySize) : Number.NaN;

      const restaurant = RESTAURANTS.find(
        (candidate) =>
          candidate.id === requested ||
          candidate.name.toLowerCase() === requested ||
          candidate.name.toLowerCase().includes(requested),
      );

      if (!restaurant || !requested) {
        return {
          error: "That restaurant is not supported.",
          restaurants: publicRestaurants,
        };
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return { error: "Use a date in YYYY-MM-DD format." };
      }
      if (!Number.isInteger(partySize) || partySize < 1 || partySize > 20) {
        return { error: "Party size must be between 1 and 20." };
      }

      const params = new URLSearchParams({
        venueId: restaurant.id,
        date,
        numPeople: String(partySize),
      });
      const response = await fetch(`/api/getAvailability?${params}`);
      const body = await response.json();
      if (!response.ok) {
        return {
          error: body.error ?? "Availability was unavailable.",
          status: response.status,
        };
      }

      return {
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          bookingUrl: restaurant.url ?? null,
        },
        date,
        partySize,
        services: body.services ?? [],
        reminder: "Availability can change. Complete the reservation on the restaurant booking site.",
      };
    },
    annotations: {
      readOnlyHint: true,
      untrustedContentHint: true,
    },
  },
];

export function WebMcpTools() {
  useEffect(() => {
    const controller = new AbortController();
    const documentContext = (document as Document & { modelContext?: ModelContext }).modelContext;
    const navigatorContext = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;

    if (documentContext?.registerTool) {
      for (const tool of tools) {
        void documentContext.registerTool(tool, { signal: controller.signal });
      }
    }

    if (navigatorContext?.registerTool) {
      for (const tool of tools) {
        void navigatorContext.registerTool(tool, { signal: controller.signal });
      }
    } else if (navigatorContext?.provideContext) {
      navigatorContext.provideContext({ tools });
    }

    return () => controller.abort();
  }, []);

  return null;
}
