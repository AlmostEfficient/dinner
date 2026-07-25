import type { MetadataRoute } from "next";

const ORIGIN = "https://dinner.raza.lol";
const weekdays = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: ORIGIN },
    ...weekdays.map((day) => ({ url: `${ORIGIN}/${day}` })),
  ];
}
