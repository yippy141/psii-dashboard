type CaveatCalloutProps = {
  title?: string;
};

export function CaveatCallout({ title = "Interpretation caveat" }: CaveatCalloutProps) {
  return (
    <aside className="border border-slate-300 bg-slate-100 p-5">
      <h2 className="text-base font-semibold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        PSII is a structural screening tool, not event-level proof. A lower score flags structural susceptibility; it does not prove that a company, oligarchic network, or foreign commercial actor influenced a specific decision or crisis.
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        Higher scores mean more resilient and less structurally susceptible. They do not imply immunity.
      </p>
    </aside>
  );
}
