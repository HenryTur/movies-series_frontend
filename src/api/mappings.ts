import type { TitleType, WatchStatus } from "./types";

export const typeLabels: Record<TitleType, string> = {
  Movie: "Elokuva",
  Series: "Sarja",
};

export const statusLabels: Record<WatchStatus, string> = {
  Planned: "Suunniteltu",
  Watching: "Katselen",
  Watched: "Katsottu",
};

export const statusOrder: WatchStatus[] = ["Planned", "Watching", "Watched"];

// API:ssa ei ole julistekuvia, joten kortit käyttävät neljää taustapaikkaa
const posterPositions = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];
export const posterPosition = (id: number) => posterPositions[id % posterPositions.length];