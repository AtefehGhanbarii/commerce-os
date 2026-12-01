"use client";

import { useState } from "react";
import { Package, Pencil, Trash2, RefreshCw, Tag, Boxes } from "lucide-react";

import type { Product, UpdateProductInput } from "../types/product.types";

import { useProducts } from "../hooks/useProducts";
import { useUpdateProduct } from "../hooks/useUpdateProduct";
import { useDeleteProduct } from "../hooks/useDeleteProduct";

import { ProductEditModal } from "./ProductEditModal";

function getDefaultVariant(product: Product) {
  const variants = product.variants ?? [];

  return (
    variants.find((variant) => variant.isDefault && variant.isActive) ??
    variants.find((variant) => variant.isActive) ??
    variants[0]
  );
}

function formatPrice(price: number | null | undefined) {
  if (price === null || price === undefined) {
    return "قیمت ثبت نشده";
  }

  return `${price.toLocaleString("fa-IR")} تومان`;
}

function getStatusLabel(status: Product["status"]) {
  switch (status) {
    case "PUBLISHED":
      return "منتشر شده";
    case "DRAFT":
      return "پیش‌نویس";
    case "ARCHIVED":
      return "بایگانی شده";
    default:
      return status;
  }
}

function getStatusClass(status: Product["status"]) {
  switch (status) {
    case "PUBLISHED":
      return "bg-emerald-50 text-emerald-700";
    case "DRAFT":
      return "bg-amber-50 text-amber-700";
    case "ARCHIVED":
      return "bg-surface text-muted-foreground";
    default:
      return "bg-surface text-muted-foreground";
  }
}

export function ProductTable() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { data, isPending, isError, refetch, isFetching } = useProducts({
    page: 1,
    limit: 100,
  });

  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();

  const handleUpdate = async (id: number, productData: UpdateProductInput) => {
    try {
      await updateProductMutation.mutateAsync({
        id,
        productData,
      });

      setSelectedProduct(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "ویرایش محصول با خطا مواجه شد.",
      );
    }
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `آیا از حذف محصول «${product.title}» مطمئن هستی؟`,
    );

    if (!confirmed) return;

    try {
      await deleteProductMutation.mutateAsync(product.id);
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "حذف محصول با خطا مواجه شد.",
      );
    }
  };

  if (isPending) {
    return (
      <div className="space-y-4 p-5">
        <div className="h-6 w-40 animate-pulse rounded-lg bg-surface" />
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-16 animate-pulse rounded-xl bg-surface"
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-8 text-center">
        <Package size={36} className="mx-auto mb-3 text-muted-foreground" />

        <p className="text-sm text-danger">دریافت محصولات با مشکل مواجه شد.</p>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-surface disabled:opacity-50"
        >
          <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
          تلاش مجدد
        </button>
      </div>
    );
  }

  const products = data.data ?? [];
  const total = data.pagination?.total ?? products.length;

  return (
    <>
      <div className="border-b border-border p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-foreground">فهرست محصولات</h2>

            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              مدیریت، ویرایش و بررسی موجودی محصولات فروشگاه
            </p>
          </div>

          <span className="rounded-lg bg-surface px-3 py-2 text-xs font-medium text-muted-foreground">
            {total.toLocaleString("fa-IR")} محصول
          </span>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="px-5 py-16 text-center">
          <Package size={42} className="mx-auto mb-4 text-muted-foreground" />

          <p className="font-medium text-foreground">
            هنوز محصولی ثبت نشده است.
          </p>

          <p className="mt-2 text-sm text-muted-foreground">
            بعد از ثبت محصول، اطلاعات آن در این قسمت نمایش داده می‌شود.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile product cards */}
          <div className="space-y-3 p-3 sm:p-4 lg:hidden">
            {products.map((product) => {
              const variant = getDefaultVariant(product);

              return (
                <article
                  key={product.id}
                  className="rounded-2xl border border-border bg-background p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="mb-1 text-xs text-muted-foreground">
                        شناسه: {product.id.toLocaleString("fa-IR")}
                      </p>

                      <h3 className="line-clamp-2 text-sm font-semibold leading-6 text-foreground">
                        {product.title}
                      </h3>

                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Tag size={13} />
                        {product.category?.name ?? "بدون دسته‌بندی"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${getStatusClass(product.status)}`}
                    >
                      {getStatusLabel(product.status)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-surface p-3">
                    <div>
                      <p className="text-xs text-muted-foreground">قیمت</p>

                      <p className="mt-1 text-sm font-bold text-foreground">
                        {formatPrice(variant?.price)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">موجودی</p>

                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        <Boxes size={14} />
                        {variant ? variant.stock.toLocaleString("fa-IR") : "—"}
                      </p>
                    </div>

                    <div className="col-span-2 border-t border-border pt-3">
                      <p className="text-xs text-muted-foreground">
                        کد محصول (SKU)
                      </p>

                      <p className="mt-1 text-xs font-medium text-foreground">
                        {variant?.sku ?? "ثبت نشده"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      disabled={updateProductMutation.isPending}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-3 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:opacity-50"
                    >
                      <Pencil size={14} />
                      ویرایش
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      disabled={deleteProductMutation.isPending}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-danger/40 px-3 py-2.5 text-xs font-medium text-danger transition-colors hover:bg-surface disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                      {deleteProductMutation.isPending
                        ? "در حال حذف..."
                        : "حذف"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-right text-sm">
              <thead className="bg-surface text-muted-foreground">
                <tr>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    شناسه
                  </th>
                  <th className="min-w-52 px-5 py-4 font-medium">نام محصول</th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    دسته‌بندی
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    قیمت
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    موجودی
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    وضعیت
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    عملیات
                  </th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => {
                  const variant = getDefaultVariant(product);

                  return (
                    <tr
                      key={product.id}
                      className="border-t border-border transition-colors hover:bg-surface/50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {product.id.toLocaleString("fa-IR")}
                      </td>

                      <td className="px-5 py-4">
                        <div className="max-w-64">
                          <p className="line-clamp-2 font-medium leading-6 text-foreground">
                            {product.title}
                          </p>

                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {variant?.sku ?? "بدون SKU"}
                          </p>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {product.category?.name ?? "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-foreground">
                        {formatPrice(variant?.price)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {variant ? variant.stock.toLocaleString("fa-IR") : "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex rounded-lg px-2.5 py-1.5 text-xs font-medium ${getStatusClass(product.status)}`}
                        >
                          {getStatusLabel(product.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            disabled={updateProductMutation.isPending}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium transition-colors hover:bg-surface disabled:opacity-50"
                          >
                            <Pencil size={13} />
                            ویرایش
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            disabled={deleteProductMutation.isPending}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-danger/40 px-3 py-2 text-xs font-medium text-danger transition-colors hover:bg-surface disabled:opacity-50"
                          >
                            <Trash2 size={13} />
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {selectedProduct && (
        <ProductEditModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSave={handleUpdate}
        />
      )}
    </>
  );
}
