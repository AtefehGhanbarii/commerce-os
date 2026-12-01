"use client";

import { useState } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import {
  uploadProductImage,
  deleteProductImage,
} from "../services/product-api";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/src/components/ui/input/Input";
import { Textarea } from "@/src/components/ui/textarea/Textarea";
import { FormField } from "@/src/components/ui/form/FormField";
import { FormError } from "@/src/components/ui/form/FormError";
import { Button } from "@/src/components/ui/button/Button";

import type {
  CreateProductImageInput,
  UploadedProductImage,
} from "../types/product.types";

import {
  productSchema,
  type ProductFormValues,
} from "../schemas/product.schema";

import type { Category } from "../types/category.types";

import { useCreateProduct } from "../hooks/useCreateProduct";
import { useCategories } from "../hooks/useCategories";
import { useBrands } from "../hooks/useBrands";

// ============================================
// Helpers
// ============================================

function flattenCategories(
  categories: Category[],
  depth = 0,
): { id: number; name: string; depth: number }[] {
  return categories.flatMap((category) => [
    {
      id: category.id,
      name: category.name,
      depth,
    },
    ...flattenCategories(category.children ?? [], depth + 1),
  ]);
}

// پشتیبانی از کامای فارسی و انگلیسی
function parseOptionValues(valuesText: string): string[] {
  return valuesText
    .split(/[،,]/)
    .map((value) => value.trim())
    .filter(Boolean);
}

const selectClassName =
  "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-foreground disabled:cursor-not-allowed disabled:opacity-50";

const variantInputClassName =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-foreground disabled:cursor-not-allowed disabled:opacity-50";

interface ProductImageDraft extends UploadedProductImage {
  altText: string;
  isPrimary: boolean;
}

// ============================================
// Component
// ============================================

