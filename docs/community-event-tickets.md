# Community event tickets

The public Tickets page lists only events with a confirmed organizer checkout. It does not accept payments or host a separate pass picker.

## Add a ticketed event

1. Confirm the event name, dates, venue, registration link and ticketing end time with the organizer.
2. Add an entry to `src/data/event-ticketing.ts` with a unique slug and the exact organizer checkout URL. Include a promo code only if the organizer or community lead provides one; omit it otherwise.
3. Check the entry at `/tickets` and verify the checkout belongs to that event. Don't publish draft pricing or promise a discount until the organizer verifies it.
4. If registration is not available yet, leave the event on the Events page. The Tickets page already has a Coming Soon section that points to official announcements. Expired entries stop appearing automatically.

Tickets redirects old pass-picker links to the current public listing. Site payments happen at the event organizer's checkout.