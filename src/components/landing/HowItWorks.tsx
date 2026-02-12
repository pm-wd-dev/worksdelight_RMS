const steps = [
  {
    number: "1",
    title: "Sign Up",
    description: "Create your organization account in seconds. No credit card required to get started.",
    icon: (
      <svg className="w-6 h-6 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8.5" cy="7" r="4" />
        <line x1="20" y1="8" x2="20" y2="14" strokeLinecap="round" />
        <line x1="23" y1="11" x2="17" y2="11" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "2",
    title: "Register Face",
    description: "Quick one-time face capture setup using your webcam. Takes less than 30 seconds per person.",
    icon: (
      <svg className="w-6 h-6 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    ),
  },
  {
    number: "3",
    title: "Check In",
    description: "Just look at the camera and you're done. Face recognition marks attendance automatically.",
    icon: (
      <svg className="w-6 h-6 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="22 4 12 14.01 9 11.01" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6 bg-[#FAFAFA]">
      <div className="max-w-6xl mx-auto">
        {/* Section heading */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2BB965]/10 text-[#1E8F4E] text-xs font-semibold mb-4 uppercase tracking-wider">
            How It Works
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-black mb-4">
            Get Started in 3 Simple Steps
          </h2>
          <p className="text-[#666] text-lg max-w-2xl mx-auto">
            From sign-up to your first check-in, the entire setup takes under 5 minutes.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {/* Connecting line — desktop only */}
          <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-[#2BB965]/20 via-[#2BB965]/40 to-[#2BB965]/20" />

          {steps.map((step, i) => (
            <div
              key={step.number}
              className="relative flex flex-col items-center text-center animate-fade-in-up"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              {/* Number circle */}
              <div className="relative z-10 w-14 h-14 rounded-full bg-[#2BB965] flex items-center justify-center text-white text-lg font-bold mb-6 shadow-lg shadow-[#2BB965]/25">
                {step.number}
              </div>

              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-[#2BB965]/10 flex items-center justify-center mb-4">
                {step.icon}
              </div>

              {/* Title */}
              <h3 className="text-xl font-semibold text-black mb-2">
                {step.title}
              </h3>

              {/* Description */}
              <p className="text-[#666] text-sm leading-relaxed max-w-xs">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
