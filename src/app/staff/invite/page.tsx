import { StaffPasswordForm } from "@/components/staff-password-form";
import { readStaffToken } from "@/lib/staff-tokens";

async function InvitePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  const record = await readStaffToken(token, "invite");
  if (!record || record.password_set) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="display text-3xl">Invite link</h1>
        <p className="mt-3 leading-7 text-muted">That invite link is invalid or has expired. Ask an admin to send a new invite, or <a className="font-bold text-red" href="/admin">sign in</a> if you already set a password.</p>
      </main>
    );
  }
  return <StaffPasswordForm token={token} purpose="invite" name={record.display_name} />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <InvitePage searchParams={searchParams} />;
}
