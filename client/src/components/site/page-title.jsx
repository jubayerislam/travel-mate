// `bn` is a short Bangla word set beside the English title.
export const PageTitle = ({ title, bn, children, className }) => (
  <div className="overflow-hidden bg-ink text-white">
    <div className={`wrap flex flex-wrap-reverse items-end justify-between gap-x-10 gap-y-2 pt-10 pb-10 sm:pt-14 sm:pb-12 ${className ?? ''}`}>
      <div className="max-w-2xl"><h1 className="title">{title}</h1>{children && <p className="mt-4 text-lg text-white/85 sm:text-xl">{children}</p>}</div>
      {bn && <p lang="bn" className="bn text-6xl text-petal sm:text-8xl lg:text-9xl" aria-hidden>{bn}</p>}
    </div>
  </div>
);
