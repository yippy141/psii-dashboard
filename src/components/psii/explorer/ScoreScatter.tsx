"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { formatFixed } from "@/lib/psii/format";
import { median } from "@/lib/psii/scoring";
import type { ExplorerCountry, ScatterAxis } from "@/lib/psii/model";

type Point = {
  country: ExplorerCountry;
  x: number;
  y: number;
};

type ScoreScatterProps = {
  points: Point[];
  axis: ScatterAxis;
  /** ISO3 codes drawn in the accent. Everything else recedes. */
  highlighted: string[];
  onSelect: (iso3: string) => void;
};

function useElementSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      setSize({
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return [ref, size] as const;
}

export function ScoreScatter({
  points,
  axis,
  highlighted,
  onSelect,
}: ScoreScatterProps) {
  const [containerRef, { width, height }] = useElementSize();
  const [hovered, setHovered] = useState<string | null>(null);

  const xValues = points.map((point) => point.x);
  const yValues = points.map((point) => point.y);

  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const yMin = Math.min(...yValues);
  const yMax = Math.max(...yValues);

  const xPad = (xMax - xMin) * 0.12 || 0.05;
  const yPad = (yMax - yMin) * 0.14 || 0.05;
  const xDomain = [Math.max(0, xMin - xPad), Math.min(1, xMax + xPad)];
  const yDomain = [Math.max(0, yMin - yPad), Math.min(1, yMax + yPad)];

  const xMedian = median(xValues);
  const yMedian = median(yValues);

  const margin = { top: 18, right: 26, bottom: 46, left: 54 };
  const innerWidth = Math.max(10, width - margin.left - margin.right);
  const innerHeight = Math.max(10, height - margin.top - margin.bottom);

  const scaleX = (value: number) =>
    margin.left +
    ((value - xDomain[0]) / (xDomain[1] - xDomain[0] || 1)) * innerWidth;
  const scaleY = (value: number) =>
    margin.top +
    innerHeight -
    ((value - yDomain[0]) / (yDomain[1] - yDomain[0] || 1)) * innerHeight;

  const ticksFor = (domain: number[]) =>
    Array.from(
      { length: 5 },
      (_, index) => domain[0] + ((domain[1] - domain[0]) / 4) * index,
    );

  const hoveredPoint = points.find(
    (point) => point.country.iso3 === hovered,
  );

  /* Direct labels beat a legend here, but 16 points cluster badly in the lower
     left. Place each label in the first candidate slot that does not collide
     with one already placed, working outward from the default position. */
  const placedBoxes: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
  }> = [];

  type LabelSlot = { x: number; y: number; anchor: "start" | "end" };
  const labelPlacement = new Map<string, LabelSlot>();

  const ordered = [...points].sort((a, b) => {
    const aTop = highlighted.includes(a.country.iso3) ? 0 : 1;
    const bTop = highlighted.includes(b.country.iso3) ? 0 : 1;

    return aTop - bTop || b.y - a.y;
  });

  for (const point of ordered) {
    const cx = scaleX(point.x);
    const cy = scaleY(point.y);
    const radius = highlighted.includes(point.country.iso3) ? 6.5 : 5;
    const labelWidth = point.country.iso3.length * 6.1;
    const labelHeight = 11;

    const candidates: LabelSlot[] = [];

    for (const dy of [0, -11, 11, -21, 21]) {
      candidates.push({ x: cx + radius + 4, y: cy + 3.5 + dy, anchor: "start" });
      candidates.push({ x: cx - radius - 4, y: cy + 3.5 + dy, anchor: "end" });
    }

    const chosen =
      candidates.find((candidate) => {
        const box = {
          x: candidate.anchor === "start" ? candidate.x : candidate.x - labelWidth,
          y: candidate.y - labelHeight,
          width: labelWidth,
          height: labelHeight,
        };

        if (
          box.x < margin.left ||
          box.x + box.width > margin.left + innerWidth ||
          box.y < margin.top ||
          box.y + box.height > margin.top + innerHeight
        ) {
          return false;
        }

        return !placedBoxes.some(
          (placed) =>
            box.x < placed.x + placed.width &&
            box.x + box.width > placed.x &&
            box.y < placed.y + placed.height &&
            box.y + box.height > placed.y,
        );
      }) ?? candidates[0];

    placedBoxes.push({
      x: chosen.anchor === "start" ? chosen.x : chosen.x - labelWidth,
      y: chosen.y - labelHeight,
      width: labelWidth,
      height: labelHeight,
    });
    labelPlacement.set(point.country.iso3, chosen);
  }

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {width > 0 && height > 0 && (
        <svg
          width={width}
          height={height}
          className="block"
          role="img"
          aria-label={`Scatter plot of PSII resilience score against ${axis.label.toLowerCase()} for ${points.length} countries. The ranked list and the data table carry the same values in text form.`}
        >
          {ticksFor(yDomain).map((tick) => (
            <g key={`y-${tick}`}>
              <line
                x1={margin.left}
                x2={margin.left + innerWidth}
                y1={scaleY(tick)}
                y2={scaleY(tick)}
                stroke="var(--rule)"
              />
              <text
                x={margin.left - 10}
                y={scaleY(tick) + 3.5}
                textAnchor="end"
                fontSize="10"
                className="mono"
                fill="var(--ink-3)"
              >
                {tick.toFixed(2)}
              </text>
            </g>
          ))}

          {ticksFor(xDomain).map((tick) => (
            <g key={`x-${tick}`}>
              <line
                x1={scaleX(tick)}
                x2={scaleX(tick)}
                y1={margin.top}
                y2={margin.top + innerHeight}
                stroke="var(--rule)"
              />
              <text
                x={scaleX(tick)}
                y={margin.top + innerHeight + 17}
                textAnchor="middle"
                fontSize="10"
                className="mono"
                fill="var(--ink-3)"
              >
                {tick.toFixed(2)}
              </text>
            </g>
          ))}

          {/* Set medians. Labelled, because they describe these 16 countries
              only and are not a threshold in the methodology. */}
          <line
            x1={scaleX(xMedian)}
            x2={scaleX(xMedian)}
            y1={margin.top}
            y2={margin.top + innerHeight}
            stroke="var(--rule-2)"
            strokeDasharray="2 4"
          />
          <line
            x1={margin.left}
            x2={margin.left + innerWidth}
            y1={scaleY(yMedian)}
            y2={scaleY(yMedian)}
            stroke="var(--rule-2)"
            strokeDasharray="2 4"
          />
          <text
            x={margin.left + innerWidth - 4}
            y={scaleY(yMedian) - 6}
            textAnchor="end"
            fontSize="9"
            className="eyebrow"
            fill="var(--ink-3)"
          >
            set median
          </text>

          <line
            x1={margin.left}
            x2={margin.left}
            y1={margin.top}
            y2={margin.top + innerHeight}
            stroke="var(--ink)"
            strokeWidth="1.2"
          />
          <line
            x1={margin.left}
            x2={margin.left + innerWidth}
            y1={margin.top + innerHeight}
            y2={margin.top + innerHeight}
            stroke="var(--ink)"
            strokeWidth="1.2"
          />

          {points.map((point) => {
            const isHighlighted = highlighted.includes(point.country.iso3);
            const isHovered = hovered === point.country.iso3;
            const anyHighlight = highlighted.length > 0;
            const recede = anyHighlight && !isHighlighted;
            const radius = isHighlighted ? 6.5 : 5;
            const label: LabelSlot = labelPlacement.get(point.country.iso3) ?? {
              x: scaleX(point.x) + radius + 4,
              y: scaleY(point.y) + 3.5,
              anchor: "start",
            };

            return (
              <g
                key={point.country.iso3}
                className="cursor-pointer"
                opacity={recede && !isHovered ? 0.34 : 1}
                onClick={() => onSelect(point.country.iso3)}
                onMouseEnter={() => setHovered(point.country.iso3)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* Generous invisible hit target, per interaction spec. */}
                <circle
                  cx={scaleX(point.x)}
                  cy={scaleY(point.y)}
                  r={14}
                  fill="transparent"
                />
                <circle
                  cx={scaleX(point.x)}
                  cy={scaleY(point.y)}
                  r={radius}
                  fill={isHighlighted ? "var(--mark)" : "var(--mark-mute)"}
                  stroke="var(--paper)"
                  strokeWidth="2"
                />
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor={label.anchor}
                  fontSize="9.5"
                  className="mono"
                  fontWeight={isHighlighted ? 600 : 400}
                  fill={isHighlighted ? "var(--ink)" : "var(--ink-3)"}
                  stroke="var(--paper)"
                  strokeWidth="2.5"
                  paintOrder="stroke"
                  strokeLinejoin="round"
                >
                  {point.country.iso3}
                </text>
              </g>
            );
          })}

          <text
            x={margin.left + innerWidth / 2}
            y={height - 6}
            textAnchor="middle"
            className="eyebrow"
            fill="var(--ink-2)"
            fontSize="10.5"
          >
            {axis.label} →
          </text>
          <text
            transform={`rotate(-90 14 ${margin.top + innerHeight / 2})`}
            x={14}
            y={margin.top + innerHeight / 2}
            textAnchor="middle"
            className="eyebrow"
            fill="var(--ink-2)"
            fontSize="10.5"
          >
            PSII resilience score →
          </text>
        </svg>
      )}

      {hoveredPoint && (
        <div
          className="pointer-events-none absolute z-20 border border-deep-rule bg-deep px-3 py-2 text-[11.5px] leading-relaxed text-deep-ink shadow-sm"
          style={{
            left: Math.min(
              Math.max(scaleX(hoveredPoint.x) + 14, 8),
              Math.max(width - 190, 8),
            ),
            top: Math.min(
              Math.max(scaleY(hoveredPoint.y) - 8, 8),
              Math.max(height - 78, 8),
            ),
            width: 178,
          }}
        >
          <div className="font-medium">{hoveredPoint.country.name}</div>
          <div className="mono mt-1 text-[10.5px] text-deep-ink-2">
            PSII {formatFixed(hoveredPoint.y)}
          </div>
          <div className="mono text-[10.5px] text-deep-ink-2">
            {axis.label.toLowerCase()} {formatFixed(hoveredPoint.x, 2)}
          </div>
        </div>
      )}
    </div>
  );
}
