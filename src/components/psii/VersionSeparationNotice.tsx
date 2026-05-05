export function VersionSeparationNotice() {
  return (
    <section className="border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-950">
        Version separation
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="border-l-4 border-slate-400 pl-4">
          <h3 className="text-sm font-semibold uppercase text-slate-600">
            PSII Published v1
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            The 2023 published edition is archival and tied to the original publication. It should not be merged into the annual Core v2 rankings.
          </p>
        </div>
        <div className="border-l-4 border-teal-600 pl-4">
          <h3 className="text-sm font-semibold uppercase text-teal-700">
            PSII Core v2
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            The annual structural index uses the revised v2 methodology. It is resilience-oriented and not numerically identical to the chapter table.
          </p>
        </div>
      </div>
    </section>
  );
}
