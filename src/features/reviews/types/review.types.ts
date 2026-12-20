export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface ProductReview {
  id: number;
  productId: number;
  userId: number;
  rating: number;
  title: string | null;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    name: string;
  };
  product?: {
    id: number;
    title: string;
    slug: string;
  };
}

export interface ReviewPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
}

export interface GetProductReviewsResponse {
  success: boolean;
  data: ProductReview[];
  summary: ReviewSummary;
  pagination: ReviewPagination;
}

export interface GetMyProductReviewResponse {
  success: boolean;
  data: ProductReview | null;
}

export interface GetAdminReviewsResponse {
  success: boolean;
  data: ProductReview[];
  pagination: ReviewPagination;
}

export interface ReviewMutationResponse {
  success: boolean;
  message: string;
  data: ProductReview;
}

export interface CreateReviewInput {
  rating: number;
  title?: string;
  comment: string;
}

export interface GetReviewsParams {
  page?: number;
  limit?: number;
}

export interface GetAdminReviewsParams extends GetReviewsParams {
  status?: ReviewStatus;
}
