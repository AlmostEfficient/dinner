const ORIGIN = "https://dinner.raza.lol";

export function GET() {
  return Response.json(
    {
      linkset: [
        {
          anchor: `${ORIGIN}/api`,
          "service-desc": [
            {
              href: `${ORIGIN}/openapi.json`,
              type: "application/openapi+json",
            },
          ],
          "service-doc": [
            {
              href: `${ORIGIN}/docs/api`,
              type: "text/markdown",
            },
          ],
        },
      ],
    },
    {
      headers: {
        "content-type": "application/linkset+json; charset=utf-8",
        "cache-control": "public, max-age=3600",
        "access-control-allow-origin": "*",
      },
    },
  );
}
