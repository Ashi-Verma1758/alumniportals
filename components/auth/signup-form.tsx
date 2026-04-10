"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AuthShell } from "@/components/auth/auth-shell";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { signupSchema } from "@/lib/validations";

export function SignupForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [emailSent, setEmailSent] = useState<string | null>(null);
  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const supabase = createBrowserSupabaseClient();
      const redirectTo = new URL("/api/auth/callback", window.location.origin).toString();
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: { name: values.name },
          emailRedirectTo: redirectTo,
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      if (data.session) {
        toast.success("Account created.");
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setEmailSent(values.email);
      toast.success("Check your inbox to confirm your account.");
    });
  });

  async function handleGoogleSignup() {
    const supabase = createBrowserSupabaseClient();
    const redirectTo = new URL("/api/auth/callback", window.location.origin).toString();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) {
      toast.error(error.message);
    }
  }

  return (
    <AuthShell
      badge="Sign Up"
      title="Create Account"
      description="Create your alumni account to connect with classmates, find mentors, and join events."
    >
      <div className="w-full flex flex-col gap-8 animate-reveal delay-200">
        <div className="flex justify-between items-baseline border-b border-border pb-4">
          <h2 className="text-3xl font-serif text-foreground font-bold tracking-tight">Create your account</h2>
          <Sparkles className="w-6 h-6 text-foreground" />
        </div>
        
        <button
          onClick={handleGoogleSignup}
          className="w-full border border-border bg-card hover:bg-border/30 text-foreground px-6 py-4 flex items-center justify-center gap-3 transition-colors relative corner-brackets"
        >
          <span className="label-mono font-bold tracking-widest text-foreground uppercase">Continue with Google</span>
        </button>

        <div className="flex items-center gap-4 text-muted-foreground w-full">
          <span className="flex-1 h-px bg-border" />
          <span className="label-mono text-[0.65rem] font-bold tracking-widest uppercase">Or sign up with email</span>
          <span className="flex-1 h-px bg-border" />
        </div>

        <form className="space-y-8" onSubmit={onSubmit}>
          <div className="flex flex-col gap-3">
            <label className="label-mono text-muted-foreground flex items-center gap-2 font-bold uppercase tracking-widest" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              placeholder="e.g. Jane Doe"
              disabled={isPending}
              className="w-full bg-transparent border-0 border-b-2 border-border focus:outline-none focus:border-foreground focus:ring-0 px-0 py-2 text-foreground placeholder:text-muted-foreground/50 transition-colors uppercase font-mono tracking-widest text-sm rounded-none"
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="label-mono font-bold text-destructive mt-2">{form.formState.errors.name.message}</p>
            )}
          </div>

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
            <label className="label-mono text-muted-foreground flex items-center justify-between gap-2 font-bold uppercase tracking-widest" htmlFor="password">
              <div className="flex items-center gap-2">Password</div>
              <span className="text-muted-foreground text-[0.65rem] tracking-widest uppercase">Min 8 chars</span>
            </label>
            <input
              id="password"
              type="password"
              placeholder="ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢"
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
            className="w-full group bg-foreground text-background border border-foreground px-6 py-5 flex items-center justify-center gap-3 hover:bg-foreground/80 transition-colors disabled:opacity-50 mt-4 cursor-pointer rounded-none"
          >
            <span className="label-mono font-bold tracking-widest uppercase">{isPending ? "Creating Account..." : "Create Account"}</span>
            {!isPending && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        {emailSent && (
          <div className="bg-background p-4 text-foreground border-l-4 border-foreground text-sm animate-reveal delay-100 corner-brackets mt-4 shadow-sm">
            <span className="label-mono text-foreground block mb-2 font-bold tracking-widest uppercase">CHECK YOUR EMAIL</span>
            Open <span className="font-semibold text-foreground">{emailSent}</span> to finish setting up your account.
          </div>
        )}

        <p className="text-xs font-serif text-muted-foreground mt-4 bg-background p-4 border-l-4 border-foreground corner-brackets">
          Already have an account?{" "}
          <Link href="/login" className="text-foreground font-bold border-b border-foreground/50 pb-0 hover:border-foreground transition-colors uppercase label-mono tracking-widest ml-1">
            Sign In
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
