import { SCORE_DIRECTION } from "@/lib/psii/methodology";

export function ScoreDirectionNote() {
  return (
    <div className="border-l-2 border-tide bg-tide/8 px-4 py-3 text-[12.5px] leading-relaxed text-ink-2">
      <strong className="font-semibold text-tide">Score direction.</strong>{" "}
      {SCORE_DIRECTION} Scores are displayed to 3 decimals, which is the
      precision the release publishes and not a claim of accuracy to that digit.
    </div>
  );
}
