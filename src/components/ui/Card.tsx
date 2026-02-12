interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  style?: React.CSSProperties;
}

export default function Card({ children, className = "", glass = false, style }: CardProps) {
  const base = glass
    ? "bg-white border border-[#E5E7EB] rounded-2xl shadow-sm"
    : "bg-[#F9F9F9] border border-[#E5E7EB] rounded-2xl";

  return <div className={`${base} ${className}`} style={style}>{children}</div>;
}
