import { api } from "./client";
import type { GenreDto, PagedResult, TitleListItem } from "./types";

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