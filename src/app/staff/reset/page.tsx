import { StaffPasswordForm } from "@/components/staff-password-form";
import { readStaffToken } from "@/lib/staff-tokens";

async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  const record = await readStaffToken(token, "reset");
  if (!record) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="display text-3xl">Password reset</h1>
        <p className="mt-3 leading-7 text-muted">That reset link is invalid or has expired. Open <a className="font-bold text-red" href="/admin">staff sign in</a> and use Forgot password to get a new link.</p>
      </main>
    );
  }
  return <StaffPasswordForm token={token} purpose="reset" name={record.display_name} />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <ResetPage searchParams={searchParams} />;
}
