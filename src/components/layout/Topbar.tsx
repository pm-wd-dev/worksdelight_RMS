"use client";

import { usePathname } from "next/navigation";

interface TopbarProps {
  onMenuClick: () => void;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const pathname = usePathname();

  const titles: Record<string, string> = {
    "/home": "Home",
    "/attendance": "Attendance",
    "/attendance/muster": "Attendance Muster",
    "/leaves": "Leave Management",
    "/leaves/apply": "Apply for Leave",
    "/leaves/calendar": "Leave Calendar",
    "/people": "People Directory",
    "/people/departments": "Department Management",
    "/profile": "My Profile",
    "/admin": "Admin Panel",
    "/dashboard": "Dashboard",
  };

  const title = titles[pathname] || (pathname.startsWith("/people/") ? "Employee Profile" : "WorksDelight");

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-xl border-b border-[#E5E7EB] flex items-center px-6">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="lg:hidden mr-4 p-2 text-[#666] hover:text-black hover:bg-[#F9F9F9] rounded-xl transition-all"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
          <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
          <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
        </svg>
      </button>

      <h1 className="text-lg font-semibold text-black">{title}</h1>
    </header>
  );
}
