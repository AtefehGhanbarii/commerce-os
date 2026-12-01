"use client";

import Image from "next/image";
import Link from "next/link";
import { Package, ShoppingCart, Check } from "lucide-react";

import { useCartStore } from "@/src/store/cart-store";
import type { Product, ProductVariant } from "../types/product.types";

interface ProductCardProps {
  product: Product;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("fa-IR").format(price);

function getAvailableStock(variant: ProductVariant) {
  return Math.max(0, variant.stock - variant.reservedStock);
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);

  const activeVariants = product.variants.filter((variant) => variant.isActive);

  const selectedVariant =
    activeVariants.find((variant) => variant.isDefault) ?? activeVariants[0];

  const primaryImage =
    product.images.find((image) => image.isPrimary) ?? product.images[0];

  const availableStock = selectedVariant
    ? getAvailableStock(selectedVariant)
    : 0;

  const isAvailable = Boolean(selectedVariant && availableStock > 0);

  const discount =
    selectedVariant?.compareAtPrice &&
    selectedVariant.compareAtPrice > selectedVariant.price
      ? Math.round(
          ((selectedVariant.compareAtPrice - selectedVariant.price) /
            selectedVariant.compareAtPrice) *
            100,
        )
      : 0;

  const handleAddToCart = () => {
    if (!selectedVariant || !isAvailable) return;

    addToCart({
      variantId: selectedVariant.id,
      productId: product.id,
      title: product.title,
      variantTitle: selectedVariant.title || selectedVariant.sku,
      sku: selectedVariant.sku,
      price: selectedVariant.price,
      image: primaryImage?.url ?? null,
    });
  };

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:rounded-2xl">
      {/* تصویر محصول */}
      <Link
        href={`/products/${product.id}`}
        className="relative flex aspect-5/4 items-center justify-center overflow-hidden bg-surface"
        aria-label={`مشاهده ${product.title}`}
      >
        {primaryImage?.url ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.altText || product.title}
            fill
            sizes="(max-width: 480px) 45vw, (max-width: 768px) 40vw, (max-width: 1200px) 25vw, 280px"
            quality={80}
            className="object-contain p-5 transition-transform duration-500 group-hover:scale-105 sm:p-6"
          />
        ) : (
          <Package
            size={42}
            strokeWidth={1}
            className="text-muted-foreground sm:h-12 sm:w-12"
          />
        )}

        {discount > 0 && (
          <span className="absolute right-2 top-2 z-10 rounded-full bg-danger px-2 py-1 text-[10px] font-bold text-white sm:right-3 sm:top-3 sm:px-2.5 sm:text-xs">
            {formatPrice(discount)}٪
          </span>
        )}

        {product.isFeatured && (
          <span className="absolute left-2 top-2 z-10 rounded-full border border-border bg-background/90 px-2 py-1 text-[9px] font-medium text-foreground sm:left-3 sm:top-3 sm:text-[10px]">
            پیشنهاد ویژه
          </span>
        )}
      </Link>

      {/* اطلاعات محصول */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="truncate text-[10px] text-muted-foreground sm:text-xs">
            {product.brand?.name || product.category.name}
          </p>

          <span
            className={`shrink-0 text-[9px] sm:text-[10px] ${
              isAvailable ? "text-success" : "text-danger"
            }`}
          >
            {isAvailable ? "موجود" : "ناموجود"}
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-foreground transition-colors hover:text-muted-foreground sm:min-h-12 sm:text-sm sm:leading-6"
        >
          {product.title}
        </Link>

        {product.shortDescription && (
          <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted-foreground sm:text-xs sm:leading-5">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-3 sm:pt-4">
          <div className="mb-3 flex min-h-11 items-end justify-between gap-1.5">
            <div className="min-w-0">
              {selectedVariant ? (
                <>
                  {discount > 0 && selectedVariant.compareAtPrice && (
                    <p className="mb-1 text-[10px] text-muted-foreground line-through sm:text-xs">
                      {formatPrice(selectedVariant.compareAtPrice)}
                    </p>
                  )}

                  <div className="whitespace-nowrap">
                    <span className="text-sm font-bold text-foreground sm:text-lg">
                      {formatPrice(selectedVariant.price)}
                    </span>
                    <span className="mr-1 text-[9px] text-muted-foreground sm:text-xs">
                      تومان
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-[10px] text-muted-foreground">
                  تنوعی برای فروش موجود نیست
                </span>
              )}
            </div>

            {selectedVariant && isAvailable && (
              <span className="shrink-0 text-[9px] text-muted-foreground sm:text-[10px]">
                <Check size={11} className="ml-0.5 inline" />
                آماده ارسال
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isAvailable}
            aria-label={`افزودن ${product.title} به سبد خرید`}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-2 text-[10px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 sm:gap-2 sm:rounded-xl sm:text-sm"
          >
            <ShoppingCart size={14} />
            {isAvailable ? "افزودن به سبد خرید" : "ناموجود"}
          </button>
        </div>
      </div>
    </article>
  );
}
