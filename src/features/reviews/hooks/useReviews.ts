import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createReview,
  getAdminReviews,
  getMyProductReview,
  getProductReviews,
  updateReview,
  updateReviewStatus,
} from "../services/review-api";

import type {
  CreateReviewInput,
  GetAdminReviewsParams,
  GetReviewsParams,
  ReviewStatus,
} from "../types/review.types";

export const reviewKeys = {
  all: ["reviews"] as const,

  product: (productId: number, params: GetReviewsParams = {}) =>
    [...reviewKeys.all, "product", productId, params] as const,

  mine: (productId: number) => [...reviewKeys.all, "mine", productId] as const,

  admin: (params: GetAdminReviewsParams = {}) =>
    [...reviewKeys.all, "admin", params] as const,
};

// دریافت نظرات تأییدشده محصول
export function useProductReviews(
  productId: number,
  params: GetReviewsParams = {},
) {
  return useQuery({
    queryKey: reviewKeys.product(productId, params),
    queryFn: () => getProductReviews(productId, params),
    enabled: Number.isInteger(productId) && productId > 0,
    staleTime: 30 * 1000,
  });
}

// دریافت نظر کاربر فعلی
export function useMyProductReview(productId: number, enabled = true) {
  return useQuery({
    queryKey: reviewKeys.mine(productId),
    queryFn: () => getMyProductReview(productId),
    enabled: enabled && Number.isInteger(productId) && productId > 0,
    staleTime: 30 * 1000,
    retry: false,
  });
}

// ثبت نظر
export function useCreateReview(productId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReviewInput) => createReview(productId, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...reviewKeys.all, "product", productId],
      });

      queryClient.invalidateQueries({
        queryKey: reviewKeys.mine(productId),
      });
    },
  });
}

// ویرایش نظر
export function useUpdateReview(productId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReviewInput) => updateReview(productId, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...reviewKeys.all, "product", productId],
      });

      queryClient.invalidateQueries({
        queryKey: reviewKeys.mine(productId),
      });
    },
  });
}

// دریافت نظرات مدیریت
export function useAdminReviews(params: GetAdminReviewsParams = {}) {
  return useQuery({
    queryKey: reviewKeys.admin(params),
    queryFn: () => getAdminReviews(params),
    staleTime: 30 * 1000,
  });
}

// تغییر وضعیت نظر
export function useUpdateReviewStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reviewId,
      status,
    }: {
      reviewId: number;
      status: ReviewStatus;
    }) => updateReviewStatus(reviewId, status),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...reviewKeys.all, "admin"],
      });

      queryClient.invalidateQueries({
        queryKey: [...reviewKeys.all, "product"],
      });

      queryClient.invalidateQueries({
        queryKey: [...reviewKeys.all, "mine"],
      });
    },
  });
}
