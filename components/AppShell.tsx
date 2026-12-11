"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const navSections = [
  {
    label: "OPERATIONS",
    items: [
      { href: "/", label: "Dashboard", icon: "▦" },
      { href: "/projects", label: "Projects", icon: "▦" },
      { href: "/tasks", label: "Tasks", icon: "☑" },
      { href: "/workers", label: "Workers", icon: "◉" },
      { href: "/materials", label: "Materials", icon: "◫" },
      { href: "/budget", label: "Budget", icon: "◈" },
    ],
  },
  {
    label: "INTERNAL AUDIT",
    items: [{ href: "/audit", label: "Audit", icon: "◧" }],
  },
];

const eyebrowMap: Record<string, string> = {
  "/": "MANAGEMENT OVERVIEW",
  "/projects": "CONSTRUCTION OPERATIONS",
  "/tasks": "CONSTRUCTION OPERATIONS",
  "/workers": "CONSTRUCTION OPERATIONS",
  "/materials": "CONSTRUCTION OPERATIONS",
  "/budget": "CONSTRUCTION OPERATIONS",
  "/audit": "INTERNAL AUDIT",
};

const titleMap: Record<string, string> = {
  "/": "Command Dashboard",
  "/projects": "Projects",
  "/tasks": "Tasks",
  "/workers": "Workers",
  "/materials": "Materials",
  "/budget": "Budget",
  "/audit": "Audit Report",
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [today, setToday] = useState("");

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
  }

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    );
  }, []);

  const current = pathname ?? "/";
  if (current === "/login") return <>{children}</>;
  const eyebrow = eyebrowMap[current] ?? "CONSTRUCTION OPERATIONS";
  const pageTitle = titleMap[current] ?? "Dashboard";

  return (
    <div className="flex h-screen bg-[#ffffff] overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#ffffff] border-r border-[#e2e8f0] flex flex-col transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="px-5 py-5 border-b border-[#e2e8f0]">
          <h1 className="text-[15px] font-bold text-[#00004d] leading-tight tracking-tight">
            Construction Control Hub
          </h1>
          <p className="text-[10px] text-slate-500 font-medium uppercase tracking-[0.14em] mt-1.5">
            Internal Operations Platform
          </p>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {navSections.map((section) => (
            <div key={section.label} className="mb-5 last:mb-0">
              <p className="text-[9px] font-semibold text-slate-500 uppercase tracking-[0.16em] px-3 mb-2">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? current === "/"
                      : current.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`relative flex items-center gap-2.5 px-3 py-2 rounded text-[13px] font-medium transition-colors ${
                        isActive
                          ? "bg-[#eef0fb] text-[#00004d]"
                          : "text-slate-500 hover:bg-[#f1f2f8] hover:text-[#0f172a]"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-[#9696e9]" />
                      )}
                      <span className="text-[11px] text-slate-600 font-mono w-3">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-4 py-3.5 border-t border-[#e2e8f0] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#00004d] flex items-center justify-center text-[10px] font-bold text-white">
            MQ
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold text-[#0f172a] truncate">
              Michael Quitasol
            </p>
            <p className="text-[9px] text-slate-500 uppercase tracking-[0.1em]">
              System Administrator
            </p>
          </div>
          <button
            onClick={logout}
            title="Log out"
            className="p-1.5 rounded text-slate-400 hover:text-[#00004d] hover:bg-[#f1f2f8]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="bg-[#ffffff] border-b border-[#e2e8f0] px-4 sm:px-8 py-3 flex items-center gap-3 shrink-0">
          <button
            className="lg:hidden p-1.5 rounded text-slate-500 hover:bg-[#f1f2f8]"
            onClick={() => setSidebarOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <p className="text-[9px] text-[#00004d] font-semibold uppercase tracking-[0.16em]">
              {eyebrow}
            </p>
            <span className="text-slate-300 text-[10px]">/</span>
            <p className="text-[13px] text-slate-500 font-medium truncate">
              {pageTitle}
            </p>
          </div>
          <div className="flex-1" />
          <span className="text-[11px] text-slate-500 hidden sm:block">
            {today || "..."}
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}