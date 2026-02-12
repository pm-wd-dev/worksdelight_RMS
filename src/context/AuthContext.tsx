"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User, Session } from "@supabase/supabase-js";
import type { Profile } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  employeeId: string | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchProfile(currentUser: User) {
    // Try the profiles table first
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", currentUser.id)
      .single();

    if (!error && data) {
      setProfile(data as Profile);
      // Lookup employee ID by profile email
      const { data: empData } = await supabase
        .from("employees")
        .select("id")
        .eq("email", data.email)
        .limit(1);
      setEmployeeId(empData?.[0]?.id ?? null);
      return;
    }

    // Fallback: build profile from user metadata + employees table
    const meta = currentUser.user_metadata || {};
    const email = currentUser.email || "";
    const fullName = meta.full_name || meta.name || email.split("@")[0];

    // Check if user has admin role from employees table or metadata
    let role: string = meta.role || "employee";

    // Try to get role from employees table
    const { data: emp } = await supabase
      .from("employees")
      .select("id, name")
      .eq("email", email)
      .limit(1);

    const empName = emp?.[0]?.name;
    setEmployeeId(emp?.[0]?.id ?? null);

    setProfile({
      id: currentUser.id,
      email,
      full_name: empName || fullName,
      role,
      avatar_url: meta.avatar_url || null,
      created_at: currentUser.created_at,
    } as Profile);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchProfile(session.user);
        } else {
          setProfile(null);
          setEmployeeId(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return { error: error?.message ?? null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setEmployeeId(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, employeeId, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