export function ProductForm() {
  const createProductMutation = useCreateProduct();

  const categoriesQuery = useCategories();
  const brandsQuery = useBrands();

  const [successMessage, setSuccessMessage] = useState("");
  const [serverError, setServerError] = useState("");

  const categories = categoriesQuery.data?.data ?? [];
  const brands = brandsQuery.data?.data ?? [];

  const [productImages, setProductImages] = useState<ProductImageDraft[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [imageUploadError, setImageUploadError] = useState("");
  const [deletingImageFilename, setDeletingImageFilename] = useState("");
  const [imageDeleteError, setImageDeleteError] = useState("");

  const categoryOptions = flattenCategories(categories);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof productSchema>, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),

    defaultValues: {
      title: "",
      slug: "",
      categoryId: 0,
      brandId: undefined,
      shortDescription: "",
      description: "",
      warrantyTitle: "",
      warrantyMonths: undefined,
      isFeatured: false,
      status: "DRAFT",

      options: [],

      variants: [
        {
          title: "",
          sku: "",
          price: 0,
          stock: 0,
          compareAtPrice: undefined,
          isDefault: true,
          isActive: true,
          optionValues: [],
        },
      ],
    },
  });

  // ============================================
  // Field Arrays
  // ============================================

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariantField,
  } = useFieldArray({
    control,
    name: "variants",
  });

  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOptionField,
  } = useFieldArray({
    control,
    name: "options",
  });

  // ============================================
  // Watched Values
  // ============================================

  const watchedVariants =
    useWatch({
      control,
      name: "variants",
    }) ?? [];

  const watchedOptions =
    useWatch({
      control,
      name: "options",
    }) ?? [];

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    // امکان انتخاب دوباره همان فایل
    event.target.value = "";

    if (files.length === 0) return;

    setImageUploadError("");
    setIsUploadingImages(true);

    try {
      const uploadedImages = await Promise.all(
        files.map(async (file) => {
          const response = await uploadProductImage(file);

          return {
            ...response.data,
            altText: "",
            isPrimary: false,
          };
        }),
      );

      setProductImages((currentImages) => {
        const nextImages = [...currentImages, ...uploadedImages];

        // اگر هنوز تصویر اصلی نداریم، اولین تصویر را اصلی می‌کنیم.
        if (!nextImages.some((image) => image.isPrimary)) {
          nextImages[0] = {
            ...nextImages[0],
            isPrimary: true,
          };
        }

        return nextImages;
      });
    } catch (error) {
      setImageUploadError(
        error instanceof Error
          ? error.message
          : "آپلود تصاویر با خطا مواجه شد.",
      );
      {
        imageDeleteError && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {imageDeleteError}
          </p>
        );
      }
    } finally {
      setIsUploadingImages(false);
    }
  }

  function setPrimaryImage(selectedIndex: number) {
    setProductImages((currentImages) =>
      currentImages.map((image, index) => ({
        ...image,
        isPrimary: index === selectedIndex,
      })),
    );
  }

  function updateImageAltText(index: number, altText: string) {
    setProductImages((currentImages) =>
      currentImages.map((image, imageIndex) =>
        imageIndex === index ? { ...image, altText } : image,
      ),
    );
  }

  async function removeProductImage(index: number) {
    const image = productImages[index];

    if (!image) return;

    setImageDeleteError("");
    setDeletingImageFilename(image.filename);

    try {
      // ابتدا فایل را از سرور حذف می‌کنیم.
      await deleteProductImage(image.filename);

      // فقط بعد از حذف موفق از سرور، تصویر را از فرم حذف می‌کنیم.
      setProductImages((currentImages) => {
        const nextImages = currentImages.filter(
          (item) => item.filename !== image.filename,
        );

        if (image.isPrimary && nextImages.length > 0) {
          nextImages[0] = {
            ...nextImages[0],
            isPrimary: true,
          };
        }

        return nextImages;
      });
    } catch (error) {
      setImageDeleteError(
        error instanceof Error ? error.message : "حذف تصویر با خطا مواجه شد.",
      );
    } finally {
      setDeletingImageFilename("");
    }
  }
  // ============================================
  // Variant Handlers
  // ============================================

  function addVariant() {
    appendVariant({
      title: "",
      sku: "",
      price: 0,
      stock: 0,
      compareAtPrice: undefined,
      isDefault: false,
      isActive: true,

      // برای هر ویژگی محصول یک انتخاب خالی ایجاد می‌کنیم.
      optionValues: watchedOptions.map((option) => ({
        optionName: option.name,
        value: "",
      })),
    });
  }

  function selectDefaultVariant(selectedIndex: number) {
    watchedVariants.forEach((_, index) => {
      setValue(`variants.${index}.isDefault`, index === selectedIndex, {
        shouldValidate: true,
      });
    });
  }

  function removeVariant(index: number) {
    const wasDefault = watchedVariants[index]?.isDefault;
    const remainingCount = variantFields.length - 1;

    removeVariantField(index);

    if (wasDefault && remainingCount > 0) {
      const nextDefaultIndex = index === 0 ? 0 : index - 1;

      setValue(`variants.${nextDefaultIndex}.isDefault`, true, {
        shouldValidate: true,
      });
    }
  }

  // ============================================
  // Product Option Handlers
  // ============================================

  function addOption() {
    appendOption({
      name: "",
      valuesText: "",
    });

    // به تمام تنوع‌ها یک انتخاب جدید اضافه می‌کنیم.
    watchedVariants.forEach((variant, variantIndex) => {
      const currentSelections = variant.optionValues ?? [];

      setValue(
        `variants.${variantIndex}.optionValues`,
        [
          ...currentSelections,
          {
            optionName: "",
            value: "",
          },
        ],
        {
          shouldValidate: false,
        },
      );
    });
  }

  function removeOption(index: number) {
    removeOptionField(index);

    // انتخاب مربوط به ویژگی حذف‌شده را از تمام تنوع‌ها حذف می‌کنیم.
    watchedVariants.forEach((variant, variantIndex) => {
      const currentSelections = [...(variant.optionValues ?? [])];

      currentSelections.splice(index, 1);

      setValue(`variants.${variantIndex}.optionValues`, currentSelections, {
        shouldValidate: true,
      });
    });
  }

  function updateOptionName(index: number, name: string) {
    // نام ویژگی در اطلاعات هر تنوع نیز باید به‌روز شود.
    watchedVariants.forEach((variant, variantIndex) => {
      setValue(
        `variants.${variantIndex}.optionValues.${index}.optionName`,
        name,
        {
          shouldValidate: true,
        },
      );
    });
  }

  // ============================================
  // Submit
  // ============================================

  async function onSubmit(data: ProductFormValues) {
    setSuccessMessage("");
    setServerError("");

    try {
      await createProductMutation.mutateAsync({
        title: data.title,
        slug: data.slug,

        shortDescription: data.shortDescription || undefined,
        description: data.description,

        categoryId: data.categoryId,
        brandId: data.brandId || undefined,

        warrantyTitle: data.warrantyTitle || undefined,
        warrantyMonths: data.warrantyMonths || undefined,

        status: data.status,
        isFeatured: data.isFeatured,

        // تبدیل متن مقادیر ویژگی به آرایه
        options: data.options
          ?.map((option) => ({
            name: option.name.trim(),
            values: parseOptionValues(option.valuesText),
          }))
          .filter((option) => option.values.length > 0),
        images: productImages.map((image, index) => ({
          url: image.url,
          altText: image.altText.trim() || data.title,
          isPrimary: image.isPrimary,
          sortOrder: index,
        })),
        // اتصال مقدار ویژگی‌ها به هر تنوع
        variants: data.variants.map((variant) => ({
          title: variant.title || undefined,
          sku: variant.sku,
          price: variant.price,
          stock: variant.stock,
          compareAtPrice: variant.compareAtPrice,
          isDefault: variant.isDefault,
          isActive: variant.isActive,

          optionValues: variant.optionValues?.map((selection, index) => ({
            optionName:
              data.options?.[index]?.name.trim() ?? selection.optionName,
            value: selection.value.trim(),
          })),
        })),
      });

      reset();
      setProductImages([]);

      setSuccessMessage("محصول با موفقیت ثبت شد.");
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "ثبت محصول با خطا مواجه شد.",
      );
    }
  }

  // ============================================
  // Render
  // ============================================

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-4xl space-y-6"
    >
      {/* ====================================== */}
      {/* اطلاعات اصلی محصول */}
      {/* ====================================== */}

      <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-foreground">
            اطلاعات اصلی محصول
          </h2>

          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            اطلاعات عمومی محصول را وارد کنید.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="نام محصول"
            htmlFor="title"
            error={errors.title?.message}
          >
            <Input
              id="title"
              placeholder="مثلاً پاوربانک Anker"
              aria-invalid={!!errors.title}
              {...register("title")}
            />
          </FormField>

          <FormField
            label="شناسه انگلیسی محصول (Slug)"
            htmlFor="slug"
            error={errors.slug?.message}
          >
            <Input
              id="slug"
              dir="ltr"
              placeholder="anker-powerbank-20000"
              aria-invalid={!!errors.slug}
              {...register("slug")}
            />
          </FormField>

          <FormField
            label="دسته‌بندی"
            htmlFor="categoryId"
            error={errors.categoryId?.message}
          >
            <select
              id="categoryId"
              className={selectClassName}
              aria-invalid={!!errors.categoryId}
              disabled={categoriesQuery.isLoading}
              {...register("categoryId")}
            >
              <option value="0">
                {categoriesQuery.isLoading
                  ? "در حال دریافت دسته‌بندی‌ها..."
                  : "انتخاب دسته‌بندی"}
              </option>

              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {"— ".repeat(category.depth)}
                  {category.name}
                </option>
              ))}
            </select>

            {categoriesQuery.isError && (
              <p className="mt-1 text-xs text-destructive">
                دریافت دسته‌بندی‌ها با خطا مواجه شد.
              </p>
            )}

            {!categoriesQuery.isLoading &&
              !categoriesQuery.isError &&
              categories.length === 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  هنوز دسته‌بندی فعالی ثبت نشده است.
                </p>
              )}
          </FormField>

          <FormField
            label="برند"
            htmlFor="brandId"
            error={errors.brandId?.message}
          >
            <select
              id="brandId"
              className={selectClassName}
              aria-invalid={!!errors.brandId}
              disabled={brandsQuery.isLoading}
              {...register("brandId")}
            >
              <option value="">
                {brandsQuery.isLoading
                  ? "در حال دریافت برندها..."
                  : "انتخاب برند (اختیاری)"}
              </option>

              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>

            {brandsQuery.isError && (
              <p className="mt-1 text-xs text-destructive">
                دریافت برندها با خطا مواجه شد.
              </p>
            )}
          </FormField>

          <FormField
            label="وضعیت انتشار"
            htmlFor="status"
            error={errors.status?.message}
          >
            <select
              id="status"
              className={selectClassName}
              {...register("status")}
            >
              <option value="DRAFT">پیش‌نویس</option>
              <option value="PUBLISHED">انتشار محصول</option>
            </select>
          </FormField>
        </div>

        <div className="mt-4 space-y-4">
          <FormField
            label="توضیح کوتاه"
            htmlFor="shortDescription"
            error={errors.shortDescription?.message}
          >
            <Textarea
              id="shortDescription"
              rows={2}
              placeholder="یک توضیح کوتاه برای نمایش در کارت محصول..."
              {...register("shortDescription")}
            />
          </FormField>

          <FormField
            label="توضیحات کامل محصول"
            htmlFor="description"
            error={errors.description?.message}
          >
            <Textarea
              id="description"
              rows={5}
              placeholder="توضیحات کامل محصول را وارد کنید..."
              aria-invalid={!!errors.description}
              {...register("description")}
            />
          </FormField>
        </div>
      </section>

      {/* ====================================== */}
      {/* تصاویر محصول */}
      {/* ====================================== */}

      <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-foreground">تصاویر محصول</h2>

          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            تصویر اصلی و تصاویر گالری محصول را انتخاب کنید. فرمت‌های مجاز JPEG،
            PNG و WebP هستند.
          </p>
        </div>

        <label
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-8 text-center transition hover:bg-muted ${
            isUploadingImages ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <span className="mb-2 text-3xl text-muted-foreground">＋</span>

          <span className="text-sm font-semibold text-foreground">
            انتخاب تصاویر محصول
          </span>

          <span className="mt-1 text-xs text-muted-foreground">
            امکان انتخاب چند تصویر وجود دارد.
          </span>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={isUploadingImages}
            onChange={handleImageUpload}
            className="hidden"
          />
        </label>

        {isUploadingImages && (
          <p className="mt-3 text-sm text-muted-foreground" role="status">
            در حال آپلود تصاویر...
          </p>
        )}

        {imageUploadError && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {imageUploadError}
          </p>
        )}

        {productImages.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                تصاویر آپلودشده
              </h3>

              <span className="text-xs text-muted-foreground">
                {productImages.length} تصویر
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {productImages.map((image, index) => (
                <div
                  key={image.filename}
                  className="overflow-hidden rounded-xl border border-border"
                >
                  <div className="relative aspect-square bg-muted">
                    <img
                      src={image.url}
                      alt={image.altText || "تصویر محصول"}
                      className="h-full w-full object-contain"
                    />

                    {image.isPrimary && (
                      <span className="absolute right-2 top-2 rounded-lg bg-foreground px-2 py-1 text-[10px] font-medium text-background">
                        تصویر اصلی
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 p-3">
                    <input
                      type="text"
                      value={image.altText}
                      onChange={(event) =>
                        updateImageAltText(index, event.target.value)
                      }
                      placeholder="متن جایگزین تصویر"
                      className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-foreground"
                    />

                    {!image.isPrimary && (
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className="w-full rounded-lg border border-border px-2 py-2 text-xs font-medium text-foreground transition hover:bg-muted"
                      >
                        انتخاب به‌عنوان تصویر اصلی
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!!deletingImageFilename}
                      onClick={() => removeProductImage(index)}
                      className="w-full rounded-lg px-2 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingImageFilename === image.filename
                        ? "در حال حذف..."
                        : "حذف از گالری"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ====================================== */}
      {/* ویژگی‌های محصول */}
      {/* ====================================== */}

      <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              ویژگی‌های محصول
            </h2>

            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              ویژگی‌هایی مثل رنگ، ظرفیت یا حافظه را تعریف کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={addOption}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            + افزودن ویژگی
          </button>
        </div>

        {optionFields.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">
              هنوز ویژگی‌ای برای محصول تعریف نشده است.
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              مثلاً می‌توانید ویژگی رنگ یا ظرفیت را اضافه کنید.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {optionFields.map((field, index) => (
              <div
                key={field.id}
                className="rounded-xl border border-border p-4"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-foreground">
                    ویژگی شماره {index + 1}
                  </h3>

                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="text-xs font-medium text-destructive hover:underline"
                  >
                    حذف ویژگی
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="نام ویژگی"
                    htmlFor={`option-name-${index}`}
                    error={errors.options?.[index]?.name?.message}
                  >
                    <Input
                      id={`option-name-${index}`}
                      placeholder="مثلاً رنگ"
                      aria-invalid={!!errors.options?.[index]?.name}
                      {...register(`options.${index}.name`, {
                        onChange: (event) => {
                          updateOptionName(index, event.target.value);
                        },
                      })}
                    />
                  </FormField>

                  <FormField
                    label="مقادیر ویژگی"
                    htmlFor={`option-values-${index}`}
                    error={errors.options?.[index]?.valuesText?.message}
                  >
                    <Input
                      id={`option-values-${index}`}
                      placeholder="مشکی، سفید، آبی"
                      aria-invalid={!!errors.options?.[index]?.valuesText}
                      {...register(`options.${index}.valuesText`)}
                    />
                  </FormField>
                </div>

                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  مقادیر را با کامای فارسی یا انگلیسی از هم جدا کنید.
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ====================================== */}
      {/* تنوع‌های محصول */}
      {/* ====================================== */}

      <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              تنوع‌های محصول
            </h2>

            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              برای هر تنوع، کد کالا، قیمت، موجودی و مقادیر ویژگی‌ها را مشخص
              کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={addVariant}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            + افزودن تنوع
          </button>
        </div>

        <div className="space-y-4">
          {variantFields.map((field, index) => (
            <div key={field.id} className="rounded-xl border border-border p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-foreground">
                  تنوع شماره {index + 1}
                </h3>

                <div className="flex items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="radio"
                      name="defaultVariant"
                      checked={!!watchedVariants[index]?.isDefault}
                      onChange={() => selectDefaultVariant(index)}
                      className="accent-current"
                    />
                    تنوع پیش‌فرض
                  </label>

                  {variantFields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-xs font-medium text-destructive hover:underline"
                    >
                      حذف تنوع
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  label="عنوان تنوع"
                  htmlFor={`variant-title-${index}`}
                  error={errors.variants?.[index]?.title?.message}
                >
                  <Input
                    id={`variant-title-${index}`}
                    placeholder="مثلاً مشکی، ظرفیت ۲۰۰۰۰"
                    {...register(`variants.${index}.title`)}
                  />
                </FormField>

                <FormField
                  label="کد کالا (SKU)"
                  htmlFor={`variant-sku-${index}`}
                  error={errors.variants?.[index]?.sku?.message}
                >
                  <Input
                    id={`variant-sku-${index}`}
                    dir="ltr"
                    placeholder="ANK-PB-20K-BLK"
                    aria-invalid={!!errors.variants?.[index]?.sku}
                    {...register(`variants.${index}.sku`)}
                  />
                </FormField>

                <FormField
                  label="قیمت فروش (تومان)"
                  htmlFor={`variant-price-${index}`}
                  error={errors.variants?.[index]?.price?.message}
                >
                  <Input
                    id={`variant-price-${index}`}
                    type="number"
                    min="1"
                    placeholder="2490000"
                    aria-invalid={!!errors.variants?.[index]?.price}
                    {...register(`variants.${index}.price`)}
                  />
                </FormField>

                <FormField
                  label="قیمت قبل از تخفیف (تومان)"
                  htmlFor={`variant-compare-${index}`}
                  error={errors.variants?.[index]?.compareAtPrice?.message}
                >
                  <Input
                    id={`variant-compare-${index}`}
                    type="number"
                    min="1"
                    placeholder="اختیاری"
                    {...register(`variants.${index}.compareAtPrice`)}
                  />
                </FormField>

                <FormField
                  label="موجودی اولیه"
                  htmlFor={`variant-stock-${index}`}
                  error={errors.variants?.[index]?.stock?.message}
                >
                  <Input
                    id={`variant-stock-${index}`}
                    type="number"
                    min="0"
                    placeholder="10"
                    aria-invalid={!!errors.variants?.[index]?.stock}
                    {...register(`variants.${index}.stock`)}
                  />
                </FormField>
              </div>

              {/* انتخاب مقادیر ویژگی برای این تنوع */}

              {watchedOptions.length > 0 && (
                <div className="mt-5 border-t border-border pt-4">
                  <h4 className="mb-3 text-sm font-semibold text-foreground">
                    ویژگی‌های این تنوع
                  </h4>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {watchedOptions.map((option, optionIndex) => {
                      const values = parseOptionValues(option.valuesText ?? "");

                      return (
                        <FormField
                          key={optionIndex}
                          label={option.name || `ویژگی ${optionIndex + 1}`}
                          htmlFor={`variant-${index}-option-${optionIndex}`}
                          error={
                            errors.variants?.[index]?.optionValues?.[
                              optionIndex
                            ]?.value?.message
                          }
                        >
                          <select
                            id={`variant-${index}-option-${optionIndex}`}
                            className={selectClassName}
                            disabled={values.length === 0}
                            aria-invalid={
                              !!errors.variants?.[index]?.optionValues?.[
                                optionIndex
                              ]?.value
                            }
                            {...register(
                              `variants.${index}.optionValues.${optionIndex}.value`,
                            )}
                          >
                            <option value="">
                              {values.length > 0
                                ? "انتخاب مقدار"
                                : "ابتدا مقادیر ویژگی را وارد کنید"}
                            </option>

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
                </div>
              )}

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-current"
                  {...register(`variants.${index}.isActive`)}
                />
                این تنوع فعال باشد
              </label>
            </div>
          ))}
        </div>

        {errors.variants?.message && (
          <p className="mt-3 text-sm text-destructive">
            {errors.variants.message}
          </p>
        )}
      </section>

      {/* ====================================== */}
      {/* گارانتی و تنظیمات */}
      {/* ====================================== */}

      <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-foreground">
            گارانتی و تنظیمات
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="عنوان گارانتی"
            htmlFor="warrantyTitle"
            error={errors.warrantyTitle?.message}
          >
            <Input
              id="warrantyTitle"
              placeholder="مثلاً گارانتی ۱۸ ماهه شرکتی"
              {...register("warrantyTitle")}
            />
          </FormField>

          <FormField
            label="مدت گارانتی (ماه)"
            htmlFor="warrantyMonths"
            error={errors.warrantyMonths?.message}
          >
            <Input
              id="warrantyMonths"
              type="number"
              min="0"
              placeholder="مثلاً 18"
              {...register("warrantyMonths")}
            />
          </FormField>
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl border border-border p-4">
          <input
            type="checkbox"
            className="h-4 w-4 accent-current"
            {...register("isFeatured")}
          />

          <span className="text-sm font-medium text-foreground">
            نمایش به‌عنوان محصول ویژه
          </span>
        </label>
      </section>

      {/* ====================================== */}
      {/* Messages & Submit */}
      {/* ====================================== */}

      {successMessage && (
        <p
          className="rounded-xl bg-success/10 p-4 text-sm text-success"
          role="status"
        >
          {successMessage}
        </p>
      )}

      <FormError message={serverError} />

      <div className="flex justify-end">
        <Button type="submit" loading={createProductMutation.isPending}>
          ثبت محصول
        </Button>
      </div>
    </form>
  );
}
