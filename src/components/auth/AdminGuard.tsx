"use client";

import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

interface AdminGuardProps {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (profile?.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <Card glass className="p-8">
          <div className="mb-4">
            <svg className="w-12 h-12 mx-auto text-[#999]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-black mb-2">Admin Access Required</h2>
          <p className="text-[#666]">
            You need admin privileges to access this page. Contact your administrator.
          </p>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
