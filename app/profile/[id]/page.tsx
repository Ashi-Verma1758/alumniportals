import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  GraduationCap,
  Mail,
  MessagesSquare,
  Search,
} from "lucide-react";
import { notFound } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOptionalUser } from "@/lib/auth";
import { getProfileById } from "@/lib/server-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await getOptionalUser();
  const profile = await getProfileById(supabase, id);

  if (!profile) {
    return { title: "Profile not found" };
  }

  return {
    title: `${profile.name || "Alumni"} - Profile`,
    description: profile.bio || `View ${profile.name}'s alumni profile on Alumni Bridge.`,
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { supabase, user }] = await Promise.all([params, getOptionalUser()]);
  const profile = await getProfileById(supabase, id);

  if (!profile) {
    notFound();
  }

  const isOwnProfile = user?.id === profile.id;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col px-4 py-8 md:px-8 lg:px-12 lg:py-16">
        <div className="flex animate-reveal items-center justify-between border-b border-border pb-6">
          <div className="label-mono flex items-center gap-3 text-muted-foreground uppercase tracking-widest">
            <span className="inline-block size-1.5 bg-foreground" />
            Alumni Directory
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild variant="outline" className="rounded-none border-border text-xs uppercase tracking-widest transition-colors hover:bg-border/30">
                <Link href="/search">
                  <ArrowLeft className="mr-2 size-4" />
                  Back to Directory
                </Link>
              </Button>
            ) : (
              <Button asChild variant="default" className="rounded-none bg-foreground text-xs uppercase tracking-widest text-background transition-colors hover:bg-foreground/80">
                <Link href={`/login?next=/profile/${profile.id}`}>
                  <Search className="mr-2 size-4" />
                  Sign in to Connect
                </Link>
              </Button>
            )}
          </div>
        </div>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1fr_360px] xl:gap-24">
          <div className="animate-reveal delay-100 space-y-10">
            <div className="flex flex-col gap-8 md:flex-row md:items-end">
              <Avatar className="size-32 shrink-0 rounded-none border border-border sm:size-40">
                <AvatarImage alt={profile.name} src={profile.avatar_url || undefined} className="rounded-none object-cover grayscale" />
                <AvatarFallback className="rounded-none bg-muted font-serif text-2xl text-foreground" name={profile.name} />
              </Avatar>
              <div className="flex-1 space-y-4">
                <Badge variant="outline" className="rounded-none border-border bg-card font-mono uppercase tracking-widest text-foreground">
                  Public Profile
                </Badge>
                <h1 className="font-serif text-5xl font-bold tracking-tight text-foreground md:text-6xl">
                  {profile.name || "Unnamed Alumni"}
                </h1>
                <div className="flex flex-wrap gap-2 pt-2">
                  {profile.batch && <Badge variant="secondary" className="rounded-none bg-muted font-mono">Class of {profile.batch}</Badge>}
                  {profile.company && <Badge variant="secondary" className="rounded-none bg-muted font-mono">{profile.company}</Badge>}
                </div>
              </div>
            </div>

            <div className="ghost-border border-l-4 border-l-foreground bg-card p-6">
              <p className="label-mono mb-4 border-b border-border pb-2 font-bold uppercase tracking-widest text-muted-foreground">Biography</p>
              <p className="font-serif text-lg leading-relaxed text-foreground">
                {profile.bio || "No bio has been added yet."}
              </p>
            </div>

            <div className="ghost-border bg-card p-6">
              <p className="label-mono mb-6 border-b border-border pb-2 font-bold uppercase tracking-widest text-muted-foreground">Skills</p>
              <div className="flex flex-wrap gap-2">
                {profile.skills.length > 0 ? (
                  profile.skills.map((skill) => (
                    <Badge key={skill} variant="default" className="whitespace-nowrap rounded-none border border-border bg-muted font-mono text-foreground hover:bg-border/50">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <span className="label-mono text-muted-foreground">No skills added yet.</span>
                )}
              </div>
            </div>
          </div>

          <div className="animate-reveal delay-200 flex flex-col gap-8 md:sticky md:top-12">
            <div className="ghost-border bg-card p-6">
              <p className="label-mono mb-6 border-b border-border pb-2 font-bold uppercase tracking-widest text-muted-foreground">Profile Details</p>
              <div className="space-y-6">
                <div>
                  <p className="label-mono text-xs uppercase tracking-widest text-muted-foreground">Company</p>
                  <p className="mt-2 inline-flex items-center gap-2 text-base font-semibold text-foreground">
                    <Building2 className="size-4" />
                    {profile.company || "Unspecified"}
                  </p>
                </div>
                <div>
                  <p className="label-mono text-xs uppercase tracking-widest text-muted-foreground">Class Of</p>
                  <p className="mt-2 inline-flex items-center gap-2 text-base font-semibold text-foreground">
                    <GraduationCap className="size-4" />
                    {profile.batch || "Unspecified"}
                  </p>
                </div>
                <div>
                  <p className="label-mono text-xs uppercase tracking-widest text-muted-foreground">Email Address</p>
                  <p className="mt-2 inline-flex items-center gap-2 text-base font-semibold text-foreground">
                    <Mail className="size-4" />
                    <span className="truncate">{profile.email}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-foreground bg-foreground p-6 text-background">
              <p className="label-mono mb-4 border-b border-background/20 pb-2 font-bold uppercase tracking-widest text-background/70">Connect</p>
              <p className="mb-6 font-serif text-sm leading-relaxed opacity-90">
                When you reach out, mention what you have in common and keep your message clear and specific.
              </p>
              <div className="flex flex-col gap-3">
                {isOwnProfile ? (
                  <Button asChild variant="secondary" className="w-full rounded-none bg-background font-bold uppercase tracking-widest text-foreground hover:bg-muted">
                    <Link href="/dashboard">Edit Profile</Link>
                  </Button>
                ) : null}
                {user && !isOwnProfile ? (
                  <Button asChild variant="secondary" className="w-full rounded-none bg-background font-bold uppercase tracking-widest text-foreground hover:bg-muted">
                    <Link
                      href={{
                        pathname: "/messages",
                        query: { peer: profile.id, name: profile.name },
                      }}
                    >
                      <MessagesSquare className="mr-2 size-4" />
                      Message
                    </Link>
                  </Button>
                ) : null}
                <Button asChild variant="outline" className="w-full rounded-none border-background/30 bg-transparent font-bold uppercase tracking-widest text-background transition-colors hover:bg-background hover:text-foreground">
                  <Link href={user ? "/search" : `/login?next=/profile/${profile.id}`}>
                    <Search className="mr-2 size-4" />
                    {user ? "Back to Search" : "Sign In"}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
