export const anniversaryDay = "2026-12-12";
export const devCarnivalStart = "2027-01-08";
export const devCarnivalEnd = "2027-01-09";

export function eventCalendarDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB",{
    year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Asia/Kolkata",
  }).formatToParts(now);
  const part=(name: "year"|"month"|"day")=>parts.find(value=>value.type===name)?.value;
  return [part("year"),part("month"),part("day")].join("-");
}

export function planningState(day: string) {
  return {
    featured: day<=anniversaryDay?"anniversary":day<=devCarnivalEnd?"partner":"none",
    anniversary: day===anniversaryDay?"today":day<anniversaryDay?"upcoming":"past",
    partner: day>=devCarnivalStart&&day<=devCarnivalEnd?"today":day<devCarnivalStart?"upcoming":"past",
  } as const;
}
