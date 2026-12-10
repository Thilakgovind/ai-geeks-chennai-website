import test from "node:test";
import assert from "node:assert/strict";
import { ticketListingState, ticketedEvents } from "../src/data/event-ticketing.ts";

test("confirmed event stays listed before the closing boundary",()=>{
 const event=ticketedEvents[0], end=Date.parse(event.endsAt);
 assert.equal(ticketListingState(event,end-1),"listed");
 assert.equal(ticketListingState(event,end),"closed");
 assert.equal(ticketListingState({endsAt:"tbd"}),"closed");
});
test("the established organizer checkout and promo remain unchanged",()=>{
 const event=ticketedEvents[0];
 assert.equal(new URL(event.checkout).hostname,"konfhub.com");
 assert.equal(event.promo,"AIGEEKSCHENNAI");
});
