import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
  Mafs,
  Coordinates,
  Plot,
  Point,
  Line,
  Theme,
  vec,
} from "mafs";
import {
  safeCompile,
  safeEval,
  numericalDerivative,
  slopeAngleDeg,
  loadFromStorage,
  saveToStorage,
} from "../utils/math";
import { useAppStore } from "../store/useAppStore";
import { useContainerSize } from "../hooks/useContainerSize";

/* ================================================================
   CONSTANTS
   ================================================================ */

const DEFAULT_EXPR = "x^2";
const X_MIN = -8;
const X_MAX = 8;
const TANGENT_HALF_LEN = 4;

const PRESET_FUNCTIONS = [
  { label: "x²", expr: "x^2" },
  { label: "x³", expr: "x^3" },
  { label: "sin(x)", expr: "sin(x)" },
  { label: "cos(x)", expr: "cos(x)" },
  { label: "eˣ", expr: "exp(x)" },
  { label: "1/x", expr: "1/x" },
  { label: "√x", expr: "sqrt(x)" },
  { label: "x²−4", expr: "x^2 - 4" },
];

/* ================================================================
   DERIVATIVE PAGE
   ================================================================ */

export default function DerivativePage() {
  const zenMode = useAppStore((s) => s.zenMode);
  const { containerRef, height: containerHeight } = useContainerSize();

  /* ── State ── */
  const [expression, setExpression] = useState<string>(
    () => loadFromStorage("derivative_expr", DEFAULT_EXPR),
  );
  const [xValue, setXValue] = useState<number>(
    () => loadFromStorage("derivative_x", 1),
  );
  const [showTangent, setShowTangent] = useState(true);
  const [showDerivativeCurve, setShowDerivativeCurve] = useState(false);

  /* ── Refs for throttling ── */
  const rafRef = useRef<number | null>(null);
  const pendingX = useRef(xValue);

  /* ── Compiled expression ── */
  const compiled = useMemo(() => safeCompile(expression), [expression]);
  const isValid = compiled !== null;

  /* ── Computed values ── */
  const yValue = useMemo(
    () => (compiled ? safeEval(compiled, xValue) : NaN),
    [compiled, xValue],
  );
  const slope = useMemo(
    () => (compiled ? numericalDerivative(compiled, xValue) : NaN),
    [compiled, xValue],
  );
  const angle = useMemo(() => slopeAngleDeg(slope), [slope]);

  /* ── Tangent line endpoints ── */
  const tangentStart = useMemo<vec.Vector2>(
    () => [xValue - TANGENT_HALF_LEN, yValue - slope * TANGENT_HALF_LEN],
    [xValue, yValue, slope],
  );
  const tangentEnd = useMemo<vec.Vector2>(
    () => [xValue + TANGENT_HALF_LEN, yValue + slope * TANGENT_HALF_LEN],
    [xValue, yValue, slope],
  );

  /* ── Point on curve ── */
  const pointOnCurve = useMemo<vec.Vector2>(
    () => [xValue, isNaN(yValue) ? 0 : yValue],
    [xValue, yValue],
  );

  /* ── Persist to localStorage ── */
  useEffect(() => {
    saveToStorage("derivative_expr", expression);
  }, [expression]);
  useEffect(() => {
    saveToStorage("derivative_x", xValue);
  }, [xValue]);

  /* ── Slider handler (throttled via rAF) ── */
  const handleSliderChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = parseFloat(e.target.value);
      pendingX.current = v;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          setXValue(pendingX.current);
          rafRef.current = null;
        });
      }
    },
    [],
  );

  /* ── Expression change handler ── */
  const handleExprChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setExpression(e.target.value);
    },
    [],
  );

  /* ── Plot functions for mafs ── */
  const plotFn = useCallback(
    (x: number) => (compiled ? safeEval(compiled, x) : NaN),
    [compiled],
  );
  const derivativePlotFn = useCallback(
    (x: number) => (compiled ? numericalDerivative(compiled, x) : NaN),
    [compiled],
  );

  /* ── Format number ── */
  const fmt = (n: number, d = 2) =>
    isNaN(n) ? "—" : n.toFixed(d);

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

            {/* Main function */}
            {isValid && (
              <Plot.OfX
                y={plotFn}
                color={Theme.indigo}
                weight={3}
                opacity={0.9}
              />
            )}

            {/* Derivative curve (optional) */}
            {isValid && showDerivativeCurve && (
              <Plot.OfX
                y={derivativePlotFn}
                color={Theme.green}
                weight={2}
                opacity={0.6}
                style="dashed"
              />
            )}

            {/* Tangent line */}
            {isValid && showTangent && !isNaN(slope) && !isNaN(yValue) && (
              <Line.Segment
                point1={tangentStart}
                point2={tangentEnd}
                color={Theme.red}
                weight={2.5}
                opacity={0.85}
              />
            )}

            {/* Point on the curve */}
            {isValid && !isNaN(yValue) && (
              <Point
                x={pointOnCurve[0]}
                y={pointOnCurve[1]}
                color={Theme.orange}
              />
            )}
          </Mafs>
        )}

        {/* ── Floating label on graph ── */}
        {isValid && !isNaN(yValue) && (
          <div className="absolute top-4 left-4 panel-glass rounded-xl px-4 py-3 pointer-events-none">
            <p className="text-xs text-text-muted font-medium mb-1">Функция</p>
            <p className="font-mono text-lg text-accent-indigo font-semibold">
              f(x) = {expression}
            </p>
          </div>
        )}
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
                Производная
              </h1>
              <p className="text-sm text-text-muted mt-1">
                Касательная линия и скорость изменения функции
              </p>
            </div>

            {/* ── Expression Input ── */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-text-secondary">
                Формула f(x)
              </label>
              <input
                id="expression-input"
                type="text"
                value={expression}
                onChange={handleExprChange}
                className={`
                  w-full px-4 py-3.5 rounded-xl font-mono text-lg
                  bg-surface-700 border-2 transition-colors duration-200
                  focus:outline-none focus:ring-0
                  ${
                    isValid
                      ? "border-surface-500 focus:border-accent-indigo"
                      : "border-accent-rose/50 focus:border-accent-rose"
                  }
                `}
                placeholder="Например: x^2"
              />
              {!isValid && expression.length > 0 && (
                <p className="text-xs text-accent-rose">
                  ⚠ Невалидное выражение
                </p>
              )}

              {/* Preset buttons */}
              <div className="flex flex-wrap gap-2">
                {PRESET_FUNCTIONS.map((p) => (
                  <button
                    key={p.expr}
                    onClick={() => setExpression(p.expr)}
                    className={`
                      px-3 py-1.5 rounded-lg text-sm font-mono font-medium
                      transition-all duration-200
                      ${
                        expression === p.expr
                          ? "bg-accent-indigo/20 text-accent-indigo ring-1 ring-accent-indigo/30"
                          : "bg-surface-600/50 text-text-secondary hover:bg-surface-600 hover:text-text-primary"
                      }
                    `}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── X Slider ── */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-text-secondary">
                  Точка x
                </label>
                <span className="font-mono text-lg text-accent-cyan font-bold">
                  {fmt(xValue)}
                </span>
              </div>
              <input
                id="x-slider"
                type="range"
                min={X_MIN}
                max={X_MAX}
                step={0.01}
                value={xValue}
                onChange={handleSliderChange}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-text-muted font-mono">
                <span>{X_MIN}</span>
                <span>{X_MAX}</span>
              </div>
            </div>

            {/* ── Stats Cards ── */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                label="f(x)"
                value={fmt(yValue, 3)}
                color="text-accent-indigo"
              />
              <StatCard
                label="f'(x)"
                value={fmt(slope, 3)}
                color="text-accent-emerald"
                subtitle="производная"
              />
              <StatCard
                label="Угол наклона"
                value={`${fmt(angle, 1)}°`}
                color="text-accent-amber"
                subtitle="касательной"
              />
              <StatCard
                label="Точка"
                value={`(${fmt(xValue)}, ${fmt(yValue)})`}
                color="text-accent-cyan"
                small
              />
            </div>

            {/* ── Toggles ── */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-text-secondary">
                Отображение
              </label>
              <Toggle
                id="toggle-tangent"
                checked={showTangent}
                onChange={setShowTangent}
                label="Касательная"
                color="bg-accent-rose"
              />
              <Toggle
                id="toggle-derivative"
                checked={showDerivativeCurve}
                onChange={setShowDerivativeCurve}
                label="Кривая производной f'(x)"
                color="bg-accent-emerald"
              />
            </div>

            {/* ── Interpretation ── */}
            {isValid && !isNaN(slope) && (
              <div className="panel-glass rounded-xl p-4 space-y-2">
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Интерпретация
                </p>
                <p className="text-base text-text-primary leading-relaxed">
                  {slope > 0.01
                    ? "📈 Функция растёт. Касательная наклонена вверх — производная положительна."
                    : slope < -0.01
                      ? "📉 Функция убывает. Касательная наклонена вниз — производная отрицательна."
                      : "➡️ Касательная почти горизонтальна — возможен экстремум (мин/макс)."}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   SUB-COMPONENTS
   ================================================================ */

interface StatCardProps {
  label: string;
  value: string;
  color: string;
  subtitle?: string;
  small?: boolean;
}

function StatCard({ label, value, color, subtitle, small }: StatCardProps) {
  return (
    <div className="bg-surface-700/60 rounded-xl p-4 space-y-1">
      <p className="text-xs text-text-muted font-medium">{label}</p>
      <p
        className={`font-mono font-bold ${color} ${small ? "text-base" : "text-xl"}`}
      >
        {value}
      </p>
      {subtitle && (
        <p className="text-[10px] text-text-muted">{subtitle}</p>
      )}
    </div>
  );
}

interface ToggleProps {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  color: string;
}

function Toggle({ id, checked, onChange, label, color }: ToggleProps) {
  return (
    <label
      htmlFor={id}
      className="flex items-center gap-3 cursor-pointer select-none group"
    >
      <div className="relative">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div
          className={`
            w-11 h-6 rounded-full transition-colors duration-200
            ${checked ? color : "bg-surface-600"}
          `}
        />
        <div
          className={`
            absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white
            shadow-sm transition-transform duration-200
            ${checked ? "translate-x-5" : "translate-x-0"}
          `}
        />
      </div>
      <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
        {label}
      </span>
    </label>
  );
}
