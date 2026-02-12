"use client";

import { useState } from "react";
import Link from "next/link";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Security", href: "#security" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#2BB965] flex items-center justify-center text-white font-bold text-xs">
              WD
            </div>
            <span className="text-lg font-bold text-black">
              <span className="text-[#2BB965]">Works</span>Delight
            </span>
          </div>
        </Link>

        {/* Center nav links — desktop */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-[#666] hover:text-black transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right CTA — desktop */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-[#666] hover:text-black px-4 py-2 rounded-xl transition-colors duration-200"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium text-white bg-[#2BB965] hover:bg-[#1E8F4E] px-5 py-2.5 rounded-xl transition-colors duration-200 shadow-lg shadow-[#2BB965]/25"
          >
            Get Started
          </Link>
        </div>

        {/* Hamburger — mobile */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden flex flex-col items-center justify-center w-10 h-10 rounded-xl hover:bg-[#F5F5F5] transition-colors"
          aria-label="Toggle menu"
        >
          <span
            className={`block w-5 h-0.5 bg-black transition-all duration-300 ${
              mobileOpen ? "rotate-45 translate-y-[3px]" : ""
            }`}
          />
          <span
            className={`block w-5 h-0.5 bg-black mt-1 transition-all duration-300 ${
              mobileOpen ? "-rotate-45 -translate-y-[3px]" : ""
            }`}
          />
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#E5E7EB] px-6 py-4 space-y-1 animate-fade-in">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm text-[#666] hover:text-black py-2.5 transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-[#E5E7EB] mt-3 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-[#666] hover:text-black py-2.5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-white bg-[#2BB965] hover:bg-[#1E8F4E] px-5 py-2.5 rounded-xl text-center transition-colors shadow-lg shadow-[#2BB965]/25"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
