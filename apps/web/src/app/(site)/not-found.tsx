import { Button } from "@goplay/ui/components/button";
import Link from "next/link";

import { Container } from "@/components/site/section";

export default function NotFound() {
  return (
    <Container className="flex flex-1 flex-col items-center justify-center py-24 text-center">
      <p className="text-sm font-semibold tracking-widest text-brand-green uppercase">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-4 max-w-md text-slate-brand">
        It may have moved. Try the menu, or start from one of these.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/products">Products</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/services">Services</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/contact">Contact us</Link>
        </Button>
      </div>
    </Container>
  );
}
