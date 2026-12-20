import SectionHeading from './ui/SectionHeading';

export default function PlaceholderPage({ title, subtitle, description }) {
  return (
    <section className="mx-auto max-w-2xl py-8 md:py-16">
      <SectionHeading as="h1" title={title} subtitle={subtitle} />
      <div className="cinematic-card mt-6 rounded-[32px] border-white/[0.06] bg-[#111115]/90 bg-[radial-gradient(520px_200px_at_0%_0%,rgba(124,58,237,0.14),transparent_70%)] p-5 sm:p-8">
        <p className="max-w-prose text-sm leading-relaxed text-white/70 sm:text-base">{description}</p>
        <p className="tag mt-5">Shell ready — feature coming next</p>
      </div>
    </section>
  );
}
