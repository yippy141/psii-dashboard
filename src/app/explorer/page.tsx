import { Suspense } from "react";
import { ExplorerClient } from "@/components/psii/explorer/ExplorerClient";
import { buildExplorerModel } from "@/lib/psii/model";

export const metadata = {
  title: "Model explorer · Private Sector Influence Index",
  description:
    "Inspect PSII Core v2 dimension scores, weightings, and published sensitivity ranges for the 2024 draft release.",
};

export default function ExplorerPage() {
  const model = buildExplorerModel();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[75rem] px-4 py-16 sm:px-6">
          <p className="mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
            Loading the model explorer
          </p>
        </div>
      }
    >
      <ExplorerClient model={model} />
    </Suspense>
  );
}
