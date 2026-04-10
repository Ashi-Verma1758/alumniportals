"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  Camera,
  GraduationCap,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiFetch } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { toSkillArray } from "@/lib/utils";
import { profileFormSchema } from "@/lib/validations";
import type { Profile } from "@/types";

type ProfileFormValues = z.infer<typeof profileFormSchema>;

function profileToFormValues(profile: Profile): ProfileFormValues {
  return {
    name: profile.name || "",
    email: profile.email || "",
    batch: profile.batch ? String(profile.batch) : "",
    company: profile.company || "",
    skills: profile.skills.join(", "),
    bio: profile.bio || "",
  };
}

export function ProfileForm({
  currentUserId,
  initialProfile,
}: {
  currentUserId: string;
  initialProfile: Profile;
}) {
  const queryClient = useQueryClient();
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatar_url || "");
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: profileToFormValues(initialProfile),
  });

  const profileQuery = useQuery({
    queryKey: queryKeys.meProfile,
    queryFn: () => apiFetch<{ profile: Profile }>("/api/profiles/me"),
    initialData: { profile: initialProfile },
  });

  const profile = profileQuery.data.profile;

  useEffect(() => {
    form.reset(profileToFormValues(profile));
    setAvatarUrl(profile.avatar_url || "");
  }, [form, profile]);

  const saveMutation = useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      return apiFetch<{ profile: Profile }>("/api/profiles/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          batch: values.batch ? Number(values.batch) : null,
          company: values.company || null,
          bio: values.bio || null,
          skills: toSkillArray(values.skills),
          avatar_url: avatarUrl || null,
        }),
      });
    },
    onSuccess: ({ profile }) => {
      queryClient.setQueryData(queryKeys.meProfile, { profile });
      toast.success("Profile saved.");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const supportedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
    if (!supportedTypes.has(file.type)) {
      toast.error("Use a PNG, JPG, or WebP image.");
      return;
    }
    if (file.size > 1_048_576) {
      toast.error("Avatar must be under 1 MB.");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${currentUserId}/${crypto.randomUUID()}.${extension}`;
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.storage.from("avatars").upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
      });
      if (error) throw error;

      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      setAvatarUrl(data.publicUrl);
      toast.success("Avatar uploaded. Save the profile to persist it.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Avatar upload failed.";
      toast.error(message);
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  const profileCompleteness = useMemo(() => {
    const populatedFields = [
      profile.name,
      profile.email,
      profile.batch,
      profile.company,
      profile.bio,
      profile.skills.length > 0,
      avatarUrl,
    ].filter(Boolean).length;
    return Math.round((populatedFields / 7) * 100);
  }, [avatarUrl, profile.batch, profile.bio, profile.company, profile.email, profile.name, profile.skills.length]);

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr] items-start">
      {/* â”€â”€ LEFT: Profile preview â”€â”€ */}
      <div className="border border-border bg-card lg:sticky lg:top-28">
        <div className="p-6 border-b border-border bg-muted">
          <span className="label-mono text-foreground font-bold tracking-widest uppercase">PREVIEW</span>
        </div>
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4">
            <Avatar className="size-14 border border-border">
              <AvatarImage alt={profile.name} src={avatarUrl || undefined} />
              <AvatarFallback name={profile.name} />
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold text-foreground truncate">{profile.name || "Alumni"}</p>
              <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {profile.batch && (
              <span className="text-[0.6rem] font-bold uppercase tracking-wider border border-border text-muted-foreground px-2 py-0.5">
                Batch {profile.batch}
              </span>
            )}
            {profile.company && (
              <span className="text-[0.6rem] font-bold uppercase tracking-wider border border-foreground text-foreground px-2 py-0.5">
                {profile.company}
              </span>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-muted-foreground font-medium uppercase tracking-widest text-[0.6rem]">Completeness</span>
              <span className="font-bold text-foreground text-[0.7rem]">{profileCompleteness}%</span>
            </div>
            <div className="h-1 bg-border">
              <div className="h-full bg-foreground transition-all" style={{ width: `${profileCompleteness}%` }} />
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-muted-foreground border border-border bg-muted p-3">
            <ShieldCheck className="w-3.5 h-3.5 mt-0.5 text-foreground shrink-0" />
            <span>Edits are locked to your account via RLS policies.</span>
          </div>

          <Link
            href={`/profile/${currentUserId}`}
            className="block w-full border border-foreground bg-foreground text-background text-center text-xs font-bold uppercase tracking-wider py-2.5 hover:bg-foreground/80 transition-colors"
          >
            View public profile
          </Link>
        </div>
      </div>

      {/* â”€â”€ RIGHT: Form â”€â”€ */}
      <div className="border border-border bg-card">
        <div className="p-6 border-b border-border bg-muted">
          <span className="label-mono text-foreground font-bold uppercase tracking-widest">EDIT PROFILE</span>
          <p className="text-xs text-muted-foreground mt-1">Keep your profile current so peers can discover you.</p>
        </div>

        <div className="p-6 space-y-8">
          {profileQuery.isError && (
            <div className="border border-destructive bg-destructive/10 p-3 text-xs text-destructive font-bold">
              {profileQuery.error.message}
            </div>
          )}

          {/* Avatar upload */}
          <div className="flex items-center justify-between gap-4 border border-border bg-muted p-4">
            <div className="flex items-center gap-3">
              <Camera className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-semibold text-foreground">Profile photo</p>
                <p className="text-[0.65rem] text-muted-foreground">PNG, JPG, or WebP Â· Max 1 MB</p>
              </div>
            </div>
            <label className="cursor-pointer border border-border bg-background px-4 py-2 text-[0.65rem] font-bold uppercase tracking-wider hover:bg-muted transition-colors flex items-center gap-2 shrink-0">
              {isUploadingAvatar ? <LoaderCircle className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
              {isUploadingAvatar ? "Uploading..." : "Upload"}
              <input className="hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarChange} />
            </label>
          </div>

          <form className="space-y-6" onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}>
            {/* Identity */}
            <fieldset className="space-y-4">
              <legend className="label-mono text-foreground font-bold mb-3 uppercase tracking-widest">PUBLIC IDENTITY</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="name">Name</label>
                  <input id="name" className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors" {...form.register("name")} />
                  {form.formState.errors.name && <p className="text-[0.65rem] text-destructive font-bold">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="email">Email</label>
                  <input id="email" type="email" className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors" {...form.register("email")} />
                  {form.formState.errors.email ? (
                    <p className="text-[0.65rem] text-destructive font-bold">{form.formState.errors.email.message}</p>
                  ) : (
                    <p className="text-[0.6rem] text-muted-foreground">Changing your email may require you to confirm the new address.</p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Career */}
            <fieldset className="space-y-4 border-t border-border pt-6">
              <legend className="label-mono text-foreground font-bold mb-3 uppercase tracking-widest">CAREER & SKILLS</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="company">Company</label>
                  <input id="company" placeholder="Atlas Labs" className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground" {...form.register("company")} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="batch">Class Year</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input id="batch" inputMode="numeric" placeholder="2016" className="w-full border-0 border-b-2 border-border bg-transparent pl-6 pr-0 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground" {...form.register("batch")} />
                  </div>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="skills">Areas of Expertise</label>
                  <input id="skills" placeholder="Product strategy, React, Hiring" className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground" {...form.register("skills")} />
                  <p className="text-[0.6rem] text-muted-foreground">Separate with commas.</p>
                </div>
              </div>
            </fieldset>

            {/* Bio */}
            <fieldset className="space-y-4 border-t border-border pt-6">
              <legend className="label-mono text-foreground font-bold mb-3 uppercase tracking-widest">BIOGRAPHY</legend>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground" htmlFor="bio">Summary</label>
                <textarea
                  id="bio"
                  placeholder="Share what you do, what you can help with, and what you're looking for."
                  className="w-full min-h-[100px] resize-y border border-border bg-muted/50 px-4 py-3 text-sm text-foreground outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50 font-serif"
                  {...form.register("bio")}
                />
                {form.formState.errors.bio ? (
                  <p className="text-[0.65rem] text-destructive font-bold">{form.formState.errors.bio.message}</p>
                ) : (
                  <p className="text-[0.6rem] text-muted-foreground">A short, specific bio performs better.</p>
                )}
              </div>
            </fieldset>

            <div className="flex justify-end pt-4 border-t border-border">
              <button
                disabled={saveMutation.isPending}
                type="submit"
                className="bg-foreground text-background px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-foreground/80 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {saveMutation.isPending ? "Saving..." : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
