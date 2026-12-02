
/**
 * En-tête commun des pages intérieures
 */
export default function PageHeader ({ title, children, aside }) {
  return (
    <section className="pb-10 pt-32 sm:pt-36">
      <div className="container flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
          {children && <div className="mt-4 text-base text-muted sm:text-lg">{children}</div>}
        </div>
        {aside && <div>{aside}</div>}
      </div>
    </section>
  );
}
