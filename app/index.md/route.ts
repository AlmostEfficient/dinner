import { RESTAURANTS } from "@/app/const/restaurants";

export const dynamic = "force-dynamic";

export function GET() {
  const restaurants = RESTAURANTS.map((restaurant) => {
    const booking = restaurant.url
      ? `[booking page](${restaurant.url})`
      : "booking page unavailable";
    return [
      `- ${restaurant.name} (venue ID ${restaurant.id}), ${booking}`,
      `Estimated food per person NZD ${restaurant.food.join("–")} before drinks.`,
      restaurant.group, restaurant.notes, `BYO · ${restaurant.byo ?? "Confirm with venue"}.`,
      restaurant.groupUrl, restaurant.email, restaurant.phone,
    ].filter(Boolean).join(" ");
  }).join("\n");

  const markdown = `---
title: dinner time
description: check live dinner availability at a small list of Auckland restaurants
---

# dinner time

Check live table availability at supported Auckland restaurants by date and party size. No account is needed. Availability can change, and reservations are completed on the restaurant's own booking page.

Browsers with WebMCP support can use the read-only \`list_dinner_restaurants\` and \`check_dinner_availability\` tools.

## supported restaurants

${restaurants}

## public API

\`GET https://dinner.raza.lol/api/getAvailability?venueId={id}&date=YYYY-MM-DD&numPeople={number}\`

The response lists currently available services and times reported by the booking provider. See the [API description](https://dinner.raza.lol/docs/api).
`;

  return new Response(markdown, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=300, stale-while-revalidate=3600",
      "content-signal": "ai-train=no, search=yes, ai-input=yes",
      "x-markdown-tokens": String(Math.ceil(markdown.length / 4)),
    },
  });
}
