import { api } from "./client";
import type { ActorDto, AddCastRequest, CastDto } from "./types";

export const getActors = () => api<ActorDto[]>("/api/actors");

export const createActor = (name: string) =>
  api<ActorDto>("/api/actors", { method: "POST", body: { name } });

export const addCast = (titleId: number, body: AddCastRequest) =>
  api<CastDto>(`/api/titles/${titleId}/cast`, { method: "POST", body });

export const removeCast = (titleId: number, actorId: number) =>
  api<void>(`/api/titles/${titleId}/cast/${actorId}`, { method: "DELETE" });