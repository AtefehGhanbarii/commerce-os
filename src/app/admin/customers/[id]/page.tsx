"use client";

import { useParams } from "next/navigation";

import { CustomerDetailsPage } from "@/src/features/customers/components/admin/CustomerDetailsPage";

export default function AdminCustomerDetailsRoute() {
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);

  if (!Number.isInteger(customerId) || customerId <= 0) {
    return (
      <div className="rounded-2xl border border-border bg-background p-8 text-center">
        شناسه مشتری معتبر نیست.
      </div>
    );
  }

  return <CustomerDetailsPage customerId={customerId} />;
}
