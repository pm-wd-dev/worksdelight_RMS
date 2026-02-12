"use client";

interface AdminTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "employees", label: "Employees" },
  { id: "register", label: "Register Face" },
  { id: "attendance", label: "Attendance" },
  { id: "leave-types", label: "Leave Types" },
  { id: "holidays", label: "Holidays" },
  { id: "leave-approvals", label: "Leave Approvals" },
];

export default function AdminTabs({ activeTab, onTabChange }: AdminTabsProps) {
  return (
    <div className="border-b border-[#E5E7EB]">
      <nav className="flex gap-0 -mb-px overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap ${
              activeTab === tab.id
                ? "border-[#2BB965] text-[#2BB965]"
                : "border-transparent text-[#666] hover:text-black hover:border-[#E5E7EB]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
