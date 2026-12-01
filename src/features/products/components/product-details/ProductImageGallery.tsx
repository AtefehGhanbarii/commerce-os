"use client";

import { useState } from "react";
import Image from "next/image";
import { Package } from "lucide-react";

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

  const selectedImage =
    images.find((image) => image.id === selectedImageId) ??
    images.find((image) => image.isPrimary) ??
    images[0] ??
    null;

  if (!selectedImage) {
    return (
      <div className="flex aspect-square w-full max-h-[560px] items-center justify-center rounded-2xl border border-border bg-surface">
        <Package size={90} strokeWidth={1} className="text-muted-foreground" />
      </div>
    );
  }

  return (
    <section
      className="flex w-full flex-col gap-3 lg:flex-row"
      aria-label="گالری تصاویر محصول"
    >
      {/* تصاویر کوچک */}

      {images.length > 1 && (
        <div className="order-2 flex shrink-0 gap-2 overflow-x-auto pb-2 lg:order-1 lg:w-24 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pb-0">
          {images.map((image) => {
            const isSelected = image.id === selectedImage.id;

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedImageId(image.id)}
                aria-label={`نمایش تصویر ${image.altText || productTitle}`}
                aria-pressed={isSelected}
                className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-surface p-2 transition-colors sm:h-24 sm:w-24 ${
                  isSelected
                    ? "border-primary ring-1 ring-primary"
                    : "border-border hover:border-foreground/40"
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.altText || productTitle}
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

      {/* تصویر اصلی */}

      <div className="relative order-1 aspect-square min-w-0 w-full flex-1 overflow-hidden rounded-2xl border border-border bg-surface">
        <Image
          key={selectedImage.id}
          src={selectedImage.url}
          alt={selectedImage.altText || productTitle}
          fill
          priority
          loading="eager"
          sizes="(max-width: 1023px) 100vw, 560px"
          quality={80}
          className="object-contain p-5 sm:p-8"
        />
      </div>
    </section>
  );
}
