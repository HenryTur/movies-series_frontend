import { api } from "./client";
import type { WatchlistItemDto, WatchStatus } from "./types";

export const getWatchlist = () => api<WatchlistItemDto[]>("/api/watchlist");

export const addToWatchlist = (titleId: number) =>
  api<WatchlistItemDto>("/api/watchlist", { method: "POST", body: { titleId } });

export const updateWatchStatus = (id: number, status: WatchStatus) =>
  api<WatchlistItemDto>(`/api/watchlist/${id}`, { method: "PUT", body: { status } });

export const removeFromWatchlist = (id: number) =>
  api<void>(`/api/watchlist/${id}`, { method: "DELETE" });