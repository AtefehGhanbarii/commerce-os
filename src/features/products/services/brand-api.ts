import { apiRequest } from "@/src/lib/api/client";

import type { ProductBrand } from "../types/product.types";

export interface BrandsResponse {
  success: boolean;
  data: ProductBrand[];
}

export function getBrands(): Promise<BrandsResponse> {
  return apiRequest<BrandsResponse>("/brands");
}
