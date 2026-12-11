import { api } from "./client";
import type { EpisodeDto, EpisodeRequest, GenreDto, PagedResult, TitleDetail, TitleListItem, TitleRequest } from "./types";

export interface TitleFilters {
  search: string;
  type: string;
  genreId: string;
  page: number;
  pageSize: number;
}

export function getTitles(filters: TitleFilters): Promise<PagedResult<TitleListItem>> {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.type) params.set("type", filters.type);
  if (filters.genreId) params.set("genreId", filters.genreId);
  params.set("page", String(filters.page));
  params.set("pageSize", String(filters.pageSize));

  return api<PagedResult<TitleListItem>>(`/api/titles?${params.toString()}`);
}

export function getGenres(): Promise<GenreDto[]> {
  return api<GenreDto[]>("/api/genres");
}

export function getTitle(id: number): Promise<TitleDetail> {
  return api<TitleDetail>(`/api/titles/${id}`);
}

export function addEpisode(titleId: number, body: EpisodeRequest): Promise<EpisodeDto> {
  return api<EpisodeDto>(`/api/titles/${titleId}/episodes`, { method: "POST", body });
}

export function deleteTitle(id: number): Promise<void> {
  return api<void>(`/api/titles/${id}`, { method: "DELETE" });
}

export function createTitle(body: TitleRequest): Promise<TitleDetail> {
  return api<TitleDetail>("/api/titles", { method: "POST", body });
}

export function updateTitle(id: number, body: TitleRequest): Promise<TitleDetail> {
  return api<TitleDetail>(`/api/titles/${id}`, { method: "PUT", body });
}