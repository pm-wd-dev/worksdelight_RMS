import Link from "next/link";
import Button from "@/components/ui/Button";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background gradient blobs */}
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-[#2BB965]/8 rounded-full blur-[140px] animate-pulse-slow" />
      <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] bg-[#1E8F4E]/6 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2BB965]/4 rounded-full blur-[180px]" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E5E7EB] text-sm text-[#666] mb-8 animate-fade-in shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#2BB965] animate-pulse" />
            AI-Powered HR Platform
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-black leading-[1.1] mb-6 animate-fade-in-up">
            The{" "}
            <span className="bg-gradient-to-r from-[#2BB965] to-[#1E8F4E] bg-clip-text text-transparent">
              Modern Way
            </span>{" "}
            to<br />Track Attendance
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-[#666] max-w-2xl mx-auto mb-10 animate-fade-in-up delay-200 leading-relaxed">
            Face recognition check-ins, leave management, and complete HR tools —
            all in one platform built for modern teams.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-400">
            <Link href="/signup">
              <Button size="lg">
                Start Free
                <svg className="ml-2 w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button variant="secondary" size="lg">
                <svg className="mr-2 w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polygon points="10,8 16,12 10,16" fill="currentColor" stroke="none" />
                </svg>
                Watch Demo
              </Button>
            </Link>
          </div>
        </div>

        {/* Dashboard mockup illustration */}
        <div className="max-w-md mx-auto animate-fade-in-up delay-600">
          <div className="relative bg-white rounded-2xl border border-[#E5E7EB] shadow-2xl shadow-black/5 p-6 overflow-hidden">
            {/* Mockup header */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                <div className="w-3 h-3 rounded-full bg-[#28CA41]" />
              </div>
              <div className="flex-1 h-6 bg-[#F5F5F5] rounded-lg" />
            </div>

            {/* Face scan area */}
            <div className="relative bg-gradient-to-br from-[#F8FBF9] to-[#F0F7F2] rounded-xl border border-[#E5E7EB] p-8 flex flex-col items-center">
              {/* Scan frame */}
              <div className="relative w-28 h-28 mb-4">
                {/* Corner brackets */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#2BB965] rounded-tl-lg" />
                <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#2BB965] rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#2BB965] rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#2BB965] rounded-br-lg" />

                {/* Scan line */}
                <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-[#2BB965] to-transparent animate-scan-line" />

                {/* Face placeholder */}
                <div className="absolute inset-4 flex items-center justify-center">
                  <svg className="w-16 h-16 text-[#2BB965]/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M6 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" />
                  </svg>
                </div>
              </div>

              {/* Verified badge */}
              <div className="flex items-center gap-2 px-4 py-2 bg-[#2BB965]/10 rounded-full">
                <svg className="w-5 h-5 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-sm font-semibold text-[#1E8F4E]">
                  Identity Verified
                </span>
              </div>

              {/* Info row */}
              <div className="mt-4 flex items-center gap-6 text-xs text-[#999]">
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" strokeLinecap="round" />
                  </svg>
                  1.4s
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Secure
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  99.2%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-xl mx-auto animate-fade-in-up delay-600">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <svg className="w-5 h-5 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" strokeLinejoin="round" />
              </svg>
              <span className="text-2xl font-bold text-black">2s</span>
            </div>
            <p className="text-sm text-[#999]">Recognition</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <svg className="w-5 h-5 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="22 4 12 14.01 9 11.01" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-2xl font-bold text-black">99.2%</span>
            </div>
            <p className="text-sm text-[#999]">Accuracy</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <svg className="w-5 h-5 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-2xl font-bold text-black">500+</span>
            </div>
            <p className="text-sm text-[#999]">Companies</p>
          </div>
        </div>
      </div>
    </section>
  );
}
