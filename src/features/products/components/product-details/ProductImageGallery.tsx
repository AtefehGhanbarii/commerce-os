"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Package, X, ZoomIn } from "lucide-react";

import type { ProductImage } from "../../types/product.types";

interface ProductImageGalleryProps {
  images: ProductImage[];
  productTitle: string;
}

export function ProductImageGallery({
  images,
  productTitle,
}: ProductImageGalleryProps) {
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const selectedImage =
    images.find((image) => image.id === selectedImageId) ??
    images.find((image) => image.isPrimary) ??
    images[0] ??
    null;

  const selectedIndex = selectedImage
    ? images.findIndex((image) => image.id === selectedImage.id)
    : -1;

  const showPrevious = () => {
    if (images.length < 2) return;

    const previousIndex = (selectedIndex - 1 + images.length) % images.length;

    setSelectedImageId(images[previousIndex].id);
  };

  const showNext = () => {
    if (images.length < 2) return;

    const nextIndex = (selectedIndex + 1) % images.length;

    setSelectedImageId(images[nextIndex].id);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsLightboxOpen(false);
      }

      if (event.key === "ArrowLeft" && images.length > 1) {
        setSelectedImageId(images[(selectedIndex + 1) % images.length].id);
      }

      if (event.key === "ArrowRight" && images.length > 1) {
        const previousIndex =
          (selectedIndex - 1 + images.length) % images.length;

        setSelectedImageId(images[previousIndex].id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, selectedIndex, images]);

  if (!selectedImage) {
    return (
      <div className="flex aspect-square max-h-[560px] w-full items-center justify-center rounded-2xl border border-border bg-surface">
        <Package size={90} strokeWidth={1} className="text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <section
        className="flex w-full flex-col gap-3"
        aria-label="گالری تصاویر محصول"
      >
        {/* تصویر اصلی */}

        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          aria-label="نمایش بزرگ تصویر محصول"
          className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <Image
            key={selectedImage.id}
            src={selectedImage.url}
            alt={selectedImage.altText || productTitle}
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 560px"
            quality={80}
            className="object-contain p-5 transition-transform duration-300 group-hover:scale-[1.03] sm:p-8"
          />

          <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-background/90 px-3 py-2 text-xs text-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
            <ZoomIn size={15} />
            مشاهده تصویر بزرگ
          </span>
        </button>

        {/* تصاویر کوچک زیر تصویر اصلی */}

        {images.length > 1 && (
          <div
            className="flex gap-2 overflow-x-auto pb-2"
            aria-label="انتخاب تصویر محصول"
          >
            {images.map((image, index) => {
              const isSelected = image.id === selectedImage.id;

              return (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedImageId(image.id)}
                  aria-label={`نمایش تصویر ${index + 1}`}
                  aria-pressed={isSelected}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-surface p-2 transition-colors sm:h-24 sm:w-24 ${
                    isSelected
                      ? "border-primary ring-1 ring-primary"
                      : "border-border hover:border-foreground/40"
                  }`}
                >
                  <Image
                    src={image.url}
                    alt={
                      image.altText || `${productTitle} - تصویر ${index + 1}`
                    }
                    fill
                    sizes="96px"
                    quality={75}
                    className="object-contain p-1"
                  />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* نمایش بزرگ تصویر */}

      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="نمایش بزرگ تصاویر محصول"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setIsLightboxOpen(false)}
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchStartX.current === null) return;

            const difference =
              event.changedTouches[0].clientX - touchStartX.current;

            if (Math.abs(difference) > 50) {
              if (difference < 0) showNext();
              else showPrevious();
            }

            touchStartX.current = null;
          }}
        >
          {/* بستن */}

          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="بستن تصویر"
            className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20"
          >
            <X size={22} />
          </button>

          {/* شمارنده تصاویر */}

          <span className="absolute left-4 top-5 z-10 text-sm text-white">
            {selectedIndex + 1} / {images.length}
          </span>

          {/* تصویر بزرگ */}

          <div
            className="relative h-[75vh] w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              key={selectedImage.id}
              src={selectedImage.url}
              alt={selectedImage.altText || productTitle}
              fill
              sizes="100vw"
              quality={90}
              className="object-contain"
            />
          </div>

          {/* قبلی و بعدی */}

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="تصویر قبلی"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 sm:right-8"
              >
                <ChevronRight size={26} />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="تصویر بعدی"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 sm:left-8"
              >
                <ChevronLeft size={26} />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
