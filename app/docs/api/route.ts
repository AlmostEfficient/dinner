const DOC = `# dinner time public API

The public API checks live availability through Now Book It, ResDiary, TableBuzz and SevenRooms for the restaurants supported by dinner time. It is read-only and does not make reservations.

## availability

\`GET /api/getAvailability?venueId={id}&date=YYYY-MM-DD&numPeople={number}\`

The response contains available services and time slots. A contact object gives direct booking instructions for groups. When dinnerWalkIn is true, guests can walk in for dinner. Use \`list_dinner_restaurants\` through WebMCP or [the Markdown catalogue](/index.md) to find supported venue IDs.

Availability can change. Complete any reservation on the restaurant's own booking page.

[OpenAPI description](/openapi.json)
`;

export function GET() {
  return new Response(DOC, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
