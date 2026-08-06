export function VersionSeparationNotice() {
  return (
    <section className="border border-rule bg-paper-2 p-5">
      <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
        Version separation
      </h2>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div className="border-l-2 border-rule-2 pl-4">
          <h3 className="mono text-[10.5px] uppercase tracking-[0.12em] text-ink-3">
            PSII Published v1
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
            The 2023 published edition is archival and tied to the original
            publication. It is not merged into the annual Core v2 rankings.
          </p>
        </div>
        <div className="border-l-2 border-oxblood pl-4">
          <h3 className="mono text-[10.5px] uppercase tracking-[0.12em] text-oxblood">
            PSII Core v2
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
            The annual structural index uses the revised v2 methodology. It is
            resilience-oriented and not numerically identical to the chapter
            table.
          </p>
        </div>
      </div>
    </section>
  );
}
