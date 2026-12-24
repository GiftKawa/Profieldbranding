import { AdminEmployees } from "@/components/admin-employees";
import { PageFrame } from "@/components/page-frame";
import { requireAdminPage } from "@/lib/admin-auth";
import { sql } from "@/lib/db";

async function EmployeesAdmin() {
  const session = await requireAdminPage();
  const employees = await sql<{ id: number; email: string; display_name: string; role: "admin" | "employee"; password_set: boolean }>(
    `select id, email, display_name, role, password_set from staff_accounts order by role, display_name, email`,
  );
  return (
    <main>
      <h1 className="display text-3xl">Staff</h1>
      <p className="mt-2 text-muted">Add staff and send them an email invite. They set a password from that link, and can use Forgot password on the staff sign-in page later.</p>
      <div className="mt-6">
        <AdminEmployees employees={employees} currentEmail={session.email} />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <EmployeesAdmin />
    </PageFrame>
  );
}
