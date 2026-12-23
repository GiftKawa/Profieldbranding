import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap py-16">
      <h1 className="display text-4xl">Page not found</h1>
      <p className="mt-3 text-muted">That page is not on the Profield website.</p>
      <Link href="/" className="btn btn-primary mt-6">Back home</Link>
    </main>
  );
}
