import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function Logo({ size = "md", className = "" }: LogoProps) {
  const sizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const imgSizes = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-11 h-11",
  };

  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="WorksDelight"
        className={`${imgSizes[size]} object-contain`}
        onError={(e) => {
          // Fallback: hide image and show text-based logo
          (e.target as HTMLImageElement).style.display = "none";
          const fallback = (e.target as HTMLImageElement).nextElementSibling as HTMLElement;
          if (fallback) fallback.style.display = "flex";
        }}
      />
      <div
        className={`${imgSizes[size]} rounded-xl bg-[#2BB965] items-center justify-center text-white font-bold text-sm hidden`}
      >
        WD
      </div>
      <span className={`${sizes[size]} font-bold text-black`}>
        <span className="text-[#2BB965]">Works</span>Delight
      </span>
    </Link>
  );
}
