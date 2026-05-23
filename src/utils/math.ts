import { compile, type EvalFunction } from "mathjs";

/* ================================================================
   Утилиты для работы с математическими выражениями
   ================================================================ */

/**
 * Безопасная компиляция математического выражения.
 * Возвращает `null`, если выражение невалидно.
 */
export function safeCompile(expr: string): EvalFunction | null {
  try {
    return compile(expr);
  } catch {
    return null;
  }
}

/**
 * Безопасное вычисление f(x) из скомпилированного выражения.
 * Возвращает `NaN` при ошибке.
 */
export function safeEval(compiled: EvalFunction, x: number): number {
  try {
    const result = compiled.evaluate({ x });
    return typeof result === "number" && isFinite(result) ? result : NaN;
  } catch {
    return NaN;
  }
}

/**
 * Численная производная (центральная разностная схема).
 * f'(x) ≈ (f(x+h) - f(x-h)) / (2h)
 */
export function numericalDerivative(
  compiled: EvalFunction,
  x: number,
  h = 1e-6,
): number {
  const fPlus = safeEval(compiled, x + h);
  const fMinus = safeEval(compiled, x - h);
  if (isNaN(fPlus) || isNaN(fMinus)) return NaN;
  return (fPlus - fMinus) / (2 * h);
}

/**
 * Угол наклона касательной в градусах.
 */
export function slopeAngleDeg(slope: number): number {
  return (Math.atan(slope) * 180) / Math.PI;
}

/* ================================================================
   localStorage helpers
   ================================================================ */

const STORAGE_PREFIX = "mathsandbox_";

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // quota exceeded — silently ignore
  }
}
