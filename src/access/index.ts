export { Access } from "./Access";
export { useAccess } from "./useAccess";

// 🔹 How You Import Now
// ✅ Page Protection
// import { Access } from "@/access";

// export default function AdminPage() {
//   return (
//     <Access guard requireRole="super_admin">
//       <h1>Admin Panel</h1>
//     </Access>
//   );
// }

// ✅ Conditional Rendering
// import { Access } from "@/access";

// <Access requirePermission="edit_users">
//   <button>Edit User</button>
// </Access>

// ✅ Inline Logic
// import { useAccess } from "@/access";

// const { can, hasRole } = useAccess();
// if (can("view_reports")) console.log("Show reports!");
