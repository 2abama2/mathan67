import { Outlet } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import Sidebar from "./Sidebar";

/* ================================================================
   SVG-иконки для хедера
   ================================================================ */

const IconMenu = () => (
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
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="18" x2="20" y2="18" />
  </svg>
);

const IconZen = () => (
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
    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
    <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
    <path d="M3 16v3a2 2 0 0 0 2 2h3" />
    <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
  </svg>
);

const IconZenExit = () => (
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
    <path d="M8 3v3a2 2 0 0 1-2 2H3" />
    <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
    <path d="M3 16h3a2 2 0 0 1 2 2v3" />
    <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
  </svg>
);

/* ================================================================
   LAYOUT COMPONENT
   ================================================================ */

export default function Layout() {
  const { sidebarOpen, zenMode, toggleSidebar, toggleZenMode } = useAppStore();

  return (
    <div className="flex h-full w-full">
      {/* Sidebar */}
      {!zenMode && <Sidebar />}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* ── Top bar ── */}
        <header
          className={`
            flex items-center justify-between shrink-0 border-b border-white/5
            transition-all duration-300
            ${zenMode ? "px-4 py-2" : "px-6 py-3"}
          `}
          style={{
            background: zenMode
              ? "transparent"
              : "rgba(22, 22, 37, 0.6)",
            backdropFilter: zenMode ? "none" : "blur(12px)",
          }}
        >
          <div className="flex items-center gap-3">
            {/* Burger button — show only when sidebar is hidden or in zen mode */}
            {(!sidebarOpen || zenMode) && !zenMode && (
              <button
                id="sidebar-open-btn"
                onClick={toggleSidebar}
                className="p-2 rounded-lg hover:bg-surface-600 transition-colors text-text-secondary hover:text-text-primary"
                title="Открыть меню"
              >
                <IconMenu />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Zen Mode toggle */}
            <button
              id="zen-mode-btn"
              onClick={toggleZenMode}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
                transition-all duration-200
                ${
                  zenMode
                    ? "bg-accent-rose/15 text-accent-rose hover:bg-accent-rose/25"
                    : "bg-accent-indigo/10 text-accent-indigo hover:bg-accent-indigo/20"
                }
              `}
              title={zenMode ? "Выйти из Zen Mode" : "Zen Mode (презентация)"}
            >
              {zenMode ? <IconZenExit /> : <IconZen />}
              <span className="hidden sm:inline">
                {zenMode ? "Выйти" : "Zen Mode"}
              </span>
            </button>
          </div>
        </header>

        {/* ── Page content ── */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
