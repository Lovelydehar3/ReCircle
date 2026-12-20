export default function SectionHeading({ as: Heading = 'h2', title, subtitle, id, className = '' }) {
  return (
    <div className={`flex gap-2.5 ${className}`}>
      <span aria-hidden="true" className="w-0.5 shrink-0 self-stretch rounded-full bg-accent-500" />
      <div className="min-w-0">
        <Heading
          id={id}
          className="text-lg font-extrabold uppercase leading-none tracking-tight text-ink md:text-xl"
        >
          {title}
        </Heading>
        {subtitle ? (
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-dim">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}
