/* Shared status vocabulary from CONSTITUTION section 4/5.
   Mono type, calm colour, never a traffic light. `draft` and `mock` both get a
   dashed border so provisional data can never be mistaken for a final number. */

type Status = "confirmed" | "reported" | "projected" | "draft" | "mock";

const STATUS_STYLE: Record<Status, string> = {
  confirmed: "border-conf-high/40 text-conf-high bg-conf-high/8",
  reported: "border-rule-2 text-ink-2 bg-paper-2",
  projected: "border-conf-medium/45 text-conf-medium bg-conf-medium/8",
  draft: "border-conf-medium border-dashed text-conf-medium bg-conf-medium/8",
  mock: "border-ink-3 border-dashed text-ink-3 bg-paper-2",
};

type StatusTagProps = {
  status: Status;
  children?: React.ReactNode;
  title?: string;
};

export function StatusTag({ status, children, title }: StatusTagProps) {
  return (
    <span
      title={title}
      className={`mono inline-flex items-center gap-1.5 border px-2 py-[3px] text-[10px] font-medium uppercase tracking-[0.12em] ${STATUS_STYLE[status]}`}
    >
      {children ?? status}
    </span>
  );
}
