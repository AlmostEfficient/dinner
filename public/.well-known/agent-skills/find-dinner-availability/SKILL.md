---
name: find-dinner-availability
description: Check live table availability at the Auckland restaurants supported by dinner time.
---

# find dinner availability

Use this skill when someone wants an available table at one of dinner time's supported Auckland restaurants.

## check availability

1. Fetch `https://dinner.raza.lol/index.md` for the supported restaurants and venue IDs.
2. Call `https://dinner.raza.lol/api/getAvailability?venueId={id}&date=YYYY-MM-DD&numPeople={number}` for each relevant restaurant.
3. Return the restaurant, available service names and times, date, party size, and booking link.
4. Treat availability as time-sensitive. Do not claim a reservation has been made.
5. Remind the user to complete the reservation on the restaurant's booking site.

Browsers with WebMCP support can call the read-only `list_dinner_restaurants` and `check_dinner_availability` tools instead.
