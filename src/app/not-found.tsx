import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="public-panel max-w-xl rounded-[2rem] p-8 text-center">
        <p className="eyebrow">Not found</p>
        <h1 className="mt-4 font-serif text-5xl text-white">
          The requested restaurant page could not be found.
        </h1>
        <p className="mt-4 text-sm leading-7 text-white/64">
          Check the tenant setup, route path, or connect the default restaurant
          seed so the public site has a live record to render.
        </p>
        <div className="mt-6">
          <Link href="/">
            <Button>Return home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
