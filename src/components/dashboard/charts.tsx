"use client";

import { useId, useState } from "react";

export type Point = { date: string; value: number };

function toPath(data: Point[], width: number, height: number, max: number) {
  if (data.length === 0) return "";
  const step = data.length > 1 ? width / (data.length - 1) : 0;
  return data
    .map((p, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(2)},${(height - (p.value / max) * height).toFixed(2)}`)
    .join(" ");
}

export function Sparkline({ data, color, height = 36 }: { data: Point[]; color: string; height?: number }) {
  const id = useId();
  if (data.length < 2) return null;
  const width = 100;
  const max = Math.max(1, ...data.map((p) => p.value));
  const line = toPath(data, width, height - 2, max);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} L${width},${height} L0,${height} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const CHART_HEIGHT = 160;

export function AreaChart({ series }: { series: { label: string; color: string; data: Point[] }[] }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const length = series[0]?.data.length ?? 0;
  if (length < 2) return null;

  const width = 600;
  const max = Math.max(1, ...series.flatMap((s) => s.data.map((p) => p.value)));
  const step = width / (length - 1);
  const dates = series[0].data.map((p) => p.date);
  const label = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <div style={{ position: "relative", height: "100%", minHeight: CHART_HEIGHT }}>
      <svg
        viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        style={{ display: "block", minHeight: CHART_HEIGHT - 20 }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const index = Math.round(((e.clientX - rect.left) / rect.width) * (length - 1));
          setHover(Math.min(length - 1, Math.max(0, index)));
        }}
        role="img"
        aria-label={series.map((s) => s.label).join(" and ")}
      >
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.label} id={`${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={0}
            x2={width}
            y1={CHART_HEIGHT * f}
            y2={CHART_HEIGHT * f}
            stroke="var(--chart-grid)"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {series.map((s, i) => {
          const line = toPath(s.data, width, CHART_HEIGHT - 4, max);
          return (
            <g key={s.label}>
              <path d={`${line} L${width},${CHART_HEIGHT} L0,${CHART_HEIGHT} Z`} fill={`url(#${id}-${i})`} />
              <path d={line} fill="none" stroke={s.color} strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
        {hover !== null ? (
          <line
            x1={hover * step}
            x2={hover * step}
            y1={0}
            y2={CHART_HEIGHT}
            stroke="var(--chart-axis)"
            strokeOpacity={0.5}
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </svg>
      {hover !== null ? (
        <div
          style={{
            position: "absolute",
            top: 4,
            left: `${(hover / (length - 1)) * 100}%`,
            transform: `translateX(${hover > length / 2 ? "-105%" : "5%"})`,
            pointerEvents: "none",
            background: "var(--chart-tooltip-bg)",
            border: "1px solid var(--chart-tooltip-border)",
            color: "var(--chart-tooltip-text)",
            borderRadius: 8,
            padding: "6px 8px",
            fontSize: 11,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 20px -12px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ fontWeight: 650, marginBottom: 2 }}>{label(dates[hover])}</div>
          {series.map((s) => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 999, background: s.color }} />
              {s.label}: {s.data[hover].value.toLocaleString()}
            </div>
          ))}
        </div>
      ) : null}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          color: "var(--chart-axis)",
          marginTop: 4,
        }}
      >
        <span>{label(dates[0])}</span>
        <span>{label(dates[Math.floor(length / 2)])}</span>
        <span>{label(dates[length - 1])}</span>
      </div>
    </div>
  );
}
