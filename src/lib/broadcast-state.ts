export type BroadcastState = "offline" | "scheduled" | "live" | "replay";

export function getBroadcastState(setting?: string, videoId?: string): { state: BroadcastState; id: string } {
  const id = videoId?.trim() || "";
  if (setting==="scheduled") return { state:"scheduled", id:"" };
  if ((setting==="live" || setting==="replay") && /^[A-Za-z0-9_-]{11}$/.test(id)) return { state:setting, id };
  return { state:"offline", id:"" };
}
