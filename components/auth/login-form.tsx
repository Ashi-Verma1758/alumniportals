"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AuthShell } from "@/components/auth/auth-shell";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validations";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword(values);

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Welcome back.");
      router.replace(nextPath || "/dashboard");
      router.refresh();
    });
  });

  async function handleGoogleLogin() {
    const supabase = createBrowserSupabaseClient();
    const redirectTo = new URL("/api/auth/callback", window.location.origin);

    if (nextPath) {
      redirectTo.searchParams.set("next", nextPath);
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo.toString() },
    });

    if (error) {
      toast.error(error.message);
    }
  }

  return (
    <AuthShell
      badge="Sign In"
      title="Welcome Back"
      description="Sign in to your alumni account to see profiles, messages, and events."
    >
      <div className="w-full flex flex-col gap-8 animate-reveal delay-200">
        <div className="flex justify-between items-baseline border-b border-border pb-4">
          <h2 className="text-3xl font-serif text-foreground font-bold tracking-tight">Sign In</h2>
          <ShieldCheck className="w-6 h-6 text-foreground" />
        </div>
        
        <button
          onClick={handleGoogleLogin}
          className="w-full border border-border bg-card hover:bg-border/30 text-foreground px-6 py-4 flex items-center justify-center gap-3 transition-colors relative corner-brackets"
        >
          <span className="label-mono font-bold tracking-widest text-foreground uppercase">Continue with Google</span>
        </button>

        <div className="flex items-center gap-4 text-muted-foreground w-full">
          <span className="flex-1 h-px bg-border" />
          <span className="label-mono text-[0.65rem] font-bold tracking-widest text-muted-foreground uppercase">Or continue with email</span>
          <span className="flex-1 h-px bg-border" />
        </div>

        <form className="space-y-8" onSubmit={onSubmit}>
          <div className="flex flex-col gap-3">
            <label className="label-mono text-muted-foreground flex items-center gap-2 font-bold uppercase tracking-widest" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              disabled={isPending}
              className="w-full bg-transparent border-0 border-b-2 border-border focus:outline-none focus:border-foreground focus:ring-0 px-0 py-2 text-foreground font-mono placeholder:text-muted-foreground/50 transition-colors rounded-none"
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p className="label-mono font-bold text-destructive mt-2">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <label className="label-mono text-muted-foreground flex items-center gap-2 font-bold uppercase tracking-widest" htmlFor="password">
               Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢"
              disabled={isPending}
              className="w-full bg-transparent border-0 border-b-2 border-border focus:outline-none focus:border-foreground focus:ring-0 px-0 py-2 text-foreground placeholder:text-muted-foreground/50 transition-colors rounded-none"
              {...form.register("password")}
            />
            {form.formState.errors.password && (
              <p className="label-mono font-bold text-destructive mt-2">{form.formState.errors.password.message}</p>
            )}
          </div>

          <button
            disabled={isPending}
            type="submit"
            className="w-full group bg-foreground text-background border border-foreground px-6 py-5 flex items-center justify-center gap-3 hover:bg-foreground/80 transition-colors disabled:opacity-50 mt-4 cursor-pointer rounded-none uppercase tracking-widest"
          >
            <span className="label-mono font-bold">{isPending ? "Signing in..." : "Sign In"}</span>
            {!isPending && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        <p className="text-xs font-serif text-muted-foreground mt-4 bg-background p-4 border-l-4 border-foreground corner-brackets">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-foreground font-bold border-b border-foreground/50 pb-0 hover:border-foreground transition-colors uppercase label-mono tracking-widest ml-1">
            Sign up here
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
