import { apiRequest } from "@/src/lib/api/client";

import type {
  Product,
  ProductsResponse,
  GetProductsParams,
  CreateProductInput,
  UpdateProductInput,
  CreateProductResponse,
  DeleteProductResponse,
  UploadProductImageResponse,
  DeleteProductImageResponse,
} from "../types/product.types";

// دریافت لیست محصولات با جست‌وجو، فیلتر و صفحه‌بندی
export function getProducts(
  params: GetProductsParams = {},
): Promise<ProductsResponse> {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      queryParams.append(key, String(value));
    }
  });

  const queryString = queryParams.toString();

  const endpoint = queryString ? `/products?${queryString}` : "/products";

  return apiRequest<ProductsResponse>(endpoint);
}

// دریافت یک محصول با شناسه
export function getProductById(id: number): Promise<{ data: Product }> {
  return apiRequest<{ data: Product }>(`/products/${id}`);
}

// آپلود تصویر محصول
export function uploadProductImage(
  file: File,
): Promise<UploadProductImageResponse> {
  const formData = new FormData();

  formData.append("image", file);

  return apiRequest<UploadProductImageResponse>("/products/upload-image", {
    method: "POST",
    body: formData,
  });
}

// حذف تصویر آپلودشده
export function deleteProductImage(
  filename: string,
): Promise<DeleteProductImageResponse> {
  return apiRequest<DeleteProductImageResponse>(
    `/products/upload-image/${encodeURIComponent(filename)}`,
    {
      method: "DELETE",
    },
  );
}

// ثبت محصول جدید
export function createProduct(
  productData: CreateProductInput,
): Promise<CreateProductResponse> {
  return apiRequest<CreateProductResponse>("/products", {
    method: "POST",
    body: productData,
  });
}

// ویرایش محصول
export function updateProduct(
  id: number,
  productData: UpdateProductInput,
): Promise<CreateProductResponse> {
  return apiRequest<CreateProductResponse>(`/products/${id}`, {
    method: "PUT",
    body: productData,
  });
}

// حذف محصول
export function deleteProduct(id: number): Promise<DeleteProductResponse> {
  return apiRequest<DeleteProductResponse>(`/products/${id}`, {
    method: "DELETE",
  });
}
