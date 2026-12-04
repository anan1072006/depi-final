import Link from 'next/link';
import './globals.css';

export const metadata = { title: '404 | Tabibi Go', robots: { index: false } };

// Rendered for any URL no route matches. The root layout has no <html>/<body> (the locale layout owns them),
// so this page brings its own. No locale is known here, so it is bilingual.
export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body className="flex min-h-screen items-center justify-center bg-[#FBFBFC] px-4 text-[#051B1D] antialiased">
        <main className="max-w-md text-center">
          <p className="text-5xl font-semibold text-[#056B6B]">404</p>
          <h1 className="mt-3 text-xl font-semibold">الصفحة دي مش موجودة</h1>
          <p className="mt-1 text-sm opacity-70">الرابط ممكن يكون غلط، أو الصفحة اتشالت.</p>
          <h2 className="mt-6 text-lg font-semibold" dir="ltr">
            This page doesn&apos;t exist
          </h2>
          <p className="mt-1 text-sm opacity-70" dir="ltr">
            The link may be wrong, or the page was removed.
          </p>
          <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#056B6B] px-4 text-sm font-semibold text-white">
            Tabibi Go
          </Link>
        </main>
      </body>
    </html>
  );
}
