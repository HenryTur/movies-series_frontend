export type TitleType = "Movie" | "Series";
export type WatchStatus = "Planned" | "Watching" | "Watched";

export interface AuthResponse {
  token: string;
  expiresAt: string;
  userId: number;
  username: string;
  role: string;
}

export interface GenreDto { id: number; name: string }
export interface ActorDto { id: number; name: string }

export interface TitleListItem {
  id: number;
  name: string;
  type: TitleType;
  releaseYear: number;
  reviewCount: number;
  average: number | null;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface EpisodeDto {
  id: number;
  seasonNumber: number;
  episodeNumber: number;
  name: string;
  runtimeMinutes: number;
}

export interface CastDto { actorId: number; actorName: string; characterName: string }

export interface TitleDetail {
  id: number;
  name: string;
  type: TitleType;
  releaseYear: number;
  runtimeMinutes: number | null;
  genres: string[];
  episodes: EpisodeDto[];
  cast: CastDto[];
  average: number | null;
  createdByUserId: number;
}

export interface ReviewDto {
  id: number;
  rating: number;
  comment: string | null;
  username: string;
  createdAt: string;
  userId: number;
}

export interface WatchlistItemDto {
  id: number;
  titleId: number;
  titleName: string;
  status: WatchStatus;
  type: TitleType;
  releaseYear: number;
}

export interface TitleRequest {
  name: string;
  type: TitleType;
  releaseYear: number;
  runtimeMinutes: number | null;
  genreIds: number[];
}

export interface EpisodeRequest {
  seasonNumber: number;
  episodeNumber: number;
  name: string;
  runtimeMinutes: number;
}

export interface ReviewRequest {
  rating: number;
  comment: string | null;
}

export interface AddCastRequest {
  actorId: number;
  characterName: string;
}