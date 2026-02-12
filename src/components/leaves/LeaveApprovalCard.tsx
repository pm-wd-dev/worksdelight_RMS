"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import { formatDate } from "@/lib/leave-utils";
import type { LeaveRequest } from "@/lib/types";

interface LeaveApprovalCardProps {
  request: LeaveRequest;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export default function LeaveApprovalCard({ request, onApprove, onReject }: LeaveApprovalCardProps) {
  return (
    <div className="border border-[#E5E7EB] rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Avatar name={request.employees?.name || "?"} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-black truncate">{request.employees?.name}</p>
          <p className="text-xs text-[#999]">{request.employees?.email || request.employees?.department}</p>
        </div>
        <Badge variant="info">{request.leave_types?.code || "?"}</Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div>
          <p className="text-[#999]">From</p>
          <p className="text-black font-medium">{formatDate(request.start_date)}</p>
        </div>
        <div>
          <p className="text-[#999]">To</p>
          <p className="text-black font-medium">{formatDate(request.end_date)}</p>
        </div>
        <div>
          <p className="text-[#999]">Days</p>
          <p className="text-black font-medium">{request.days_count}{request.is_half_day ? " (Half)" : ""}</p>
        </div>
      </div>

      {request.reason && (
        <p className="text-xs text-[#666] bg-[#F9F9F9] p-2 rounded-lg">{request.reason}</p>
      )}

      <div className="flex gap-2">
        <Button size="sm" onClick={() => onApprove(request.id)} className="flex-1">
          Approve
        </Button>
        <Button variant="danger" size="sm" onClick={() => onReject(request.id)} className="flex-1">
          Reject
        </Button>
      </div>
    </div>
  );
}
