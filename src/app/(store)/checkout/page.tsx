import { ProtectedRoute } from "@/src/features/auth/components/ProtectedRoute";
import { CheckoutPage } from "@/src/features/checkout/components/CheckoutPage";

export default function Page() {
  return (
    <ProtectedRoute>
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6">
        <CheckoutPage />
      </main>
    </ProtectedRoute>
  );
}
