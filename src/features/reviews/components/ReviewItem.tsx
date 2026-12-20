import { Star } from "lucide-react";
import type { ProductReview } from "../types/review.types";

type ReviewItemProps = {
  review: ProductReview;
};

function formatReviewDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsedDate);
}

export default function ReviewItem({ review }: ReviewItemProps) {
  const userName = review.user?.name?.trim() || "کاربر";
  const userInitial = userName.charAt(0);
  const reviewDate = formatReviewDate(review.createdAt);

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-start sm:p-5">
      {/* اطلاعات کاربر */}
      <div className="flex shrink-0 items-center gap-3 sm:w-36 sm:flex-col sm:items-center sm:gap-2">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-base font-semibold text-foreground">
          {userInitial}
        </div>

        <div className="min-w-0 sm:text-center">
          <p className="truncate text-sm font-medium text-foreground">
            {userName}
          </p>

          {reviewDate && (
            <p className="mt-1 text-xs text-muted-foreground sm:hidden">
              {reviewDate}
            </p>
          )}
        </div>
      </div>

      {/* محتوای نظر */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex items-center gap-1"
            aria-label={`امتیاز ${review.rating} از ۵`}
          >
            {Array.from({ length: 5 }, (_, index) => {
              const isFilled = index < review.rating;

              return (
                <Star
                  key={index}
                  size={16}
                  className={
                    isFilled
                      ? "fill-amber-500 text-amber-500"
                      : "text-muted-foreground/30"
                  }
                  aria-hidden="true"
                />
              );
            })}
          </div>

          {reviewDate && (
            <span className="hidden text-xs text-muted-foreground sm:block">
              {reviewDate}
            </span>
          )}
        </div>

        {review.title && (
          <h4 className="mt-3 break-words text-sm font-semibold text-foreground">
            {review.title}
          </h4>
        )}

        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
          {review.comment}
        </p>
      </div>
    </article>
  );
}
