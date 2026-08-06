import { StatusTag } from "./StatusTag";

type CompletenessBadgeProps = {
  status: string;
};

export function CompletenessBadge({ status }: CompletenessBadgeProps) {
  return (
    <StatusTag status={status === "complete" ? "confirmed" : "projected"}>
      {status}
    </StatusTag>
  );
}
