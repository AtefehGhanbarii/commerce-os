"use client";

import { useState } from "react";
import {
  Check,
  X,
  RefreshCw,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  Star,
} from "lucide-react";

import { useAdminReviews, useUpdateReviewStatus } from "../../hooks/useReviews";

import type {
  ReviewStatus,
  GetAdminReviewsParams,
} from "../../types/review.types";

const PAGE_SIZE = 10;

const STATUS_LABELS: Record<ReviewStatus, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
};

const STATUS_STYLES: Record<ReviewStatus, string> = {
  PENDING: "bg-warning/10 text-warning",
  APPROVED: "bg-success/10 text-success",
  REJECTED: "bg-danger/10 text-danger",
};

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

function Rating({ value }: { value: number }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`امتیاز ${value} از ۵`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={15}
          className={
            index < value
              ? "fill-amber-500 text-amber-500"
              : "text-muted-foreground/30"
          }
        />
      ))}
      <span className="mr-1 text-xs text-muted-foreground">{value} از ۵</span>
    </div>
  );
}

export function AdminReviewsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ReviewStatus | "">("PENDING");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const params: GetAdminReviewsParams = {
    page,
    limit: PAGE_SIZE,
    ...(status ? { status } : {}),
  };

  const { data, isLoading, isError, error, refetch, isFetching } =
    useAdminReviews(params);

  const updateStatus = useUpdateReviewStatus();

  const reviews = data?.data ?? [];
  const pagination = data?.pagination;

  async function handleStatusChange(
    reviewId: number,
    nextStatus: ReviewStatus,
  ) {
    setNotice("");
    setActionError("");

    try {
      const response = await updateStatus.mutateAsync({
        reviewId,
        status: nextStatus,
      });

      setNotice(response.message || "وضعیت نظر با موفقیت تغییر کرد.");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "تغییر وضعیت نظر با خطا مواجه شد.",
      );
    }
  }

  function handleFilterChange(value: string) {
    setStatus(value as ReviewStatus | "");
    setPage(1);
    setNotice("");
    setActionError("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            مدیریت نظرات
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            نظرات کاربران را بررسی و وضعیت انتشار آن‌ها را مدیریت کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition hover:bg-surface disabled:opacity-50"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      <section className="rounded-2xl border border-border bg-background p-4">
        <label
          htmlFor="review-status"
          className="mb-2 block text-sm font-medium"
        >
          فیلتر وضعیت نظرات
        </label>

        <select
          id="review-status"
          value={status}
          onChange={(event) => handleFilterChange(event.target.value)}
          className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-primary sm:max-w-xs"
        >
          <option value="PENDING">در انتظار بررسی</option>
          <option value="APPROVED">تأیید شده</option>
          <option value="REJECTED">رد شده</option>
          <option value="">همه نظرات</option>
        </select>
      </section>

      {notice && (
        <p
          role="status"
          className="rounded-xl bg-success/10 p-3 text-sm text-success"
        >
          {notice}
        </p>
      )}

      {actionError && (
        <p
          role="alert"
          className="rounded-xl bg-danger/10 p-3 text-sm text-danger"
        >
          {actionError}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-semibold">فهرست نظرات</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {pagination
                ? `${pagination.total.toLocaleString("fa-IR")} نظر`
                : "نظرات ثبت‌شده کاربران"}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4 p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-xl bg-surface"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <p className="text-sm text-danger">دریافت نظرات با خطا مواجه شد.</p>
            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "لطفاً دوباره تلاش کنید."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
            >
              تلاش مجدد
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <MessageSquare size={30} className="text-muted-foreground/50" />
            <h3 className="font-semibold">نظری پیدا نشد</h3>
            <p className="text-sm text-muted-foreground">
              برای وضعیت انتخاب‌شده نظری وجود ندارد.
            </p>
          </div>
        ) : (
          <div className="space-y-3 p-4 sm:p-5">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-border p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-foreground">
                        {review.product?.title ||
                          `محصول شماره ${review.productId}`}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        ثبت‌شده توسط {review.user?.name || "کاربر"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${STATUS_STYLES[review.status]}`}
                    >
                      {STATUS_LABELS[review.status]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Rating value={review.rating} />
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  {review.title && (
                    <h3 className="text-sm font-semibold text-foreground">
                      {review.title}
                    </h3>
                  )}

                  <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
                    {review.comment}
                  </p>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    {review.status !== "APPROVED" && (
                      <button
                        type="button"
                        disabled={updateStatus.isPending}
                        onClick={() =>
                          handleStatusChange(review.id, "APPROVED")
                        }
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-success/10 px-4 text-sm font-medium text-success transition hover:bg-success/20 disabled:opacity-50"
                      >
                        <Check size={16} />
                        تأیید و انتشار
                      </button>
                    )}

                    {review.status !== "REJECTED" && (
                      <button
                        type="button"
                        disabled={updateStatus.isPending}
                        onClick={() =>
                          handleStatusChange(review.id, "REJECTED")
                        }
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-danger/10 px-4 text-sm font-medium text-danger transition hover:bg-danger/20 disabled:opacity-50"
                      >
                        <X size={16} />
                        رد نظر
                      </button>
                    )}

                    {review.status !== "PENDING" && (
                      <button
                        type="button"
                        disabled={updateStatus.isPending}
                        onClick={() => handleStatusChange(review.id, "PENDING")}
                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 text-sm text-muted-foreground transition hover:bg-surface disabled:opacity-50"
                      >
                        بازگردانی به انتظار بررسی
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col gap-4 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              صفحه {pagination.page.toLocaleString("fa-IR")} از{" "}
              {pagination.totalPages.toLocaleString("fa-IR")}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1 || isFetching}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm transition hover:bg-surface disabled:opacity-40"
              >
                <ChevronRight size={16} />
                قبلی
              </button>

              <button
                type="button"
                disabled={
                  pagination.page >= pagination.totalPages || isFetching
                }
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm transition hover:bg-surface disabled:opacity-40"
              >
                بعدی
                <ChevronLeft size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
