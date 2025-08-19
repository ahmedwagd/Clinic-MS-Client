// lib/access-rules.ts
export const accessRules: Record<
  string,
  { role?: string; permission?: string }
> = {
  "/admin": { role: "super_admin" },
  "/users": { permission: "view_users" },
  "/users/create": { permission: "create_users" },
  "/reports": { permission: "view_reports" },
  "/reports/create": { permission: "create_reports" },
  "/reports/:id": { permission: "view_reports" },
  "/reports/:id/edit": { permission: "edit_reports" },
  "/reports/:id/delete": { permission: "delete_reports" },
  "/patients": { permission: "view_patients" },
  "/patients/create": { permission: "create_patients" },
  "/patients/:id": { permission: "view_patients" },
};
