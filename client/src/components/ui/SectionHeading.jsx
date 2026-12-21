export default function SectionHeading({ as: Heading = 'h2', title, subtitle, id, className = '' }) {
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <span
        aria-hidden="true"
        className="h-6 w-1.5 shrink-0 rounded-full bg-accent-600 shadow-[0_0_15px_rgb(var(--accent-600-rgb)/0.6)] md:h-8"
      />
      <div className="min-w-0">
        <Heading
          id={id}
          className="text-xl font-black uppercase leading-none tracking-tight text-white md:text-3xl"
        >
          {title}
        </Heading>
        {subtitle ? (
          <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 md:text-xs">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
