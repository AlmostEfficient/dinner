# Dinner Time

Search Auckland restaurant availability by date and party size. Booking happens on each restaurant’s site.

Run locally with `bun install` and `bun dev`. Use `bun test` for offline tests and `bun run build` for a production build.

## Adding a restaurant

Run the detector on the official booking page. Replace the example date with a future service date.

```sh
bun scripts/detect-booking.ts --verify=2027-02-05 https://www.onslow.nz/reservations/
```

The detector looks for Now Book It, SevenRooms, TableBuzz and ResDiary links or embeds, then follows one level of local booking links. Verification requests a schedule for two. Zero times can mean a closed or fully booked day. Check the venue identity and a known open date before adding it. For widgets rendered entirely by JavaScript, pass the direct booking link.

Add the venue to `app/const/restaurants.ts`. Keep the ID stable if the provider changes so existing favourites and API links keep working. Now Book It uses its numeric venue ID. Other providers use a separate providerId.

Use the official booking page, widget group message and current menus to check the direct contact threshold, group menu, private room capacity and BYO rules. Leave unconfirmed BYO policies blank. Food estimates are NZD per person before drinks. A published set menu overrides the estimate for the applicable group size. Price tiers use the midpoint with cutoffs of $40, $65 and $90.

Provider integrations live in `lib/providers`. Each returns services and available times. Keep provider failures distinct from an empty schedule.
