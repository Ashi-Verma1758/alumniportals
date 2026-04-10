import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AuthShell({
  badge,
  children,
  description,
  title,
}: {
  badge: string;
  children: React.ReactNode;
  description: string;
  title: string;
}) {
  return (
    <main className="relative mx-auto flex min-h-screen w-full bg-background text-foreground selection:bg-primary/20 selection:text-foreground">
      {/* Blueprint Grid Overlay */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage: "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
          backgroundSize: "6rem 6rem",
          backgroundPosition: "-1px -1px",
          color: "hsl(var(--primary))"
        }}
      />
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,240,255,0.03)_0%,transparent_100%)]" />
      
      <div className="flex w-full min-h-screen animate-reveal">
        {/* LEFT PANEL / BRAND */}
        <div className="hidden lg:flex w-[45%] bg-card border-r border-border/80 p-12 flex-col justify-between relative z-10 ghost-border shadow-[20px_0_40px_-20px_rgba(0,240,255,0.05)]">
          <div className="space-y-16">
            <Link href="/" className="group flex items-center gap-4 text-primary w-fit corner-brackets p-2 bg-primary/5 hover:bg-primary/10 transition-colors">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="label-mono font-bold tracking-widest text-[0.65rem] uppercase">Back to home</span>
            </Link>
            
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-px bg-primary" />
                <span className="label-mono text-primary font-bold tracking-widest uppercase">{badge}</span>
              </div>
              <h1 className="text-5xl font-serif text-foreground max-w-sm tracking-tight uppercase font-bold">
                {title}
              </h1>
              <p className="max-w-md text-muted-foreground text-sm font-serif leading-relaxed border-l-2 border-primary pl-6 py-2 uppercase tracking-wide">
                {description}
              </p>
            </div>
          </div>
          
          <div className="flex justify-between items-center border-t border-border pt-6 mt-12 text-[0.65rem] font-mono tracking-widest uppercase text-muted-foreground">
            <span className="label-mono font-bold">Secure sign-in</span>
            <div className="flex gap-2 items-center">
              <span>STATUS:</span>
              <div className="w-2 h-2 bg-primary animate-pulse" />
            </div>
          </div>
        </div>
        
        {/* RIGHT PANEL / FORM */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 relative z-10 bg-background/50">
          <div className="lg:hidden absolute top-6 left-6">
            <Link href="/" className="label-mono text-primary flex items-center gap-2 font-bold bg-card p-2 border border-border corner-brackets hover:bg-primary/5 transition-colors uppercase tracking-widest text-[0.65rem]">
               <ArrowLeft className="w-4 h-4" /> Back
            </Link>
          </div>
          
          <div className="w-full max-w-md bg-card p-8 lg:p-12 border border-border shadow-[0_0_40px_rgba(0,0,0,0.4)] corner-brackets relative">
            <div className="absolute top-0 right-0 w-2 h-full bg-primary/20" />
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
