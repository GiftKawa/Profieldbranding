"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Employee = {
  id: number;
  email: string;
  display_name: string;
  role: "admin" | "employee";
};

export function AdminEmployees({ employees, currentEmail }: { employees: Employee[]; currentEmail: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "employee">("employee");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function addEmployee(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/employees", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ displayName, email, password, role }),
    });
    const body = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "Could not add that staff account.");
      return;
    }
    setDisplayName("");
    setEmail("");
    setPassword("");
    setRole("employee");
    router.refresh();
  }

  async function removeEmployee(id: number) {
    setError("");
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
            </div>
            {employee.email === currentEmail ? (
              <p className="text-sm text-muted">Signed in</p>
            ) : (
              <button type="button" className="btn btn-line min-h-10 text-sm" onClick={() => void removeEmployee(employee.id)}>
                Remove
              </button>
            )}
          </article>
        ))}
      </div>
      <form className="card grid h-fit gap-3 p-4" onSubmit={(event) => void addEmployee(event)}>
        <h2 className="font-bold">Add staff</h2>
        <label className="field">Name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required /></label>
        <label className="field">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label className="field">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required /></label>
        <label className="field">
          Role
          <select value={role} onChange={(event) => setRole(event.target.value === "admin" ? "admin" : "employee")}>
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <p className="text-sm text-muted">Employees can accept quotations and reply to enquiries. Admins can also manage the website and staff accounts.</p>
        {error ? <p className="text-sm font-bold text-red">{error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Add staff"}</button>
      </form>
    </div>
  );
}
