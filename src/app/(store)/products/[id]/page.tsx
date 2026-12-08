import { notFound } from "next/navigation";

import { getProductById } from "@/src/features/products/services/product-api";
import { ProductDetailsClient } from "@/src/features/products/components/ProductDetailsClient";

interface ProductDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    notFound();
  }

  let product;

  try {
    const response = await getProductById(productId);
    product = response.data;
  } catch (error) {
    console.error("Product details loading error:", error);
    notFound();
  }

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background px-3 py-6 sm:px-5 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <ProductDetailsClient product={product} />
      </div>
    </main>
  );
}
