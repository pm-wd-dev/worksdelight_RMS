"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";

const links = [
  {
    label: "Apply Leave",
    href: "/leaves/apply",
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" strokeLinecap="round" />
        <line x1="8" y1="2" x2="8" y2="6" strokeLinecap="round" />
        <line x1="3" y1="10" x2="21" y2="10" strokeLinecap="round" />
        <line x1="12" y1="14" x2="12" y2="18" strokeLinecap="round" />
        <line x1="10" y1="16" x2="14" y2="16" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "My Attendance",
    href: "/attendance",
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: "My Profile",
    href: "/profile",
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    label: "Leave Balances",
    href: "/leaves",
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" />
        <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function QuickAccessLinks() {
  return (
    <Card glass className="p-5">
      <h3 className="text-sm font-semibold text-black mb-4">Quick Access</h3>
      <div className="grid grid-cols-2 gap-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#F9F9F9] hover:bg-[#E8F8EE] text-[#666] hover:text-[#2BB965] transition-all duration-200"
          >
            {link.icon}
            <span className="text-xs font-medium">{link.label}</span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
