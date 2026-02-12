interface MusterCellProps {
  code: string;
}

const codeColors: Record<string, { bg: string; text: string }> = {
  P: { bg: "bg-green-100", text: "text-green-700" },
  A: { bg: "bg-red-100", text: "text-red-700" },
  H: { bg: "bg-blue-100", text: "text-blue-700" },
  WE: { bg: "bg-gray-100", text: "text-gray-500" },
  CL: { bg: "bg-sky-100", text: "text-sky-700" },
  SL: { bg: "bg-rose-100", text: "text-rose-700" },
  EL: { bg: "bg-purple-100", text: "text-purple-700" },
  LOP: { bg: "bg-gray-200", text: "text-gray-600" },
  CO: { bg: "bg-amber-100", text: "text-amber-700" },
  WFH: { bg: "bg-emerald-100", text: "text-emerald-700" },
};

export default function MusterCell({ code }: MusterCellProps) {
  const colors = codeColors[code] || { bg: "bg-gray-50", text: "text-gray-400" };

  return (
    <div className={`w-8 h-8 flex items-center justify-center rounded text-[10px] font-bold ${colors.bg} ${colors.text}`}>
      {code}
    </div>
  );
}
