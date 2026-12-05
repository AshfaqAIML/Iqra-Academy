import Link from "next/link";

export default function NotFound() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto grid max-w-3xl flex-1 place-items-center px-4 py-24 text-center">
      <div>
        <p className="font-arabic text-6xl text-accent">۴۰۴</p>
        <h1 className="mt-4 text-3xl font-bold text-primary">صفحہ موجود نہیں</h1>
        <p className="mt-3 text-base leading-8 text-ink-muted">
          آپ جس صفحے کی تلاش میں ہیں وہ یا تو موجود نہیں یا بھٹک گئے ہیں — درج ذیل راستوں سے
          واپس آ سکتے ہیں۔
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-md bg-primary px-5 py-2.5 text-base text-on-primary hover:bg-primary-soft">
            ہوم صفحہ
          </Link>
          <Link href="/curricula" className="rounded-md border border-line px-5 py-2.5 text-base hover:bg-surface-alt">
            نصاب دیکھیں
          </Link>
          <Link href="/search" className="rounded-md border border-line px-5 py-2.5 text-base hover:bg-surface-alt">
            تلاش کیجیے
          </Link>
        </div>
      </div>
    </div>
  );
}
