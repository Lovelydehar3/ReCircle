import SectionHeading from './ui/SectionHeading';

export default function PlaceholderPage({ title, subtitle, description }) {
  return (
    <section className="mx-auto max-w-2xl py-8 md:py-16">
      <SectionHeading as="h1" title={title} subtitle={subtitle} />
      <p className="mt-6 max-w-prose text-base leading-relaxed text-ink-dim">{description}</p>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-300">
        Shell ready — feature coming next
      </p>
    </section>
  );
}
