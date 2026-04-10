import Link from "next/link";
import { Building2, GraduationCap, MessagesSquare } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatSkills } from "@/lib/utils";
import type { Profile } from "@/types";

export function ProfileCard({
  currentUserId,
  profile,
}: {
  currentUserId?: string | null;
  profile: Profile;
}) {
  const canMessage = currentUserId && currentUserId !== profile.id;

  return (
    <Card className="group h-full overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:border-foreground ghost-border rounded-none bg-card">
      <CardContent className="relative flex h-full flex-col gap-6 p-6">
        <div className="absolute inset-x-0 top-0 h-1 bg-border transition-all duration-300 group-hover:bg-foreground" />

        <div className="relative flex items-start gap-5">
          <Avatar className="size-16 rounded-none border border-border transition-all duration-300 group-hover:border-foreground">
            <AvatarImage alt={profile.name} src={profile.avatar_url || undefined} />
            <AvatarFallback className="rounded-none bg-background text-muted-foreground font-mono" name={profile.name} />
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="truncate font-serif text-2xl font-bold tracking-tight text-foreground">
                {profile.name || "Unknown"}
              </h3>
              {profile.batch ? <Badge variant="secondary" className="rounded-none font-mono">Class of {profile.batch}</Badge> : null}
            </div>
            <p className="mt-1 truncate text-xs font-mono text-muted-foreground uppercase">{profile.email}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {profile.company ? (
                <span className="inline-flex items-center gap-2">
                  <Building2 className="size-3.5 text-foreground" />
                  {profile.company}
                </span>
              ) : null}
              {profile.batch ? (
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="size-3.5 text-foreground" />
                  Alumni Network
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="border border-border bg-background/50 p-4 corner-brackets">
          <p className="text-sm font-serif leading-relaxed text-muted-foreground">
            {profile.bio ||
              "No bio provided."}
          </p>
        </div>

        <div className="space-y-4">
          <p className="label-mono text-muted-foreground font-bold uppercase tracking-widest">Top Skills</p>
          <div className="flex flex-wrap gap-2">
            {profile.skills.slice(0, 5).map((skill) => (
              <Badge key={skill} className="rounded-none border-border bg-transparent hover:bg-border/30 text-foreground font-mono">{skill}</Badge>
            ))}
            {profile.skills.length === 0 ? (
              <Badge variant="outline" className="rounded-none border-border font-mono">No skills added.</Badge>
            ) : null}
          </div>
          {profile.skills.length > 0 ? (
            <p className="text-xs font-serif leading-relaxed text-muted-foreground">
              {formatSkills(profile.skills)}
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex flex-wrap gap-3 pt-4 border-t border-border">
          <Button asChild className="min-w-[9rem] flex-1 rounded-none border-border font-mono text-xs hover:border-foreground hover:text-foreground transition-all uppercase tracking-widest" variant="outline">
            <Link href={`/profile/${profile.id}`}>View Profile</Link>
          </Button>
          {canMessage ? (
            <Button asChild className="min-w-[9rem] flex-1 rounded-none bg-foreground text-background font-mono text-xs hover:bg-foreground/80 transition-all uppercase tracking-widest">
              <Link
                href={`/messages?peer=${profile.id}&name=${encodeURIComponent(profile.name)}`}
              >
                <MessagesSquare className="size-4 mr-2" />
                Message
              </Link>
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
