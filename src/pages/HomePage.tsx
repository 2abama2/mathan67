import { Link } from "react-router-dom";

/* ================================================================
   HOME PAGE — Landing / Welcome screen
   ================================================================ */

export default function HomePage() {
  return (
    <div className="flex items-center justify-center h-full animate-fadein">
      <div className="text-center max-w-xl px-6 space-y-8">
        {/* ── Logo ── */}
        <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-violet flex items-center justify-center shadow-2xl shadow-accent-indigo/20 glow-pulse">
          <span className="text-4xl text-white font-serif font-bold">∫</span>
        </div>

        {/* ── Title ── */}
        <div className="space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-accent-indigo via-accent-violet to-accent-cyan bg-clip-text text-transparent">
            MathSandbox
          </h1>
          <p className="text-lg text-text-secondary leading-relaxed">
            Интерактивная математическая песочница для визуального объяснения
            сложных тем. Разработана для проектора.
          </p>
        </div>

        {/* ── Module Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <ModuleCard
            to="/derivative"
            icon="📐"
            title="Производная"
            description="Касательные, скорость изменения, интерактивные графики"
            gradient="from-accent-indigo/15 to-accent-cyan/10"
            border="border-accent-indigo/20"
          />
          <ModuleCard
            to="/logarithms"
            icon="📊"
            title="Логарифмы"
            description="Экспонента, логарифм, зеркальная симметрия"
            gradient="from-accent-violet/15 to-accent-rose/10"
            border="border-accent-violet/20"
          />
        </div>

        {/* ── Hint ── */}
        <p className="text-sm text-text-muted">
          Используйте{" "}
          <kbd className="px-2 py-0.5 rounded bg-surface-600 text-text-secondary font-mono text-xs">
            Zen Mode
          </kbd>{" "}
          для режима презентации на проекторе
        </p>
      </div>
    </div>
  );
}

/* ================================================================
   MODULE CARD
   ================================================================ */

interface ModuleCardProps {
  to: string;
  icon: string;
  title: string;
  description: string;
  gradient: string;
  border: string;
}

function ModuleCard({
  to,
  icon,
  title,
  description,
  gradient,
  border,
}: ModuleCardProps) {
  return (
    <Link
      to={to}
      className={`
        group block p-6 rounded-2xl border transition-all duration-300
        bg-gradient-to-br ${gradient} ${border}
        hover:scale-[1.02] hover:shadow-lg hover:shadow-accent-indigo/5
        active:scale-[0.98]
      `}
    >
      <div className="text-3xl mb-3">{icon}</div>
      <h2 className="text-lg font-bold text-text-primary mb-1 group-hover:text-accent-indigo transition-colors">
        {title}
      </h2>
      <p className="text-sm text-text-muted leading-relaxed">{description}</p>
    </Link>
  );
}
