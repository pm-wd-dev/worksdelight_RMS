"use client";

import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

interface CheckInCardProps {
  employeeName: string;
  elapsed: string;
  onCheckOut: () => void;
}

export default function CheckInCard({ employeeName, elapsed, onCheckOut }: CheckInCardProps) {
  return (
    <Card glass className="p-6 text-center animate-fade-in-up">
      <Badge variant="success" className="mb-4">Checked In</Badge>
      <h3 className="text-xl font-semibold text-black mb-1">{employeeName}</h3>
      <p className="text-4xl font-mono font-bold text-[#2BB965] my-4">{elapsed}</p>
      <Button variant="danger" onClick={onCheckOut} className="mt-2">
        Check Out
      </Button>
    </Card>
  );
}
