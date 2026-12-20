import { apiRequest } from "@/src/lib/api/client";

import type {
  CreateReviewInput,
  GetAdminReviewsParams,
  GetAdminReviewsResponse,
  GetMyProductReviewResponse,
  GetProductReviewsResponse,
  GetReviewsParams,
  ReviewMutationResponse,
  ReviewStatus,
} from "../types/review.types";

// دریافت نظرات تأییدشده یک محصول
export function getProductReviews(
  productId: number,
  params: GetReviewsParams = {},
): Promise<GetProductReviewsResponse> {
  const queryParams = new URLSearchParams();

  if (params.page) queryParams.set("page", String(params.page));
  if (params.limit) queryParams.set("limit", String(params.limit));

  const query = queryParams.toString();

  return apiRequest<GetProductReviewsResponse>(
    `/products/${productId}/reviews${query ? `?${query}` : ""}`,
  );
}

// دریافت نظر کاربر فعلی برای محصول
export function getMyProductReview(
  productId: number,
): Promise<GetMyProductReviewResponse> {
  return apiRequest<GetMyProductReviewResponse>(
    `/products/${productId}/reviews/mine`,
  );
}

// ثبت نظر
export function createReview(
  productId: number,
  data: CreateReviewInput,
): Promise<ReviewMutationResponse> {
  return apiRequest<ReviewMutationResponse>(`/products/${productId}/reviews`, {
    method: "POST",
    body: data,
  });
}

// ویرایش نظر
export function updateReview(
  productId: number,
  data: CreateReviewInput,
): Promise<ReviewMutationResponse> {
  return apiRequest<ReviewMutationResponse>(`/products/${productId}/reviews`, {
    method: "PUT",
    body: data,
  });
}

// دریافت نظرات برای پنل مدیریت
export function getAdminReviews(
  params: GetAdminReviewsParams = {},
): Promise<GetAdminReviewsResponse> {
  const queryParams = new URLSearchParams();

  if (params.page) queryParams.set("page", String(params.page));
  if (params.limit) queryParams.set("limit", String(params.limit));
  if (params.status) queryParams.set("status", params.status);

  const query = queryParams.toString();

  return apiRequest<GetAdminReviewsResponse>(
    `/reviews/admin${query ? `?${query}` : ""}`,
  );
}

// تأیید یا رد نظر
export function updateReviewStatus(
  reviewId: number,
  status: ReviewStatus,
): Promise<ReviewMutationResponse> {
  return apiRequest<ReviewMutationResponse>(
    `/reviews/admin/${reviewId}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );
}
