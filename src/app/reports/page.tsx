// app/reports/page.tsx

import { Access } from "@/access";

export default function ReportsPage() {
  return (
    <Access guard requirePermission="view_reports">
      <h1 className="text-xl font-bold">📑 Reports</h1>
    </Access>
  );
}
