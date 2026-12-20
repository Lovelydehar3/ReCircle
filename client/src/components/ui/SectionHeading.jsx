export default function SectionHeading({ as: Heading = 'h2', title, subtitle, id, className = '' }) {
  return (
    <div className={`flex gap-3 ${className}`}>
      <span aria-hidden="true" className="w-1 shrink-0 self-stretch rounded-full bg-accent-500" />
      <div className="min-w-0">
        <Heading
          id={id}
          className="text-2xl font-extrabold uppercase leading-none tracking-tight text-ink md:text-3xl"
        >
          {title}
        </Heading>
        {subtitle ? (
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}
