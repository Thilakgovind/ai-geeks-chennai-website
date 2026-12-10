import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {anniversaryDay,eventCalendarDay,planningState} from "../src/lib/community-event-state.ts";
test("calendar changes dates at midnight Chennai time",()=>{
 assert.equal(eventCalendarDay(new Date("2026-12-11T18:29:59Z")),"2026-12-11");
 assert.equal(eventCalendarDay(new Date("2026-12-11T18:30:00Z")),"2026-12-12");
});
test("anniversary, partner and empty calendar states roll over",()=>{
 assert.equal(planningState("2026-12-12").anniversary,"today");
 assert.equal(planningState("2026-12-13").featured,"partner");
 assert.equal(planningState("2027-01-09").partner,"today");
 assert.deepEqual(planningState("2027-01-10"),{featured:"none",anniversary:"past",partner:"past"});
});

test("anniversary download uses the published Chennai start and exact venue", () => {
 const raw = readFileSync(new URL("../public/ai-geeks-anniversary-2026.ics", import.meta.url), "utf8");
 const starts = raw.match(/^DTSTART:(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z\r?$/m);
 assert.ok(starts);
 const [, year, month, day, hour, minute, second] = starts;
 const instant = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`);
 assert.equal(eventCalendarDay(instant), anniversaryDay);
 assert.equal(new Intl.DateTimeFormat("en-GB", {timeZone:"Asia/Kolkata", hour:"2-digit", minute:"2-digit", hourCycle:"h23"}).format(instant), "09:00");
 assert.ok(raw.includes("TICEL Bio Park Phase II"));
 assert.ok(raw.split("\r\n").every(line=>Buffer.byteLength(line)<=75));
});
