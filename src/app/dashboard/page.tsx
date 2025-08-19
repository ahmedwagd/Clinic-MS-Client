// app/dashboard/page.tsx

import { Access } from "@/access";

export default function DashboardPage() {
  return (
    <Access guard>
      <h1 className="text-xl font-bold">📊 Dashboard</h1>
    </Access>
  );
}

// app/admin/page.tsx
// import { Access } from "@/components/Access";

// export default function AdminPage() {
//   return (
//     <Access guard requireRole="super_admin">
//       <h1 className="text-red-600">🔑 Admin Panel</h1>
//     </Access>
//   );
// }
