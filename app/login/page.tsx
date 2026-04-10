import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getOptionalUser } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { user } = await getOptionalUser();

  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;

  return <LoginForm nextPath={params.next} />;
}
