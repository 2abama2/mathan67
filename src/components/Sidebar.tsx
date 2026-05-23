import { NavLink } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";

/* ================================================================
   SVG-иконки (inline, чтобы не тянуть библиотеку иконок)
   ================================================================ */

const IconDerivative = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5"
  >
    <path d="M3 20 C 8 4, 16 4, 21 20" />
    <line x1="6" y1="17" x2="14" y2="5" />
    <circle cx="9" cy="12" r="2.5" fill="currentColor" opacity={0.5} />
  </svg>
);

const IconLog = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5"
  >
    <path d="M3 20 Q 6 3, 21 3" />
    <path d="M3 20 L 21 20" opacity={0.3} />
    <path d="M3 20 L 3 3" opacity={0.3} />
  </svg>
);

const IconClose = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

/* ================================================================
   NAV ITEMS
   ================================================================ */

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { to: "/derivative", label: "Производная", icon: <IconDerivative /> },
  { to: "/logarithms", label: "Логарифмы", icon: <IconLog /> },
];

/* ================================================================
   SIDEBAR COMPONENT
   ================================================================ */

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useAppStore();

  return (
    <aside
      className={`
        sidebar-transition flex flex-col
        bg-surface-800 border-r border-white/5
        h-full overflow-hidden shrink-0
        ${sidebarOpen ? "w-64" : "w-0"}
      `}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-indigo to-accent-violet flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-lg">
            ∫
          </div>
          <span className="font-semibold text-base text-text-primary truncate tracking-tight">
            MathSandbox
          </span>
        </div>

        <button
          id="sidebar-close-btn"
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-surface-600 transition-colors text-text-secondary hover:text-text-primary"
          title="Скрыть меню"
        >
          <IconClose />
        </button>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-widest px-3 mb-3">
          Модули
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            id={`nav-${item.to.slice(1)}`}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200
              ${
                isActive
                  ? "bg-accent-indigo/15 text-accent-indigo shadow-sm"
                  : "text-text-secondary hover:bg-surface-600/60 hover:text-text-primary"
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div className="px-5 py-4 border-t border-white/5">
        <p className="text-[11px] text-text-muted text-center">
          v1.0 · Для проектора
        </p>
      </div>
    </aside>
  );
}
