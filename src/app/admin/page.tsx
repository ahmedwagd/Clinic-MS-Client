// app/admin/page.tsx
import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function AdminPage() {
  return (
    <ProtectedRoute requireRole="super_admin">
      <h1 className="text-xl font-bold text-red-600">Admin Panel</h1>
    </ProtectedRoute>
  );
}
