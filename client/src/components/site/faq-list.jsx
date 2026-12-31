import { Plus } from 'lucide-react';
// Native details elements that share a name, so opening one closes the last.
export const FaqList = ({ faqs }) => (
  <div className="space-y-3">
    {faqs.map((f, i) => (
      <details key={f.question} name="faq" open={i === 0} className="faq group rounded-xl bg-muted transition-colors duration-300 open:bg-ink open:text-white hover:not-open:bg-secondary">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-5 rounded-xl py-4 pr-4 pl-5 text-xl leading-snug font-bold sm:py-5 sm:pr-5 sm:pl-8 sm:text-2xl [&::-webkit-details-marker]:hidden">
          {f.question}
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink transition-[rotate,background-color,color] duration-300 group-open:rotate-45 group-open:bg-accent group-open:text-white"><Plus className="size-5" strokeWidth={2.25} aria-hidden /></span>
        </summary>
        <p className="max-w-[58ch] px-5 pb-6 text-lg leading-relaxed whitespace-pre-line text-white/85 sm:px-8 sm:pb-8 sm:text-xl sm:leading-relaxed">{f.answer}</p>
      </details>
    ))}
  </div>
);
