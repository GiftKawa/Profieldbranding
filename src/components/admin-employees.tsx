"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Employee = {
  id: number;
  email: string;
  display_name: string;
  role: "admin" | "employee";
  password_set: boolean;
};

export function AdminEmployees({ employees, currentEmail }: { employees: Employee[]; currentEmail: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "employee">("employee");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [resendingId, setResendingId] = useState<number | null>(null);

  async function addEmployee(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setNotice("");
    const response = await fetch("/api/admin/employees", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ displayName, email, role }),
    });
    const body = (await response.json()) as { error?: string; warning?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "Could not add that staff account.");
      return;
    }
    setDisplayName("");
    setEmail("");
    setRole("employee");
    setNotice(body.warning ?? "Staff account added. An invite email was sent so they can set a password.");
    router.refresh();
  }

  async function resendInvite(id: number) {
    setResendingId(id);
    setError("");
    setNotice("");
    const response = await fetch("/api/admin/employees/invite", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const body = (await response.json()) as { error?: string };
    setResendingId(null);
    if (!response.ok) {
      setError(body.error ?? "Could not resend that invite.");
      return;
    }
    setNotice("Invite email sent.");
  }

  async function removeEmployee(id: number) {
    setError("");
    setNotice("");
    const response = await fetch("/api/admin/employees", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(body.error ?? "Could not remove that staff account.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <div className="grid gap-3">
        {employees.map((employee) => (
          <article key={employee.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-bold">{employee.display_name}</p>
              <p className="text-sm text-muted">{employee.email}</p>
              <p className="text-sm font-bold">{employee.role === "admin" ? "Admin" : "Employee"}</p>
              {employee.password_set ? null : <p className="text-sm text-muted">Invite sent. Waiting for them to set a password.</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              {employee.password_set ? null : (
                <button
                  type="button"
                  className="btn btn-line min-h-10 text-sm"
                  disabled={resendingId === employee.id}
                  onClick={() => void resendInvite(employee.id)}
                >
                  {resendingId === employee.id ? "Sending…" : "Resend invite"}
                </button>
              )}
              {employee.email === currentEmail ? (
                <p className="self-center text-sm text-muted">Signed in</p>
              ) : (
                <button type="button" className="btn btn-line min-h-10 text-sm" onClick={() => void removeEmployee(employee.id)}>
                  Remove
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <form className="card grid h-fit gap-3 p-4" onSubmit={(event) => void addEmployee(event)}>
        <h2 className="font-bold">Add staff</h2>
        <label className="field">Name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required /></label>
        <label className="field">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label className="field">
          Role
          <select value={role} onChange={(event) => setRole(event.target.value === "admin" ? "admin" : "employee")}>
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <p className="text-sm text-muted">They receive an email invite and set their own password from that link. Employees can accept quotations and reply to enquiries. Admins can also manage the website and staff accounts.</p>
        {error ? <p className="text-sm font-bold text-red" role="alert">{error}</p> : null}
        {notice ? <p className="text-sm font-bold" role="status">{notice}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Add staff and send invite"}</button>
      </form>
    </div>
  );
}
