import { APP_NAME } from "@/lib/constants";

const productLinks = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#" },
  { label: "Security", href: "#security" },
];

const companyLinks = [
  { label: "About", href: "#" },
  { label: "Contact", href: "#" },
  { label: "Careers", href: "#" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-white">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {/* Col 1: Logo & description */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-[#2BB965] flex items-center justify-center text-white font-bold text-xs">
                WD
              </div>
              <span className="text-lg font-bold text-black">
                <span className="text-[#2BB965]">Works</span>Delight
              </span>
            </div>
            <p className="text-sm text-[#666] leading-relaxed max-w-xs">
              Modern face recognition attendance and HR platform built for teams that value simplicity and security.
            </p>
          </div>

          {/* Col 2: Product links */}
          <div>
            <h4 className="text-sm font-semibold text-black mb-4 uppercase tracking-wider">
              Product
            </h4>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[#666] hover:text-black transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Company links */}
          <div>
            <h4 className="text-sm font-semibold text-black mb-4 uppercase tracking-wider">
              Company
            </h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[#666] hover:text-black transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#999]">
            &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>
          <p className="text-sm text-[#999]">
            Built with Next.js &amp; Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}
