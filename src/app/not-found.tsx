import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-[1440px] flex-col items-center justify-center border-x border-hairline px-6 py-20 text-center">
      <div className="hairline-crosshair max-w-lg border border-hairline bg-surface px-8 py-14">
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ember-text">
          Error 404 · Route Not Found
        </div>
        <h1 className="mt-3 font-display text-6xl text-ink sm:text-7xl">
          Bay Empty.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-silver">
          The page or vehicle dossier you requested is unavailable or has moved.
          Return to the main showroom or inspect our active fleet.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-hairline bg-inset px-5 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-border-strong"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back Home</span>
          </Link>
          <Link
            href="/fleet"
            className="inline-flex items-center gap-2 bg-ember px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
          >
            <span>Explore Fleet</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
