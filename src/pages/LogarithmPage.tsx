import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Mafs, Coordinates, Plot, Line, Text, Theme } from "mafs";
import type { vec } from "mafs";
import { loadFromStorage, saveToStorage } from "../utils/math";
import { useAppStore } from "../store/useAppStore";
import { useContainerSize } from "../hooks/useContainerSize";

/* ================================================================
   CONSTANTS
   ================================================================ */

const DEFAULT_BASE = 2;
const BASE_MIN = 0.1;
const BASE_MAX = 10;

/* ================================================================
   LOGARITHM PAGE
   ================================================================ */

export default function LogarithmPage() {
  const zenMode = useAppStore((s) => s.zenMode);
  const { containerRef, height: containerHeight } = useContainerSize();

  /* ── State ── */
  const [base, setBase] = useState<number>(
    () => loadFromStorage("log_base", DEFAULT_BASE),
  );

  /* ── Refs for throttling ── */
  const rafRef = useRef<number | null>(null);
  const pendingBase = useRef(base);

  /* ── Persist to localStorage ── */
  useEffect(() => {
    saveToStorage("log_base", base);
  }, [base]);

  /* ── Slider handler (throttled via rAF) ── */
  const handleBaseChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      let v = parseFloat(e.target.value);
      // Skip values very close to 1 (log_1 is undefined)
      if (Math.abs(v - 1) < 0.05) {
        v = v > 1 ? 1.05 : 0.95;
      }
      pendingBase.current = v;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          setBase(Math.round(pendingBase.current * 100) / 100);
          rafRef.current = null;
        });
      }
    },
    [],
  );

  /* ── Plot functions ── */
  const expFn = useCallback(
    (x: number) => {
      const result = Math.pow(base, x);
      // Clamp to avoid extreme values that break rendering
      if (!isFinite(result) || Math.abs(result) > 1000) return NaN;
      return result;
    },
    [base],
  );

  const logFn = useCallback(
    (x: number) => {
      if (x <= 0 || base <= 0 || base === 1) return NaN;
      const result = Math.log(x) / Math.log(base);
      if (!isFinite(result) || Math.abs(result) > 1000) return NaN;
      return result;
    },
    [base],
  );

  /* ── Symmetry line for annotation ── */
  const symmetryPoint1: vec.Vector2 = [-6, -6];
  const symmetryPoint2: vec.Vector2 = [6, 6];

  /* ── Description text ── */
  const description = useMemo(() => {
    if (base > 1) {
      return `При a = ${base.toFixed(2)} > 1: экспонента aˣ быстро растёт, логарифм log_a(x) растёт медленно. Обе функции зеркальны относительно y = x.`;
    } else if (base > 0 && base < 1) {
      return `При a = ${base.toFixed(2)} < 1: экспонента aˣ убывает, логарифм log_a(x) тоже убывает. Зеркальная симметрия сохраняется.`;
    }
    return "Основание a = 1 не определено для логарифма.";
  }, [base]);

  /* ── Preset bases ── */
  const presets = [
    { label: "½", value: 0.5 },
    { label: "2", value: 2 },
    { label: "e", value: Math.E },
    { label: "5", value: 5 },
    { label: "10", value: 10 },
  ];

  const baseLabel = Math.abs(base - Math.E) < 0.02 ? "e ≈ 2.72" : base.toFixed(2);

  return (
    <div className={`flex h-full ${zenMode ? "" : "gap-0"} animate-fadein`}>
      {/* ════════════════════════════════════════════
          GRAPH PANEL
         ════════════════════════════════════════════ */}
      <div
        ref={containerRef}
        className={`${zenMode ? "flex-1" : "w-[70%]"} h-full relative`}
      >
        {containerHeight > 0 && (
          <Mafs
            viewBox={{ x: [-6, 6], y: [-4, 4] }}
            preserveAspectRatio={false}
            height={containerHeight}
            width="auto"
          >
            <Coordinates.Cartesian
              xAxis={{ lines: 1, labels: (n) => (n % 2 === 0 ? String(n) : "") }}
              yAxis={{ lines: 1, labels: (n) => (n % 2 === 0 ? String(n) : "") }}
            />

            {/* y = x (symmetry line) */}
            <Line.Segment
              point1={symmetryPoint1}
              point2={symmetryPoint2}
              color={Theme.yellow}
              weight={1.5}
              opacity={0.4}
              style="dashed"
            />

            {/* Exponential: y = a^x */}
            <Plot.OfX y={expFn} color={Theme.blue} weight={3} opacity={0.9} />

            {/* Logarithm: y = log_a(x) */}
            <Plot.OfX y={logFn} color={Theme.violet} weight={3} opacity={0.9} />

            {/* Labels on the graph */}
            <Text x={3} y={3.5} size={14} color={Theme.blue}>
              y = aˣ
            </Text>
            <Text x={5} y={1} size={14} color={Theme.violet}>
              y = log_a(x)
            </Text>
            <Text x={3.5} y={3.8} size={12} color={Theme.yellow}>
              y = x
            </Text>
          </Mafs>
        )}

        {/* ── Floating info panel ── */}
        <div className="absolute top-4 left-4 panel-glass rounded-xl px-4 py-3 pointer-events-none">
          <p className="text-xs text-text-muted font-medium mb-1">
            Основание
          </p>
          <p className="font-mono text-2xl text-accent-violet font-bold">
            a = {baseLabel}
          </p>
        </div>

        {/* ── Legend ── */}
        <div className="absolute bottom-4 left-4 panel-glass rounded-xl px-4 py-3 pointer-events-none flex gap-5">
          <LegendItem color="bg-blue-400" label={`y = ${base.toFixed(1)}ˣ`} />
          <LegendItem color="bg-violet-400" label={`y = log₍${base.toFixed(1)}₎(x)`} />
          <LegendItem color="bg-yellow-400" label="y = x" dashed />
        </div>
      </div>

      {/* ════════════════════════════════════════════
          CONTROL PANEL (hidden in zen mode)
         ════════════════════════════════════════════ */}
      {!zenMode && (
        <div className="w-[30%] h-full border-l border-white/5 bg-surface-800/50 backdrop-blur-md overflow-y-auto flex flex-col">
          <div className="p-6 flex flex-col gap-6 flex-1">
            {/* ── Title ── */}
            <div>
              <h1 className="text-2xl font-bold text-text-primary tracking-tight">
                Логарифмы
              </h1>
              <p className="text-sm text-text-muted mt-1">
                Экспоненциальная и логарифмическая функции — зеркальная симметрия
              </p>
            </div>

            {/* ── Base Slider ── */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-text-secondary">
                  Основание a
                </label>
                <span className="font-mono text-lg text-accent-violet font-bold">
                  {baseLabel}
                </span>
              </div>
              <input
                id="base-slider"
                type="range"
                min={BASE_MIN}
                max={BASE_MAX}
                step={0.01}
                value={base}
                onChange={handleBaseChange}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-text-muted font-mono">
                <span>{BASE_MIN}</span>
                <span className="text-accent-rose font-medium">
                  ≠ 1
                </span>
                <span>{BASE_MAX}</span>
              </div>

              {/* Preset buttons */}
              <div className="flex flex-wrap gap-2 mt-2">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setBase(p.value)}
                    className={`
                      px-4 py-2 rounded-lg text-sm font-mono font-semibold
                      transition-all duration-200
                      ${
                        Math.abs(base - p.value) < 0.01
                          ? "bg-accent-violet/20 text-accent-violet ring-1 ring-accent-violet/30"
                          : "bg-surface-600/50 text-text-secondary hover:bg-surface-600 hover:text-text-primary"
                      }
                    `}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Info Cards ── */}
            <div className="grid grid-cols-1 gap-3">
              <InfoCard
                title="Экспонента y = aˣ"
                color="text-blue-400"
                items={[
                  `a(0) = 1 (всегда проходит через (0, 1))`,
                  `a(1) = ${base.toFixed(2)}`,
                  base > 1
                    ? "Быстро растёт при x → +∞"
                    : "Убывает при x → +∞",
                ]}
              />
              <InfoCard
                title={`Логарифм y = log_a(x)`}
                color="text-violet-400"
                items={[
                  `log_a(1) = 0 (всегда проходит через (1, 0))`,
                  `log_a(a) = 1`,
                  "Определена только при x > 0",
                ]}
              />
            </div>

            {/* ── Interpretation ── */}
            <div className="panel-glass rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Наблюдение
              </p>
              <p className="text-base text-text-primary leading-relaxed">
                {description}
              </p>
            </div>

            {/* ── Key insight ── */}
            <div className="bg-accent-indigo/8 rounded-xl p-4 border border-accent-indigo/15">
              <p className="text-sm text-accent-indigo font-semibold mb-1">
                💡 Ключевое свойство
              </p>
              <p className="text-sm text-text-secondary leading-relaxed">
                Графики y=aˣ и y=log_a(x) всегда симметричны относительно
                прямой y = x, потому что логарифм — это обратная функция к
                экспоненте.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   SUB-COMPONENTS
   ================================================================ */

interface LegendItemProps {
  color: string;
  label: string;
  dashed?: boolean;
}

function LegendItem({ color, label, dashed }: LegendItemProps) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-4 h-1 rounded-full ${color} ${dashed ? "opacity-50" : ""}`}
      />
      <span className="text-xs text-text-secondary font-mono">{label}</span>
    </div>
  );
}

interface InfoCardProps {
  title: string;
  color: string;
  items: string[];
}

function InfoCard({ title, color, items }: InfoCardProps) {
  return (
    <div className="bg-surface-700/60 rounded-xl p-4 space-y-2">
      <p className={`text-sm font-semibold ${color}`}>{title}</p>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-text-secondary flex gap-2">
            <span className="text-text-muted shrink-0">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
