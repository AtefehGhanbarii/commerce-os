"use client";

import { useRef, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Plus, Trash2, X, Star } from "lucide-react";
import { MarkdownEditor } from "./MarkdownEditor";

import type {
  Product,
  UpdateProductInput,
  UpdateProductImageInput,
} from "../types/product.types";

import {
  productEditSchema,
  type ProductEditFormValues,
} from "../schemas/product.schema";

import {
  uploadProductImage,
  deleteProductImage,
} from "../services/product-api";
import { useCategories } from "../hooks/useCategories";
import { useBrands } from "../hooks/useBrands";

import { Input } from "@/src/components/ui/input/Input";
import { FormField } from "@/src/components/ui/form/FormField";
import { FormError } from "@/src/components/ui/form/FormError";
import { Button } from "@/src/components/ui/button/Button";

interface ProductEditModalProps {
  product: Product;
  onClose: () => void;
  onSave: (id: number, data: UpdateProductInput) => Promise<void>;
}

interface ImageDraft {
  id?: number;
  url: string;
  filename?: string;
  altText: string;
  isPrimary: boolean;
  sortOrder: number;
  variantSku?: string;
}

interface SpecificationDraft {
  group: string;
  name: string;
  value: string;
  sortOrder: number;
}

interface CategoryOption {
  id: number;
  name: string;
  children?: CategoryOption[];
}

function flattenCategories(
  categories: CategoryOption[],
  level = 0,
): { id: number; label: string }[] {
  return categories.flatMap((category) => [
    {
      id: category.id,
      label: `${"— ".repeat(level)}${category.name}`,
    },
    ...flattenCategories(category.children ?? [], level + 1),
  ]);
}

function getInitialImages(product: Product): ImageDraft[] {
  return (product.images ?? []).map((image, index) => {
    const variant = product.variants?.find(
      (item) => item.id === image.variantId,
    );

    return {
      id: image.id,
      url: image.url,
      altText: image.altText ?? "",
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder ?? index,
      variantSku: variant?.sku ?? "",
    };
  });
}

function getInitialSpecifications(product: Product): SpecificationDraft[] {
  return (product.specifications ?? []).map((item) => ({
    group: item.group ?? "",
    name: item.name,
    value: item.value,
    sortOrder: item.sortOrder ?? 0,
  }));
}

function getInitialOptionValues(variant: Product["variants"][number]) {
  return (variant.optionValues ?? [])
    .map((item) => ({
      optionName: item.optionValue?.option?.name ?? "",
      value: item.optionValue?.value ?? "",
    }))
    .filter((item) => item.optionName && item.value);
}

