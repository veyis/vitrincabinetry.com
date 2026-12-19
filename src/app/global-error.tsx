"use client";

import { useEffect } from "react";
import Link from "next/link";
import { site } from "@/lib/site";

// Deliberately omits `./globals.css` so Next.js does not compile and ship a
// duplicate stylesheet on every page load. System color keywords keep the
// last-resort error boundary readable in both light and dark mode.
const GLOBAL_ERROR_STYLES = `
  :root { color-scheme: light dark; }
  body {
    margin: 0;
    min-height: 100vh;
    background: Canvas;
    color: CanvasText;
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .ge-main { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 4rem 1.5rem; box-sizing: border-box; }
  .ge-card { max-width: 34rem; text-align: center; }
  .ge-eyebrow { display: block; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: GrayText; margin-bottom: 0.75rem; }
  .ge-title { font-size: 2rem; line-height: 1.2; font-weight: 600; margin: 0; }
  .ge-sub { color: GrayText; margin: 1rem auto 2.5rem; line-height: 1.6; }
  .ge-link { color: CanvasText; text-decoration: underline; text-underline-offset: 4px; }
  .ge-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
  .ge-btn-primary, .ge-btn-secondary {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-size: 0.9375rem; font-weight: 600;
    cursor: pointer; text-decoration: none;
  }
  .ge-btn-primary { background: CanvasText; color: Canvas; border: 1px solid CanvasText; }
  .ge-btn-secondary { background: transparent; color: CanvasText; border: 1px solid color-mix(in srgb, CanvasText 25%, transparent); }
`;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <style>{GLOBAL_ERROR_STYLES}</style>
      </head>
      <body>
        <main className="ge-main">
          <div className="ge-card">
            <span className="ge-eyebrow">{site.name}</span>
            <h1 className="ge-title">We ran into an unexpected error.</h1>
            <p className="ge-sub">
              Try reloading the page, or reach our Easton shop directly at{" "}
              <a href={`tel:${site.phone}`} className="ge-link">
                {site.phoneDisplay}
              </a>
              .
            </p>
            <div className="ge-actions">
              <button type="button" onClick={reset} className="ge-btn-primary">
                Reload page
              </button>
              <Link href="/" className="ge-btn-secondary">
                Return home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
