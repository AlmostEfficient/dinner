const ORIGIN = "https://dinner.raza.lol";

export function GET() {
  return Response.json(
    {
      openapi: "3.1.0",
      info: {
        title: "dinner time public API",
        version: "1.0.0",
        description:
          "Read-only live availability for the Auckland restaurants supported by dinner time.",
      },
      servers: [{ url: ORIGIN }],
      paths: {
        "/api/getAvailability": {
          get: {
            summary: "Check restaurant availability",
            parameters: [
              {
                name: "venueId",
                in: "query",
                required: true,
                schema: { type: "string" },
              },
              {
                name: "date",
                in: "query",
                required: true,
                schema: { type: "string", format: "date" },
              },
              {
                name: "numPeople",
                in: "query",
                required: true,
                schema: { type: "integer", minimum: 1 },
              },
            ],
            responses: {
              "200": {
                description: "Available services and times, with contact instructions or dinnerWalkIn where applicable.",
                content: { "application/json": { schema: { type: "object" } } },
              },
              "400": { description: "Missing or invalid query parameters." },
              "502": { description: "Availability provider was unavailable." },
            },
          },
        },
      },
    },
    {
      headers: {
        "content-type": "application/openapi+json; charset=utf-8",
        "cache-control": "public, max-age=3600",
        "access-control-allow-origin": "*",
      },
    },
  );
}