export function ProductEditModal({
  product,
  onClose,
  onSave,
}: ProductEditModalProps) {
  const [serverError, setServerError] = useState("");
  const [images, setImages] = useState<ImageDraft[]>(() =>
    getInitialImages(product),
  );
  const [specifications, setSpecifications] = useState<SpecificationDraft[]>(
    () => getInitialSpecifications(product),
  );
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: categoriesResponse } = useCategories();
  const { data: brandsResponse } = useBrands();

  const categories = flattenCategories(
    (categoriesResponse?.data ?? []) as CategoryOption[],
  );

  const brands = brandsResponse?.data ?? [];

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof productEditSchema>,
    unknown,
    ProductEditFormValues
  >({
    resolver: zodResolver(productEditSchema),
    defaultValues: {
      title: product.title,
      slug: product.slug,
      categoryId: product.categoryId,
      brandId: product.brandId ?? undefined,
      description: product.description ?? "",
      shortDescription: product.shortDescription ?? "",
      warrantyTitle: product.warrantyTitle ?? "",
      warrantyMonths: product.warrantyMonths ?? undefined,
      isFeatured: product.isFeatured,
      status: product.status,
      options: (product.options ?? []).map((option) => ({
        name: option.name,
        valuesText: option.values.map((value) => value.value).join("، "),
      })),
      variants: (product.variants ?? []).map((variant) => ({
        id: variant.id,
        title: variant.title ?? "",
        sku: variant.sku,
        barcode: variant.barcode ?? "",
        price: variant.price,
        compareAtPrice: variant.compareAtPrice ?? undefined,
        stock: variant.stock,
        isDefault: variant.isDefault,
        isActive: variant.isActive,
        optionValues: getInitialOptionValues(variant),
      })),
    },
  });

  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({
    control,
    name: "options",
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control,
    name: "variants",
  });

  const watchedOptions = useWatch({
    control,
    name: "options",
  });

  const watchedVariants = useWatch({
    control,
    name: "variants",
  });

  function addVariant() {
    appendVariant({
      title: "",
      sku: "",
      barcode: "",
      price: 0,
      compareAtPrice: undefined,
      stock: 0,
      isDefault: variantFields.length === 0,
      isActive: true,
      optionValues: [],
    });
  }

  function setDefaultVariant(index: number) {
    variantFields.forEach((_, variantIndex) => {
      setValue(`variants.${variantIndex}.isDefault`, variantIndex === index, {
        shouldDirty: true,
      });
    });
  }

  function updateVariantOption(
    variantIndex: number,
    optionName: string,
    value: string,
  ) {
    const currentValues = watchedVariants?.[variantIndex]?.optionValues ?? [];

    const nextValues = currentValues.filter(
      (item) => item.optionName !== optionName,
    );

    if (value) {
      nextValues.push({ optionName, value });
    }

    setValue(`variants.${variantIndex}.optionValues`, nextValues, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    setServerError("");
    setUploading(true);

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error("فقط فایل تصویری قابل آپلود است.");
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error("حجم هر تصویر نباید بیشتر از ۵ مگابایت باشد.");
        }

        const response = await uploadProductImage(file);
        const uploaded = response.data;

        setImages((previous) => [
          ...previous,
          {
            url: uploaded.url,
            filename: uploaded.filename,
            altText: "",
            isPrimary: previous.length === 0,
            sortOrder: previous.length,
            variantSku: "",
          },
        ]);
      }
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "آپلود تصویر با خطا مواجه شد.",
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function removeImage(index: number) {
    const image = images[index];

    // تصاویر ذخیره‌شده در دیتابیس را اینجا حذف نمی‌کنیم.
    // سرویس ویرایش محصول هنگام ذخیره، رکورد و فایل آن‌ها را مدیریت می‌کند.
    if (!image.id && image.filename) {
      try {
        await deleteProductImage(image.filename);
      } catch (error) {
        setServerError(
          error instanceof Error
            ? error.message
            : "حذف تصویر موقت با خطا مواجه شد.",
        );
        return;
      }
    }

    setImages((previous) => {
      const next = previous.filter((_, imageIndex) => imageIndex !== index);

      if (image.isPrimary && next.length > 0) {
        next[0].isPrimary = true;
      }

      return next.map((item, itemIndex) => ({
        ...item,
        sortOrder: itemIndex,
      }));
    });
  }

  function setPrimaryImage(index: number) {
    setImages((previous) =>
      previous.map((image, imageIndex) => ({
        ...image,
        isPrimary: imageIndex === index,
      })),
    );
  }

  function addSpecification() {
    setSpecifications((previous) => [
      ...previous,
      {
        group: "",
        name: "",
        value: "",
        sortOrder: previous.length,
      },
    ]);
  }

  function updateSpecification(
    index: number,
    field: keyof SpecificationDraft,
    value: string,
  ) {
    setSpecifications((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function removeSpecification(index: number) {
    setSpecifications((previous) =>
      previous
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, itemIndex) => ({
          ...item,
          sortOrder: itemIndex,
        })),
    );
  }

  async function handleSave(data: ProductEditFormValues) {
    try {
      setServerError("");

      const normalizedOptions = (data.options ?? []).map((option) => ({
        name: option.name.trim(),
        values: option.valuesText
          .split(/[,،]/)
          .map((value) => value.trim())
          .filter(Boolean),
      }));

      const normalizedImages: UpdateProductImageInput[] = images.map(
        (image, index) => ({
          ...(image.id ? { id: image.id } : {}),
          url: image.url,
          altText: image.altText || undefined,
          variantSku: image.variantSku || undefined,
          isPrimary: image.isPrimary,
          sortOrder: index,
        }),
      );

      const payload: UpdateProductInput = {
        title: data.title,
        slug: data.slug,
        categoryId: data.categoryId,
        brandId: data.brandId ?? null,
        description: data.description || null,
        shortDescription: data.shortDescription || null,
        warrantyTitle: data.warrantyTitle || null,
        warrantyMonths: data.warrantyMonths ?? null,
        isFeatured: data.isFeatured,
        status: data.status,

        options: normalizedOptions,

        variants: data.variants.map((variant) => ({
          ...(variant.id ? { id: variant.id } : {}),
          title: variant.title,
          sku: variant.sku,
          barcode: variant.barcode || null,
          price: variant.price,
          compareAtPrice: variant.compareAtPrice ?? null,
          stock: variant.stock,
          isDefault: variant.isDefault,
          isActive: variant.isActive,
          optionValues: variant.optionValues ?? [],
        })),

        images: normalizedImages,

        specifications: specifications
          .filter((item) => item.name.trim() && item.value.trim())
          .map((item, index) => ({
            group: item.group || null,
            name: item.name.trim(),
            value: item.value.trim(),
            sortOrder: index,
          })),
      };

      await onSave(product.id, payload);
      onClose();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "ویرایش محصول با خطا مواجه شد.",
      );
    }
  }

  function findFirstErrorMessage(value: unknown): string | undefined {
    if (!value || typeof value !== "object") {
      return undefined;
    }

    if ("message" in value && typeof value.message === "string") {
      return value.message;
    }

    for (const nestedValue of Object.values(value)) {
      const message = findFirstErrorMessage(nestedValue);

      if (message) {
        return message;
      }
    }

    return undefined;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSubmitting &&
          !uploading
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-product-title"
        className="max-h-[94dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-background p-4 shadow-2xl sm:max-w-4xl sm:rounded-2xl sm:p-6"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="edit-product-title"
              className="text-lg font-bold text-foreground"
            >
              ویرایش محصول
            </h2>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              اطلاعات، تنوع‌ها، تصاویر و مشخصات محصول را مدیریت کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || uploading}
            aria-label="بستن پنجره"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(handleSave, (formErrors) => {
            setServerError(
              findFirstErrorMessage(formErrors) ??
                "لطفاً اطلاعات فرم را بررسی کنید.",
            );
          })}
          className="space-y-8"
        >
          {/* اطلاعات اصلی */}
          <section className="space-y-4">
            <h3 className="border-b border-border pb-3 text-sm font-bold">
              اطلاعات اصلی محصول
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="نام محصول"
                htmlFor="edit-title"
                error={errors.title?.message}
              >
                <Input id="edit-title" {...register("title")} />
              </FormField>

              <FormField
                label="شناسه انگلیسی محصول"
                htmlFor="edit-slug"
                error={errors.slug?.message}
              >
                <Input id="edit-slug" dir="ltr" {...register("slug")} />
              </FormField>

              <FormField
                label="دسته‌بندی"
                htmlFor="edit-category"
                error={errors.categoryId?.message}
              >
                <select
                  id="edit-category"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                  {...register("categoryId")}
                >
                  <option value="">انتخاب دسته‌بندی</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="برند" htmlFor="edit-brand">
                <select
                  id="edit-brand"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                  {...register("brandId")}
                >
                  <option value="">بدون برند</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                label="مدت گارانتی (ماه)"
                htmlFor="edit-warrantyMonths"
                error={errors.warrantyMonths?.message}
              >
                <Input
                  id="edit-warrantyMonths"
                  type="number"
                  min="0"
                  {...register("warrantyMonths")}
                />
              </FormField>

              <FormField
                label="عنوان گارانتی"
                htmlFor="edit-warrantyTitle"
                error={errors.warrantyTitle?.message}
              >
                <Input id="edit-warrantyTitle" {...register("warrantyTitle")} />
              </FormField>
            </div>

            <FormField
              label="توضیح کوتاه"
              htmlFor="edit-shortDescription"
              error={errors.shortDescription?.message}
            >
              <Input
                id="edit-shortDescription"
                {...register("shortDescription")}
              />
            </FormField>

            <FormField
              label="توضیحات کامل"
              htmlFor="edit-description"
              error={errors.description?.message}
            >
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <MarkdownEditor
                    value={field.value ?? ""}
                    onChange={field.onChange}
                  />
                )}
              />
            </FormField>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-current"
                  {...register("isFeatured")}
                />
                <span className="text-sm text-foreground">محصول ویژه</span>
              </label>

              <FormField
                label="وضعیت انتشار"
                htmlFor="edit-status"
                error={errors.status?.message}
              >
                <select
                  id="edit-status"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                  {...register("status")}
                >
                  <option value="DRAFT">پیش‌نویس</option>
                  <option value="PUBLISHED">منتشر شده</option>
                  <option value="ARCHIVED">بایگانی شده</option>
                </select>
              </FormField>
            </div>
          </section>

          {/* ویژگی‌های محصول */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <h3 className="text-sm font-bold">ویژگی‌های محصول</h3>

              <Button
                type="button"
                variant="outline"
                onClick={() => appendOption({ name: "", valuesText: "" })}
              >
                <Plus size={16} />
                افزودن ویژگی
              </Button>
            </div>

            {optionFields.length === 0 && (
              <p className="rounded-xl bg-surface p-4 text-sm text-muted-foreground">
                هنوز ویژگی‌ای برای این محصول تعریف نشده است.
              </p>
            )}

            {optionFields.map((field, index) => (
              <div
                key={field.id}
                className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-[1fr_2fr_auto]"
              >
                <FormField
                  label="نام ویژگی"
                  htmlFor={`edit-option-name-${index}`}
                  error={errors.options?.[index]?.name?.message}
                >
                  <Input
                    id={`edit-option-name-${index}`}
                    placeholder="مثلاً رنگ"
                    {...register(`options.${index}.name`)}
                  />
                </FormField>

                <FormField
                  label="مقادیر ویژگی"
                  htmlFor={`edit-option-values-${index}`}
                  error={errors.options?.[index]?.valuesText?.message}
                >
                  <Input
                    id={`edit-option-values-${index}`}
                    placeholder="مشکی، سفید، آبی"
                    {...register(`options.${index}.valuesText`)}
                  />
                </FormField>

                <button
                  type="button"
                  onClick={() => removeOption(index)}
                  className="mt-6 flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface hover:text-destructive"
                  aria-label="حذف ویژگی"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </section>

          {/* تنوع‌ها */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <h3 className="text-sm font-bold">تنوع‌ها و موجودی</h3>

              <Button type="button" variant="outline" onClick={addVariant}>
                <Plus size={16} />
                افزودن تنوع
              </Button>
            </div>

            {variantFields.map((field, index) => (
              <div
                key={field.id}
                className="space-y-4 rounded-xl border border-border p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">
                      تنوع شماره {index + 1}
                    </span>

                    {watchedVariants?.[index]?.isDefault && (
                      <span className="rounded-full bg-surface px-2 py-1 text-xs text-foreground">
                        پیش‌فرض
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface hover:text-destructive"
                    aria-label="حذف تنوع"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="عنوان تنوع"
                    htmlFor={`edit-variant-title-${index}`}
                    error={errors.variants?.[index]?.title?.message}
                  >
                    <Input
                      id={`edit-variant-title-${index}`}
                      placeholder="مثلاً مشکی - ۱۲۸ گیگ"
                      {...register(`variants.${index}.title`)}
                    />
                  </FormField>

                  <FormField
                    label="SKU"
                    htmlFor={`edit-variant-sku-${index}`}
                    error={errors.variants?.[index]?.sku?.message}
                  >
                    <Input
                      id={`edit-variant-sku-${index}`}
                      dir="ltr"
                      {...register(`variants.${index}.sku`)}
                    />
                  </FormField>

                  <FormField
                    label="بارکد"
                    htmlFor={`edit-variant-barcode-${index}`}
                  >
                    <Input
                      id={`edit-variant-barcode-${index}`}
                      dir="ltr"
                      {...register(`variants.${index}.barcode`)}
                    />
                  </FormField>

                  <FormField
                    label="قیمت (تومان)"
                    htmlFor={`edit-variant-price-${index}`}
                    error={errors.variants?.[index]?.price?.message}
                  >
                    <Input
                      id={`edit-variant-price-${index}`}
                      type="number"
                      min="0"
                      {...register(`variants.${index}.price`)}
                    />
                  </FormField>

                  <FormField
                    label="قیمت قبل از تخفیف (تومان)"
                    htmlFor={`edit-variant-compare-${index}`}
                    error={errors.variants?.[index]?.compareAtPrice?.message}
                  >
                    <Input
                      id={`edit-variant-compare-${index}`}
                      type="number"
                      min="0"
                      {...register(`variants.${index}.compareAtPrice`)}
                    />
                  </FormField>

                  <FormField
                    label="موجودی"
                    htmlFor={`edit-variant-stock-${index}`}
                    error={errors.variants?.[index]?.stock?.message}
                  >
                    <Input
                      id={`edit-variant-stock-${index}`}
                      type="number"
                      min="0"
                      {...register(`variants.${index}.stock`)}
                    />
                  </FormField>
                </div>

                {/* انتخاب مقدار ویژگی برای هر تنوع */}
                {watchedOptions?.length ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {watchedOptions.map((option, optionIndex) => {
                      const values = (option.valuesText ?? "")
                        .split(/[,،]/)
                        .map((value) => value.trim())
                        .filter(Boolean);

                      const selectedValue =
                        watchedVariants?.[index]?.optionValues?.find(
                          (item) => item.optionName === option.name,
                        )?.value ?? "";

                      return (
                        <FormField
                          key={`${field.id}-${optionIndex}`}
                          label={option.name || `ویژگی ${optionIndex + 1}`}
                          htmlFor={`edit-variant-option-${index}-${optionIndex}`}
                        >
                          <select
                            id={`edit-variant-option-${index}-${optionIndex}`}
                            value={selectedValue}
                            onChange={(event) =>
                              updateVariantOption(
                                index,
                                option.name,
                                event.target.value,
                              )
                            }
                            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                          >
                            <option value="">انتخاب مقدار</option>
                            {values.map((value) => (
                              <option key={value} value={value}>
                                {value}
                              </option>
                            ))}
                          </select>
                        </FormField>
                      );
                    })}
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-4 border-t border-border pt-3">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-current"
                      {...register(`variants.${index}.isActive`)}
                    />
                    فعال
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-current"
                      checked={!!watchedVariants?.[index]?.isDefault}
                      onChange={() => setDefaultVariant(index)}
                    />
                    تنوع پیش‌فرض
                  </label>
                </div>
              </div>
            ))}
          </section>

          {/* تصاویر */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <h3 className="text-sm font-bold">تصاویر محصول</h3>

              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <ImagePlus size={16} />
                افزودن تصویر
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={handleImageUpload}
              />
            </div>

            <p className="text-xs leading-6 text-muted-foreground">
              فرمت‌های مجاز JPG، PNG و WebP هستند. حداکثر حجم هر تصویر ۵ مگابایت
              است. برای هر محصول یک تصویر اصلی انتخاب کنید.
            </p>

            {uploading && (
              <p className="text-sm text-muted-foreground">
                در حال آپلود تصاویر...
              </p>
            )}

            {images.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                هنوز تصویری برای این محصول ثبت نشده است.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {images.map((image, index) => (
                  <div
                    key={image.id ?? image.filename ?? image.url}
                    className="overflow-hidden rounded-xl border border-border"
                  >
                    <div className="relative aspect-square bg-surface">
                      <img
                        src={image.url}
                        alt={image.altText || product.title}
                        className="h-full w-full object-contain"
                      />

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-background/90 text-destructive shadow-sm"
                        aria-label="حذف تصویر"
                      >
                        <Trash2 size={15} />
                      </button>

                      {image.isPrimary && (
                        <span className="absolute right-2 top-2 rounded-md bg-background px-2 py-1 text-xs font-medium">
                          تصویر اصلی
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 p-2">
                      <Input
                        value={image.altText}
                        placeholder="متن جایگزین تصویر"
                        onChange={(event) =>
                          setImages((previous) =>
                            previous.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, altText: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />

                      <select
                        value={image.variantSku ?? ""}
                        onChange={(event) =>
                          setImages((previous) =>
                            previous.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, variantSku: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs"
                      >
                        <option value="">تصویر عمومی محصول</option>
                        {watchedVariants?.map((variant, variantIndex) => (
                          <option
                            key={variant.sku || variantIndex}
                            value={variant.sku}
                          >
                            {variant.title || variant.sku}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2 text-xs text-muted-foreground hover:bg-surface"
                      >
                        <Star
                          size={14}
                          fill={image.isPrimary ? "currentColor" : "none"}
                        />
                        انتخاب تصویر اصلی
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* مشخصات فنی */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <h3 className="text-sm font-bold">مشخصات فنی</h3>

              <Button
                type="button"
                variant="outline"
                onClick={addSpecification}
              >
                <Plus size={16} />
                افزودن مشخصه
              </Button>
            </div>

            {specifications.length === 0 && (
              <p className="rounded-xl bg-surface p-4 text-sm text-muted-foreground">
                هنوز مشخصه فنی‌ای ثبت نشده است.
              </p>
            )}

            {specifications.map((item, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-[1fr_1fr_2fr_auto]"
              >
                <Input
                  value={item.group}
                  placeholder="گروه، مثلاً باتری"
                  onChange={(event) =>
                    updateSpecification(index, "group", event.target.value)
                  }
                />

                <Input
                  value={item.name}
                  placeholder="نام مشخصه"
                  onChange={(event) =>
                    updateSpecification(index, "name", event.target.value)
                  }
                />

                <Input
                  value={item.value}
                  placeholder="مقدار مشخصه"
                  onChange={(event) =>
                    updateSpecification(index, "value", event.target.value)
                  }
                />

                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface hover:text-destructive"
                  aria-label="حذف مشخصه"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </section>

          {serverError && <FormError message={serverError} />}

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting || uploading}
            >
              انصراف
            </Button>

            <Button
              type="submit"
              loading={isSubmitting || uploading}
              disabled={uploading}
            >
              ذخیره تغییرات
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
