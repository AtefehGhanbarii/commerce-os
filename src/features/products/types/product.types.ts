export type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

// دسته‌بندی
export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  parentId: number | null;
  createdAt: string;
  updatedAt: string;
  parent?: {
    id: number;
    name: string;
    parentId: number | null;
  } | null;
}

// برند
export interface ProductBrand {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// مقدار ویژگی انتخاب‌شده برای یک تنوع
export interface ProductVariantOptionValue {
  id: number;
  variantId: number;
  optionValueId: number;
  optionValue: {
    id: number;
    value: string;
    option: {
      id: number;
      name: string;
    };
  };
}

// تنوع محصول
export interface ProductVariant {
  id: number;
  productId: number;
  title: string | null;
  sku: string;
  barcode: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  reservedStock: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  // در پاسخ جزئیات محصول وجود دارند.
  // در پاسخ لیست محصولات ممکن است ارسال نشوند.
  optionValues?: ProductVariantOptionValue[];
  images?: ProductImage[];
}

// تصویر محصول
export interface ProductImage {
  id: number;
  productId?: number;
  variantId?: number | null;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

// مقدار قابل انتخاب یک ویژگی
export interface ProductOptionValue {
  id: number;
  optionId: number;
  value: string;
}

// ویژگی‌های قابل انتخاب محصول؛ مثل رنگ یا ظرفیت
export interface ProductOption {
  id: number;
  productId: number;
  name: string;
  values: ProductOptionValue[];
}

// مشخصات فنی محصول
export interface ProductSpecification {
  id: number;
  productId: number;
  group: string | null;
  name: string;
  value: string;
  sortOrder: number;
}

// محصول
export interface Product {
  id: number;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;

  categoryId: number;
  brandId: number | null;

  warrantyTitle: string | null;
  warrantyMonths: number | null;

  status: ProductStatus;
  isFeatured: boolean;
  publishedAt: string | null;

  createdAt: string;
  updatedAt: string;

  category: ProductCategory;
  brand: ProductBrand | null;

  variants: ProductVariant[];
  images: ProductImage[];

  // اطلاعات تکمیلی در پاسخ جزئیات محصول
  options?: ProductOption[];
  specifications?: ProductSpecification[];
}

// پارامترهای پشتیبانی‌شده API عمومی محصولات
export interface GetProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  brandId?: number;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
}

// صفحه‌بندی
export interface ProductsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// پاسخ عمومی API
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// پاسخ لیست محصولات
export interface ProductsResponse extends ApiResponse<Product[]> {
  pagination: ProductsPagination;
}

// پاسخ جزئیات محصول
export type ProductResponse = ApiResponse<Product>;

// ورودی تنوع محصول هنگام ایجاد
export interface CreateProductVariantInput {
  title?: string;
  sku: string;
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  stock?: number;
  isDefault?: boolean;
  isActive?: boolean;
  optionValues?: {
    optionName: string;
    value: string;
  }[];
}

// ورودی ویژگی‌های محصول
export interface CreateProductOptionInput {
  name: string;
  values: string[];
}

// ورودی تصویر محصول
export interface CreateProductImageInput {
  url: string;
  altText?: string;
  variantSku?: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

// اطلاعات فایل آپلودشده
export interface UploadedProductImage {
  url: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
}

// پاسخ API آپلود تصویر
export interface UploadProductImageResponse {
  success: boolean;
  message: string;
  data: UploadedProductImage;
}

export interface DeleteProductImageResponse {
  success: boolean;
  message: string;
  data: {
    filename: string;
  };
}

// ورودی مشخصات فنی
export interface CreateProductSpecificationInput {
  group?: string;
  name: string;
  value: string;
  sortOrder?: number;
}

// ورودی ایجاد محصول
export interface CreateProductInput {
  title: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  categoryId: number;
  brandId?: number | null;
  warrantyTitle?: string;
  warrantyMonths?: number;
  status?: ProductStatus;
  isFeatured?: boolean;

  variants: CreateProductVariantInput[];
  options?: CreateProductOptionInput[];
  images?: CreateProductImageInput[];
  specifications?: CreateProductSpecificationInput[];
}

// ورودی ویرایش محصول
// طبق API فعلی، ویرایش فقط فیلدهای اصلی محصول را پشتیبانی می‌کند.

export interface UpdateProductImageInput {
  id?: number;
  url: string;
  altText?: string;
  variantSku?: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

export interface UpdateProductVariantInput {
  id?: number;
  title?: string;
  sku: string;
  barcode?: string | null;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  isDefault: boolean;
  isActive: boolean;
  optionValues?: {
    optionName: string;
    value: string;
  }[];
}

export interface UpdateProductOptionInput {
  name: string;
  values: string[];
}

export interface UpdateProductSpecificationInput {
  group?: string | null;
  name: string;
  value: string;
  sortOrder?: number;
}

export interface UpdateProductInput {
  title?: string;
  slug?: string;
  shortDescription?: string | null;
  description?: string | null;
  warrantyTitle?: string | null;
  warrantyMonths?: number | null;
  isFeatured?: boolean;
  categoryId?: number;
  brandId?: number | null;
  status?: ProductStatus;

  variants?: UpdateProductVariantInput[];
  options?: UpdateProductOptionInput[];
  images?: UpdateProductImageInput[];
  specifications?: UpdateProductSpecificationInput[];
}

// پاسخ ایجاد و ویرایش
export type CreateProductResponse = ApiResponse<Product>;

// پاسخ حذف
export type DeleteProductResponse = ApiResponse<Product>;
