import { api } from "./client";
import type { ReviewDto, ReviewRequest } from "./types";

export const getReviews = (titleId: number) =>
  api<ReviewDto[]>(`/api/titles/${titleId}/reviews`);

export const createReview = (titleId: number, body: ReviewRequest) =>
  api<ReviewDto>(`/api/titles/${titleId}/reviews`, { method: "POST", body });

export const updateReview = (id: number, body: ReviewRequest) =>
  api<ReviewDto>(`/api/reviews/${id}`, { method: "PUT", body });

export const deleteReview = (id: number) =>
  api<void>(`/api/reviews/${id}`, { method: "DELETE" });