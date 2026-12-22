import Link from "next/link";

/** Fallback 404 outside the public site (e.g. unknown /admin paths). */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-bold text-ink">Page not found</h1>
      <Link href="/" className="text-brand-blue underline">
        Go to the home page
      </Link>
    </main>
  );
}
