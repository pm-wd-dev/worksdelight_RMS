const features = [
  {
    icon: (
      <svg className="w-7 h-7 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    ),
    title: "Face Recognition",
    description:
      "AI-powered check-in that identifies employees in under 2 seconds. No badges, no fingerprints — just look at the camera.",
  },
  {
    icon: (
      <svg className="w-7 h-7 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" strokeLinecap="round" />
        <line x1="8" y1="2" x2="8" y2="6" strokeLinecap="round" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" strokeLinecap="round" />
      </svg>
    ),
    title: "Leave Management",
    description:
      "Apply for leaves, get instant approvals, and track all leave types — casual, sick, earned, and custom categories.",
  },
  {
    icon: (
      <svg className="w-7 h-7 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Employee Directory",
    description:
      "Complete employee profiles and records in one place. Search, filter, and manage your entire team effortlessly.",
  },
  {
    icon: (
      <svg className="w-7 h-7 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M18 20V10M12 20V4M6 20v-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Attendance Reports",
    description:
      "Muster reports, daily logs, and deep analytics. Export to CSV or view interactive charts for any time period.",
  },
  {
    icon: (
      <svg className="w-7 h-7 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Break Tracking",
    description:
      "Track lunch, tea, and other breaks with one click. Get insights into break patterns and total productive hours.",
  },
  {
    icon: (
      <svg className="w-7 h-7 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13.73 21a2 2 0 01-3.46 0" />
      </svg>
    ),
    title: "Team Notifications",
    description:
      "Microsoft Teams webhook alerts for check-ins, check-outs, and leave requests. Keep everyone in the loop.",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Section heading */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2BB965]/10 text-[#1E8F4E] text-xs font-semibold mb-4 uppercase tracking-wider">
            Features
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-black mb-4">
            Everything Your HR Team Needs
          </h2>
          <p className="text-[#666] text-lg max-w-2xl mx-auto">
            A complete attendance and HR solution powered by face recognition AI,
            built for teams of any size.
          </p>
        </div>

        {/* Feature cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="bg-white border border-[#E5E7EB] rounded-2xl p-6 hover:shadow-lg hover:shadow-black/5 hover:border-[#2BB965]/20 transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-xl bg-[#2BB965]/10 flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-black mb-2">
                {feature.title}
              </h3>
              <p className="text-[#666] text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
