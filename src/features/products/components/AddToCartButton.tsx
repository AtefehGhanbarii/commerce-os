"use client";

import { ShoppingCart } from "lucide-react";

import { useCartStore } from "@/src/store/cart-store";
import type { Product, ProductVariant } from "../types/product.types";

interface AddToCartButtonProps {
  product: Pick<Product, "id" | "title">;
  variant: ProductVariant;
  image?: string | null;
  disabled?: boolean;
}

export function AddToCartButton({
  product,
  variant,
  image,
  disabled = false,
}: AddToCartButtonProps) {
  const addToCart = useCartStore((state) => state.addToCart);

  const availableStock = Math.max(0, variant.stock - variant.reservedStock);

  const isDisabled = disabled || availableStock <= 0;

  const handleAddToCart = () => {
    if (isDisabled) return;

    addToCart({
      variantId: variant.id,
      productId: product.id,
      title: product.title,
      variantTitle: variant.title || variant.sku,
      sku: variant.sku,
      price: variant.price,
      image: image ?? null,
    });
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={isDisabled}
      className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-52"
    >
      <ShoppingCart size={19} />
      {isDisabled ? "ناموجود" : "افزودن به سبد خرید"}
    </button>
  );
}
