import { z } from "zod";

// ============================================
// Helpers
// ============================================

const optionalNumber = z.preprocess(
  (value) =>
    value === "" || value === undefined || value === null
      ? undefined
      : Number(value),
  z.number().int().min(0).optional(),
);

const optionalPositiveNumber = z.preprocess(
  (value) =>
    value === "" || value === undefined || value === null
      ? undefined
      : Number(value),
  z
    .number()
    .int()
    .positive("قیمت قبل از تخفیف باید بیشتر از صفر باشد.")
    .optional(),
);

const optionalId = z.preprocess(
  (value) =>
    value === "" || value === undefined || value === null
      ? undefined
      : Number(value),
  z.number().int().positive().optional(),
);

// ============================================
// Product Options
// ============================================

const productOptionSchema = z
  .object({
    name: z.string().trim().min(1, "نام ویژگی الزامی است."),
    valuesText: z.string().trim().min(1, "مقادیر ویژگی الزامی است."),
  })
  .superRefine((option, ctx) => {
    const values = option.valuesText
      .split(/[،,]/)
      .map((value) => value.trim())
      .filter(Boolean);

    if (values.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "حداقل یک مقدار برای ویژگی وارد کنید.",
        path: ["valuesText"],
      });
    }

    if (values.length !== new Set(values).size) {
      ctx.addIssue({
        code: "custom",
        message: "مقادیر یک ویژگی نباید تکراری باشند.",
        path: ["valuesText"],
      });
    }
  });

// ============================================
// Variant Option Values
// ============================================

const variantOptionValueSchema = z.object({
  optionName: z.string().trim().min(1),
  value: z.string().trim().min(1, "مقدار ویژگی الزامی است."),
});

// ============================================
// Product Variant
// ============================================

const productVariantSchema = z.object({
  // در ویرایش برای تشخیص تنوع‌های قبلی استفاده می‌شود.
  id: optionalId,

  title: z.string().trim().max(100).optional(),

  sku: z.string().trim().min(2, "کد کالا حداقل ۲ کاراکتر باشد.").max(80),

  barcode: z.string().trim().max(80).optional(),

  price: z.coerce.number().int().positive("قیمت باید بیشتر از صفر باشد."),

  compareAtPrice: optionalPositiveNumber,

  stock: z.coerce.number().int().min(0, "موجودی نمی‌تواند منفی باشد."),

  isDefault: z.boolean(),

  isActive: z.boolean(),

  optionValues: z.array(variantOptionValueSchema).optional(),
});

// ============================================
// Shared Product Validation
// ============================================

function validateProductRelations(
  product: {
    options?: { name: string; valuesText: string }[];
    variants: {
      optionValues?: { optionName: string; value: string }[];
    }[];
  },
  ctx: z.RefinementCtx,
) {
  const options = product.options ?? [];
  const optionNames = new Set<string>();

  options.forEach((option, index) => {
    const normalizedName = option.name.toLowerCase();

    if (optionNames.has(normalizedName)) {
      ctx.addIssue({
        code: "custom",
        message: "نام ویژگی نباید تکراری باشد.",
        path: ["options", index, "name"],
      });
    }

    optionNames.add(normalizedName);
  });

  product.variants.forEach((variant, variantIndex) => {
    const selections = variant.optionValues ?? [];
    const selectedNames = new Set<string>();

    if (options.length === 0 && selections.length > 0) {
      ctx.addIssue({
        code: "custom",
        message: "برای این محصول هنوز ویژگی‌ای تعریف نشده است.",
        path: ["variants", variantIndex, "optionValues"],
      });

      return;
    }

    selections.forEach((selection, selectionIndex) => {
      const normalizedName = selection.optionName.toLowerCase();

      if (selectedNames.has(normalizedName)) {
        ctx.addIssue({
          code: "custom",
          message: "یک ویژگی نباید برای یک تنوع دوبار انتخاب شود.",
          path: ["variants", variantIndex, "optionValues", selectionIndex],
        });
      }

      selectedNames.add(normalizedName);

      const matchingOption = options.find(
        (option) => option.name.toLowerCase() === normalizedName,
      );

      if (!matchingOption) {
        ctx.addIssue({
          code: "custom",
          message: "این ویژگی در مشخصات محصول تعریف نشده است.",
          path: [
            "variants",
            variantIndex,
            "optionValues",
            selectionIndex,
            "optionName",
          ],
        });

        return;
      }

      const allowedValues = matchingOption.valuesText
        .split(/[،,]/)
        .map((value) => value.trim())
        .filter(Boolean);

      if (!allowedValues.includes(selection.value)) {
        ctx.addIssue({
          code: "custom",
          message: "مقدار انتخاب‌شده برای این ویژگی معتبر نیست.",
          path: [
            "variants",
            variantIndex,
            "optionValues",
            selectionIndex,
            "value",
          ],
        });
      }
    });

    options.forEach((option) => {
      const hasSelection = selections.some(
        (selection) =>
          selection.optionName.toLowerCase() === option.name.toLowerCase(),
      );

      if (!hasSelection) {
        ctx.addIssue({
          code: "custom",
          message: `برای ویژگی «${option.name}» یک مقدار انتخاب کنید.`,
          path: ["variants", variantIndex, "optionValues"],
        });
      }
    });
  });
}

