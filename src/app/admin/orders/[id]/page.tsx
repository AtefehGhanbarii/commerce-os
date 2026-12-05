import { notFound } from "next/navigation";

import { AdminOrderDetailsPage } from "@/src/features/orders/components/admin/AdminOrderDetailsPage";

interface AdminOrderDetailsRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminOrderDetailsRoute({
  params,
}: AdminOrderDetailsRouteProps) {
  const { id } = await params;
  const orderId = Number(id);

  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    notFound();
  }

  return <AdminOrderDetailsPage orderId={orderId} />;
}
