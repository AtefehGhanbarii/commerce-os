"use client";

import { useMemo, useState } from "react";
import { Check, ShieldCheck, Truck } from "lucide-react";

import type {
  Product,
  ProductImage,
  ProductVariant,
} from "../types/product.types";

import { AddToCartButton } from "./AddToCartButton";
import { ProductImageGallery } from "./product-details/ProductImageGallery";

interface ProductDetailsClientProps {
  product: Product;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("fa-IR").format(price);

function getAvailableStock(variant: ProductVariant) {
  return Math.max(0, variant.stock - variant.reservedStock);
}

export function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  // ============================================
  // ACTIVE VARIANTS
  // ============================================

  const activeVariants = useMemo(
    () => product.variants.filter((variant) => variant.isActive),
    [product.variants],
  );

  const defaultVariant =
    activeVariants.find((variant) => variant.isDefault) ??
    activeVariants[0] ??
    null;

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    defaultVariant?.id ?? null,
  );

  const selectedVariant =
    activeVariants.find((variant) => variant.id === selectedVariantId) ??
    defaultVariant;

  // ============================================
  // PRODUCT GALLERY IMAGES
  // ============================================

  const galleryImages = useMemo(() => {
    const variantImages = selectedVariant?.images ?? [];

    const imagesById = new Map<number, ProductImage>();

    // تصاویر تنوع انتخاب‌شده در اولویت هستند.
    [...variantImages, ...product.images].forEach((image) => {
      imagesById.set(image.id, image);
    });

    // تصویر اصلی در ابتدای گالری قرار می‌گیرد.
    return Array.from(imagesById.values()).sort(
      (a, b) => Number(b.isPrimary) - Number(a.isPrimary),
    );
  }, [selectedVariant, product.images]);

  const productImage =
    galleryImages.find((image) => image.isPrimary) ?? galleryImages[0] ?? null;

  // ============================================
  // STOCK
  // ============================================

  const availableStock = selectedVariant
    ? getAvailableStock(selectedVariant)
    : 0;

  // ============================================
  // DISCOUNT
  // ============================================

  const discount =
    selectedVariant?.compareAtPrice &&
    selectedVariant.compareAtPrice > selectedVariant.price
      ? Math.round(
          ((selectedVariant.compareAtPrice - selectedVariant.price) /
            selectedVariant.compareAtPrice) *
            100,
        )
      : 0;

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      {/* ========================================
          PRODUCT IMAGE GALLERY
      ======================================== */}

      <div>
        <ProductImageGallery
          images={galleryImages}
          productTitle={product.title}
        />
      </div>

      {/* ========================================
          PRODUCT INFORMATION
      ======================================== */}

      <div className="flex flex-col">
        {/* Category and brand */}

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{product.category.name}</span>

          {product.brand && (
            <>
              <span aria-hidden="true">•</span>
              <span>{product.brand.name}</span>
            </>
          )}
        </div>

        {/* Product title */}

        <h1 className="mt-4 text-xl font-bold leading-9 text-foreground sm:text-2xl lg:text-3xl">
          {product.title}
        </h1>

        {/* Short description */}

        {product.shortDescription && (
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {product.shortDescription}
          </p>
        )}

        <div className="my-6 border-t border-border" />

        {/* ========================================
            VARIANT SELECTOR
        ======================================== */}

        {activeVariants.length > 0 && (
          <section aria-labelledby="variant-heading">
            <h2
              id="variant-heading"
              className="mb-3 text-sm font-semibold text-foreground"
            >
              انتخاب مدل محصول
            </h2>

            <div className="flex flex-wrap gap-2">
              {activeVariants.map((variant) => {
                const isSelected = variant.id === selectedVariant?.id;
                const isAvailable = getAvailableStock(variant) > 0;

                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    aria-pressed={isSelected}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5 font-semibold text-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-foreground/40"
                    }`}
                  >
                    {isSelected && <Check size={15} />}

                    <span>{variant.title || variant.sku}</span>

                    {!isAvailable && (
                      <span className="text-[10px] text-danger">ناموجود</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ========================================
            PURCHASE PANEL
        ======================================== */}

        {selectedVariant && (
          <section
            aria-label="اطلاعات خرید محصول"
            className="mt-7 rounded-2xl bg-surface p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Price */}

              <div>
                <p className="text-xs text-muted-foreground">
                  قیمت برای مدل انتخاب‌شده
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-2xl font-bold text-foreground">
                    {formatPrice(selectedVariant.price)}
                  </span>

                  <span className="text-xs text-muted-foreground">تومان</span>
                </div>

                {/* Original price */}

                {discount > 0 && selectedVariant.compareAtPrice && (
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(selectedVariant.compareAtPrice)} تومان
                    </span>

                    <span className="rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger">
                      {formatPrice(discount)}٪ تخفیف
                    </span>
                  </div>
                )}
              </div>

              {/* Stock status */}

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  availableStock > 0
                    ? "bg-success/10 text-success"
                    : "bg-danger/10 text-danger"
                }`}
              >
                {availableStock > 0
                  ? `${formatPrice(availableStock)} عدد موجود`
                  : "ناموجود"}
              </span>
            </div>

            {/* Add to cart */}

            <AddToCartButton
              product={product}
              variant={selectedVariant}
              image={productImage?.url ?? null}
              disabled={availableStock <= 0}
            />
          </section>
        )}

        {/* No active variants */}

        {activeVariants.length === 0 && (
          <p className="mt-6 rounded-xl bg-surface p-4 text-sm text-danger">
            در حال حاضر تنوع فعالی برای این محصول ثبت نشده است.
          </p>
        )}

        {/* ========================================
            PRODUCT BENEFITS
        ======================================== */}

        <section
          aria-label="مزایای خرید"
          className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2"
        >
          {/* Warranty */}

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <ShieldCheck size={20} className="shrink-0 text-foreground" />

            <span>
              {product.warrantyTitle || "ضمانت اصالت کالا"}

              {product.warrantyMonths
                ? `، ${formatPrice(product.warrantyMonths)} ماه`
                : ""}
            </span>
          </div>

          {/* Shipping */}

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Truck size={20} className="shrink-0 text-foreground" />

            <span>امکان ارسال سفارش</span>
          </div>
        </section>

        {/* ========================================
            PRODUCT DESCRIPTION
        ======================================== */}

        {product.description && (
          <section className="mt-8 border-t border-border pt-6">
            <h2 className="text-base font-bold text-foreground">معرفی محصول</h2>

            <p className="mt-3 whitespace-pre-line text-sm leading-8 text-muted-foreground">
              {product.description}
            </p>
          </section>
        )}

        {/* ========================================
            PRODUCT SPECIFICATIONS
        ======================================== */}

        {product.specifications && product.specifications.length > 0 && (
          <section className="mt-8 border-t border-border pt-6">
            <h2 className="text-base font-bold text-foreground">مشخصات فنی</h2>

            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              {product.specifications.map((specification) => (
                <div
                  key={specification.id}
                  className="grid grid-cols-2 gap-3 border-b border-border p-3 text-sm last:border-b-0 sm:p-4"
                >
                  <span className="text-muted-foreground">
                    {specification.name}
                  </span>

                  <span className="font-medium text-foreground">
                    {specification.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