function validateVariantDefaults(
  variants: { isDefault: boolean; isActive: boolean }[],
  ctx: z.RefinementCtx,
) {
  const activeVariants = variants.filter((variant) => variant.isActive);

  if (activeVariants.length === 0) {
    ctx.addIssue({
      code: "custom",
      message: "حداقل یک تنوع باید فعال باشد.",
      path: ["variants"],
    });

    return;
  }

  const defaultCount = activeVariants.filter(
    (variant) => variant.isDefault,
  ).length;

  if (defaultCount !== 1) {
    ctx.addIssue({
      code: "custom",
      message: "باید دقیقاً یک تنوع فعال به‌عنوان پیش‌فرض انتخاب شود.",
      path: ["variants"],
    });
  }
}

function validateVariantSkus(
  variants: { sku: string }[],
  ctx: z.RefinementCtx,
) {
  const skuSet = new Set<string>();

  variants.forEach((variant, index) => {
    const normalizedSku = variant.sku.trim();

    if (skuSet.has(normalizedSku)) {
      ctx.addIssue({
        code: "custom",
        message: "کد کالا نباید تکراری باشد.",
        path: ["variants", index, "sku"],
      });
    }

    skuSet.add(normalizedSku);
  });
}

// ============================================
// Product Create Schema
// ============================================

export const productSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "نام محصول حداقل ۳ کاراکتر باشد.")
      .max(100, "نام محصول حداکثر ۱۰۰ کاراکتر باشد."),

    slug: z
      .string()
      .trim()
      .min(3, "شناسه انگلیسی حداقل ۳ کاراکتر باشد.")
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "شناسه باید انگلیسی و شامل حروف کوچک، اعداد و خط تیره باشد.",
      ),

    categoryId: z.coerce
      .number()
      .int()
      .positive("انتخاب دسته‌بندی الزامی است."),

    brandId: optionalId,

    shortDescription: z.string().trim().max(250).optional(),

    description: z
      .string()
      .trim()
      .min(10, "توضیحات محصول حداقل ۱۰ کاراکتر باشد."),

    warrantyTitle: z.string().trim().optional(),

    warrantyMonths: optionalNumber,

    isFeatured: z.boolean(),

    status: z.enum(["DRAFT", "PUBLISHED"]),

    options: z.array(productOptionSchema).optional(),

    variants: z
      .array(productVariantSchema)
      .min(1, "حداقل یک تنوع برای محصول تعریف کنید."),
  })
  .superRefine((product, ctx) => {
    validateVariantSkus(product.variants, ctx);
    validateVariantDefaults(product.variants, ctx);
    validateProductRelations(product, ctx);
  });

// ============================================
// Product Edit Schema
// ============================================

export const productEditSchema = z
  .object({
    title: z.string().trim().min(3, "نام محصول حداقل ۳ کاراکتر باشد.").max(100),

    slug: z
      .string()
      .trim()
      .min(3, "شناسه انگلیسی حداقل ۳ کاراکتر باشد.")
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "شناسه باید انگلیسی و شامل حروف کوچک، اعداد و خط تیره باشد.",
      ),

    categoryId: z.coerce
      .number()
      .int()
      .positive("انتخاب دسته‌بندی الزامی است."),

    brandId: optionalId,

    description: z
      .string()
      .trim()
      .min(10, "توضیحات محصول حداقل ۱۰ کاراکتر باشد."),

    shortDescription: z.string().trim().max(250).optional(),

    warrantyTitle: z.string().trim().optional(),

    warrantyMonths: optionalNumber,

    isFeatured: z.boolean(),

    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),

    options: z.array(productOptionSchema).optional(),

    variants: z
      .array(productVariantSchema)
      .min(1, "حداقل یک تنوع برای محصول تعریف کنید."),
  })
  .superRefine((product, ctx) => {
    validateVariantSkus(product.variants, ctx);
    validateVariantDefaults(product.variants, ctx);
    validateProductRelations(product, ctx);
  });

// ============================================
// Types
// ============================================

export type ProductFormValues = z.output<typeof productSchema>;

export type ProductEditFormValues = z.output<typeof productEditSchema>;
