"use client";

import { useState } from "react";
import { Star } from "lucide-react";

import type { CreateReviewInput, ProductReview } from "../types/review.types";

interface ReviewFormProps {
  initialReview?: ProductReview | null;
  isPending: boolean;
  onSubmit: (data: CreateReviewInput) => Promise<void>;
}

export default function ReviewForm(props: ReviewFormProps) {
  const { initialReview } = props;

  return (
    <ReviewFormFields key={initialReview?.id ?? "new-review"} {...props} />
  );
}

function ReviewFormFields({
  initialReview,
  isPending,
  onSubmit,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialReview?.rating ?? 5);
  const [title, setTitle] = useState(initialReview?.title ?? "");
  const [comment, setComment] = useState(initialReview?.comment ?? "");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedComment = comment.trim();
    const normalizedTitle = title.trim();

    if (normalizedComment.length < 10) {
      setError("متن نظر باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }

    if (normalizedComment.length > 2000) {
      setError("متن نظر نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد.");
      return;
    }

    if (normalizedTitle.length > 100) {
      setError("عنوان نظر نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.");
      return;
    }

    try {
      await onSubmit({
        rating,
        title: normalizedTitle || undefined,
        comment: normalizedComment,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "ثبت نظر با خطا مواجه شد. دوباره تلاش کنید.",
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-background p-4 sm:p-6"
    >
      <div>
        <h3 className="text-base font-bold text-foreground">
          {initialReview ? "ویرایش نظر شما" : "نظر شما درباره این محصول"}
        </h3>

        <p className="mt-1 text-xs leading-6 text-muted-foreground">
          تجربه خودتان از استفاده این محصول را با دیگران به اشتراک بگذارید.
        </p>
      </div>

      <div className="mt-5">
        <label className="mb-3 block text-sm font-medium text-foreground">
          امتیاز شما
        </label>

        <div
          className="flex items-center gap-2"
          role="group"
          aria-label="انتخاب امتیاز از یک تا پنج"
        >
          {Array.from({ length: 5 }, (_, index) => {
            const value = index + 1;
            const selected = value <= rating;

            return (
              <button
                key={value}
                type="button"
                disabled={isPending}
                onClick={() => setRating(value)}
                aria-label={`${value} از ۵`}
                aria-pressed={rating === value}
                className="rounded-md p-1 transition-transform hover:scale-110 disabled:cursor-not-allowed"
              >
                <Star
                  size={27}
                  className={
                    selected
                      ? "fill-amber-500 text-amber-500"
                      : "text-muted-foreground/30"
                  }
                />
              </button>
            );
          })}

          <span className="mr-2 text-sm text-muted-foreground">
            {rating} از ۵
          </span>
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="review-title"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          عنوان نظر
          <span className="mr-1 text-xs font-normal text-muted-foreground">
            (اختیاری)
          </span>
        </label>

        <input
          id="review-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          disabled={isPending}
          placeholder="مثلاً کیفیت ساخت عالی"
          className="min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary disabled:opacity-60"
        />

        <p className="mt-1 text-left text-xs text-muted-foreground">
          {title.length}/۱۰۰
        </p>
      </div>

      <div className="mt-4">
        <label
          htmlFor="review-comment"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          متن نظر
        </label>

        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          minLength={10}
          maxLength={2000}
          rows={5}
          required
          disabled={isPending}
          placeholder="تجربه خودتان از کیفیت، عملکرد و نقاط قوت یا ضعف محصول را بنویسید..."
          className="w-full resize-y rounded-xl border border-border bg-background px-3 py-3 text-sm leading-7 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary disabled:opacity-60"
        />

        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>حداقل ۱۰ کاراکتر</span>
          <span>{comment.length}/۲۰۰۰</span>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-5 flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isPending
          ? "در حال ارسال..."
          : initialReview
            ? "ثبت ویرایش"
            : "ثبت نظر"}
      </button>
    </form>
  );
}
