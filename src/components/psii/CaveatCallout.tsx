type CaveatCalloutProps = {
  title?: string;
};

export function CaveatCallout({
  title = "Interpretation caveat",
}: CaveatCalloutProps) {
  return (
    <aside className="border border-rule bg-paper-2 p-5">
      <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
        {title}
      </h2>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
        PSII is a structural screening tool, not event-level proof. A lower score
        flags structural susceptibility. It does not prove that a company,
        oligarchic network, or foreign commercial actor influenced a specific
        decision or crisis.
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
        Higher scores mean more resilient and less structurally susceptible. They
        do not imply immunity.
      </p>
    </aside>
  );
}
