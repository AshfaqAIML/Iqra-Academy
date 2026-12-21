import { notFound } from "next/navigation";

/**
 * Catch-all inside [locale]: any path that is not a known route (e.g.
 * /ur/fr/xyz after middleware normalises unknown locales) renders the
 * translated 404 page within the locale layout.
 */
export default function CatchAllPage() {
  notFound();
}
