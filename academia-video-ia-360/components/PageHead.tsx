export function PageHead({ kicker, title, children }: { kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      {kicker && <p className="chip chip-cyan mb-2">{kicker}</p>}
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-ink2">{children}</p>}
    </div>
  );
}
