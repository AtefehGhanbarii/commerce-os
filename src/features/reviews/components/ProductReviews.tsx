"use client";

import Link from "next/link";
import { useState } from "react";
import { Star, MessageSquare } from "lucide-react";

import { useAuth } from "@/src/features/auth/context/AuthContext";

import {
  useCreateReview,
  useMyProductReview,
  useProductReviews,
  useUpdateReview,
} from "../hooks/useReviews";

import type {
  CreateReviewInput,
  ProductReview,
  ReviewStatus,
} from "../types/review.types";

import ReviewForm from "./ReviewForm";
import ReviewItem from "./ReviewItem";

interface ProductReviewsProps {
  productId: number;
}

const PAGE_SIZE = 5;

const statusLabels: Record<ReviewStatus, string> = {
  PENDING: "در انتظار تأیید مدیر",
  APPROVED: "تأیید شده",
  REJECTED: "نیازمند اصلاح",
};

const statusStyles: Record<ReviewStatus, string> = {
  PENDING: "bg-surface text-muted-foreground",
  APPROVED: "bg-success/10 text-success",
  REJECTED: "bg-danger/10 text-danger",
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`میانگین امتیاز ${rating} از ۵`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={17}
          className={
            index < Math.round(rating)
              ? "fill-amber-500 text-amber-500"
              : "text-muted-foreground/30"
          }
        />
      ))}
    </div>
  );
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");

  const reviewsQuery = useProductReviews(productId, {
    page,
    limit: PAGE_SIZE,
  });

  const myReviewQuery = useMyProductReview(
    productId,
    Boolean(user) && !isAuthLoading,
  );

  const createMutation = useCreateReview(productId);
  const updateMutation = useUpdateReview(productId);

  const reviews = reviewsQuery.data?.data ?? [];
  const summary = reviewsQuery.data?.summary;
  const pagination = reviewsQuery.data?.pagination;

  const myReview: ProductReview | null = myReviewQuery.data?.data ?? null;

  const isMutating = createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(data: CreateReviewInput) {
    setNotice("");

    const response = myReview
      ? await updateMutation.mutateAsync(data)
      : await createMutation.mutateAsync(data);

    setNotice(response.message);
  }

  return (
    <section
      id="product-reviews"
      aria-labelledby="product-reviews-heading"
      className="rounded-2xl border border-border bg-background p-4 sm:p-6 lg:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="product-reviews-heading"
            className="text-lg font-bold text-foreground sm:text-xl"
          >
            نظرات کاربران
          </h2>

          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            تجربه خریداران این محصول
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2">
          <MessageSquare size={18} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            {formatNumber(summary?.totalReviews ?? 0)} نظر
          </span>
        </div>
      </div>

      {summary && (
        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl bg-surface p-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-foreground">
              {formatNumber(summary.averageRating)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">از ۵ امتیاز</p>
          </div>

          <div>
            <RatingStars rating={summary.averageRating} />
            <p className="mt-2 text-xs text-muted-foreground">
              بر اساس {formatNumber(summary.totalReviews)} نظر تأییدشده
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 border-t border-border pt-6">
        {isAuthLoading ? (
          <div className="rounded-xl bg-surface p-4 text-sm text-muted-foreground">
            در حال بررسی وضعیت ورود...
          </div>
        ) : !user ? (
          <div className="rounded-xl bg-surface p-4 sm:p-5">
            <p className="text-sm font-medium text-foreground">
              تجربه استفاده از این محصول رو دارید؟
            </p>

            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              برای ثبت نظر ابتدا وارد حساب کاربری خود شوید.
            </p>

            <Link
              href={`/auth/login?redirect=${encodeURIComponent(
                `/products/${productId}#product-reviews`,
              )}`}
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              ورود به حساب کاربری
            </Link>
          </div>
        ) : myReviewQuery.isLoading ? (
          <div className="rounded-xl bg-surface p-4 text-sm text-muted-foreground">
            در حال دریافت وضعیت نظر شما...
          </div>
        ) : myReviewQuery.isError ? (
          <div className="rounded-xl bg-danger/10 p-4 text-sm text-danger">
            دریافت اطلاعات نظر شما با خطا مواجه شد. صفحه را دوباره بارگذاری
            کنید.
          </div>
        ) : (
          <div className="space-y-4">
            {myReview && (
              <div className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    وضعیت نظر قبلی شما
                  </p>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[myReview.status]}`}
                  >
                    {statusLabels[myReview.status]}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  {myReview.status === "PENDING"
                    ? "نظر شما ثبت شده و پس از بررسی مدیر در سایت نمایش داده می‌شود."
                    : myReview.status === "REJECTED"
                      ? "نظر شما تأیید نشده است. می‌توانید آن را اصلاح و دوباره ارسال کنید."
                      : "نظر شما در فهرست نظرات محصول نمایش داده می‌شود. با ویرایش آن، نظر دوباره برای تأیید ارسال خواهد شد."}
                </p>
              </div>
            )}

            <ReviewForm
              key={`${myReview?.id ?? "new"}-${myReview?.updatedAt ?? ""}`}
              initialReview={myReview}
              isPending={isMutating}
              onSubmit={handleSubmit}
            />

            {notice && (
              <p
                role="status"
                className="rounded-xl bg-success/10 p-3 text-sm leading-6 text-success"
              >
                {notice}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 border-t border-border pt-6">
        <h3 className="mb-4 text-base font-bold text-foreground">
          دیدگاه‌های ثبت‌شده
        </h3>

        {reviewsQuery.isLoading ? (
          <div className="rounded-xl bg-surface p-5 text-center text-sm text-muted-foreground">
            در حال دریافت نظرات...
          </div>
        ) : reviewsQuery.isError ? (
          <div className="rounded-xl bg-danger/10 p-4 text-sm text-danger">
            دریافت نظرات با خطا مواجه شد. لطفاً دوباره تلاش کنید.
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl bg-surface px-4 py-10 text-center">
            <MessageSquare
              size={30}
              className="mx-auto text-muted-foreground/50"
            />

            <p className="mt-3 text-sm font-medium text-foreground">
              هنوز نظری برای این محصول ثبت نشده است.
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              اولین نفری باشید که تجربه خود را به اشتراک می‌گذارد.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <nav
            aria-label="صفحه‌بندی نظرات"
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={page <= 1 || reviewsQuery.isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="min-h-10 rounded-lg border border-border px-3 text-sm text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
            >
              قبلی
            </button>

            <span className="px-2 text-xs text-muted-foreground">
              صفحه {formatNumber(page)} از {formatNumber(pagination.totalPages)}
            </span>

            <button
              type="button"
              disabled={
                page >= pagination.totalPages || reviewsQuery.isFetching
              }
              onClick={() =>
                setPage((current) =>
                  Math.min(pagination.totalPages, current + 1),
                )
              }
              className="min-h-10 rounded-lg border border-border px-3 text-sm text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
            >
              بعدی
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}
