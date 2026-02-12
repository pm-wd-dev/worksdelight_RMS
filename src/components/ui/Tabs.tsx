"use client";

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tab: string) => void;
}

export default function Tabs({ tabs, activeTab, onChange }: TabsProps) {
  return (
    <div className="border-b border-[#E5E7EB]">
      <nav className="flex gap-0 -mb-px overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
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
