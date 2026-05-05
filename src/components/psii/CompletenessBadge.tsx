type CompletenessBadgeProps = {
  status: string;
};

export function CompletenessBadge({ status }: CompletenessBadgeProps) {
  const isComplete = status === "complete";

  return (
    <span
      className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold uppercase ${
        isComplete
          ? "bg-emerald-100 text-emerald-800"
          : "bg-amber-100 text-amber-900"
      }`}
    >
      {status}
    </span>
  );
}
