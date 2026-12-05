Commerce OS - Admin order details implementation

Copy/merge the included src/ directory into the frontend repository root.
The included files replace these existing files:
- src/features/orders/types/order.types.ts
- src/features/orders/services/order-api.ts
- src/features/orders/hooks/useOrders.ts

The package adds these new files:
- src/features/orders/components/admin/AdminOrderDetailsPage.tsx
- src/app/admin/orders/[id]/page.tsx

Then apply the two small changes described in ADMIN-ORDERS-PAGE-CHANGE.txt
so the order number in the admin order list links to the detail page.

The implementation expects the backend endpoint:
GET /api/orders/admin/:id
and the existing update endpoint:
PATCH /api/orders/admin/:id/status

The detail page uses the existing useUpdateOrderStatus mutation and the
project's existing apiRequest wrapper (credentials: include).
