import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container grid min-h-[70vh] place-items-center py-10">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">404</p>
        <h1 className="mt-2 text-4xl font-black">Page not found</h1>
        <p className="mt-2 text-muted-foreground">The page may have moved or no longer exists.</p>
        <Link href="/">
          <Button className="mt-5">Back to Home</Button>
        </Link>
      </div>
    </section>
  );
}
