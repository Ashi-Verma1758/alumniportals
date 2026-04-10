"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Search,
  X,
  Activity
} from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const navigation = [
  { href: "/dashboard", label: "DASHBOARD", icon: LayoutDashboard },
  { href: "/search", label: "DIRECTORY", icon: Search },
  { href: "/messages", label: "MESSAGES", icon: MessagesSquare },
  { href: "/events", label: "EVENTS", icon: CalendarDays },
];

interface AppShellProps {
  children: React.ReactNode;
  description: string;
  title: string;
  user: {
    avatarUrl?: string | null;
    email: string;
    name?: string | null;
  };
}

export function AppShell({ children, description, title, user }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleSignOut() {
    startTransition(async () => {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error(error.message);
        return;
      }
      router.replace("/login");
      router.refresh();
    });
  }

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* ── DESKTOP SIDEBAR ── */}
      <aside className="hidden lg:flex flex-col w-[260px] shrink-0 border-r border-border bg-card">
        <div className="sticky top-0 flex h-screen flex-col justify-between p-6 overflow-y-auto">
          {/* Brand */}
          <div className="space-y-10">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-foreground" />
              <div>
                <span className="font-serif text-foreground font-bold tracking-tight uppercase">Alumni Network</span>
              </div>
            </div>

            {/* Nav links */}
            <nav className="flex flex-col gap-2">
              {navigation.map(({ href, icon: Icon, label }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex items-center gap-4 px-4 py-3 text-sm font-medium transition-colors border",
                      active
                        ? "bg-muted border-border text-foreground font-bold"
                        : "border-transparent text-muted-foreground hover:bg-muted hover:border-border hover:text-foreground",
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="label-mono uppercase tracking-widest">{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User card at bottom */}
          <div className="border-t border-border pt-6 mt-6">
            <div className="flex items-center gap-4 mb-5">
              <Avatar className="size-10 rounded-none border border-border">
                <AvatarImage alt={user.name || user.email} src={user.avatarUrl || undefined} />
                <AvatarFallback className="rounded-none bg-background text-muted-foreground font-mono" name={user.name || user.email} />
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate label-mono font-bold text-foreground uppercase tracking-widest text-xs">
                  {user.name || "USER"}
                </p>
                <p className="truncate text-[0.65rem] text-muted-foreground font-mono">{user.email}</p>
              </div>
            </div>
            <button
              className="w-full ghost-border text-muted-foreground hover:text-destructive hover:border-destructive/50 text-xs py-3 flex items-center justify-center gap-2 transition-colors uppercase tracking-widest font-bold border border-transparent"
              onClick={handleSignOut}
              disabled={isPending}
            >
              <LogOut className="w-3.5 h-3.5" />
              {isPending ? "SIGNING OUT..." : "SIGN OUT"}
            </button>
          </div>
        </div>
      </aside>

      {/* ── MOBILE OVERLAY ── */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-md lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ── MOBILE DRAWER ── */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[280px] bg-card border-r border-border transform transition-transform duration-300 lg:hidden",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-foreground" />
                 <span className="font-serif text-foreground font-bold tracking-tight uppercase">Alumni Network</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex flex-col gap-2">
              {navigation.map(({ href, icon: Icon, label }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-4 px-4 py-3 text-sm transition-colors border",
                      active
                        ? "bg-muted border-border text-foreground font-bold"
                        : "border-transparent text-muted-foreground hover:bg-muted hover:border-border hover:text-foreground",
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="label-mono uppercase tracking-widest">{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="border-t border-border pt-6">
             <div className="mb-6 flex items-center gap-3">
               <Avatar className="size-8 rounded-none border border-border">
                 <AvatarImage alt={user.name || user.email} src={user.avatarUrl || undefined} />
                 <AvatarFallback className="rounded-none bg-background text-muted-foreground font-mono" name={user.name || user.email} />
               </Avatar>
               <div className="min-w-0 flex-1">
                 <p className="truncate label-mono font-bold text-foreground tracking-widest uppercase text-xs">
                   {user.name || "USER"}
                 </p>
                 <p className="truncate text-[0.65rem] text-muted-foreground font-mono">{user.email}</p>
               </div>
             </div>
            <button
              className="w-full ghost-border text-muted-foreground hover:text-destructive hover:border-destructive/50 text-xs py-3 flex items-center justify-center gap-2 transition-colors uppercase tracking-widest font-bold border border-transparent"
              onClick={handleSignOut}
              disabled={isPending}
            >
              <LogOut className="w-3.5 h-3.5" />
              {isPending ? "SIGNING OUT..." : "SIGN OUT"}
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-20 glass-header border-b border-border">
          <div className="px-4 py-6 md:px-8 lg:px-10">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="border border-border p-2 hover:bg-card lg:hidden text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Menu className="w-4 h-4" />
                </button>
              </div>
              <h1 className="headline-lg">
                {title}
              </h1>
              <p className="text-sm font-serif text-muted-foreground max-w-2xl leading-relaxed hidden md:block">
                {description}
              </p>
            </div>
          </div>

          {/* Mobile bottom nav */}
          <div className="flex border-t border-border lg:hidden bg-background">
            {navigation.map(({ href, icon: Icon, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex-1 flex flex-col items-center gap-1.5 py-3 text-[0.6rem] uppercase tracking-wider transition-colors border-r border-border last:border-r-0",
                    active
                      ? "bg-muted border-b-2 border-b-foreground font-bold text-foreground"
                      : "text-muted-foreground hover:bg-card hover:text-foreground",
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="label-mono">{label}</span>
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}
