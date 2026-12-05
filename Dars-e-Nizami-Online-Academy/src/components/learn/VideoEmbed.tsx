/**
 * Optional YouTube resource — privacy-conscious embed (youtube-nocookie).
 * Videos never replace written lessons; with no video attached the component
 * shows an honest empty state instead of a placeholder.
 */
export function VideoEmbed({ videoId, title }: { videoId?: string; title?: string }) {
  if (!videoId) {
    return (
      <div dir="rtl" lang="ur" className="rounded-lg border border-dashed border-line bg-surface-alt/40 px-5 py-8 text-center">
        <p className="text-base font-bold text-ink-muted">اس سبق کے ساتھ کوئی ویڈیو منسلک نہیں</p>
        <p className="mt-1 text-sm text-ink-muted">
          تحریری سبق بنیادی تعلیمی ذریعہ ہے — متعلقہ ویڈیو وسائل منتظمین شامل کریں گے۔
        </p>
      </div>
    );
  }
  return (
    <figure className="overflow-hidden rounded-lg border border-line bg-surface-raised shadow-card">
      <div className="aspect-video w-full">
        <iframe
          className="size-full"
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={title ?? "تعلیمی ویڈیو"}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
      {title && (
        <figcaption className="px-4 py-2 text-sm text-ink-muted">{title}</figcaption>
      )}
    </figure>
  );
}
