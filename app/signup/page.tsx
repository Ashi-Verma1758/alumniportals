import { redirect } from "next/navigation";

import { SignupForm } from "@/components/auth/signup-form";
import { getOptionalUser } from "@/lib/auth";

export default async function SignupPage() {
  const { user } = await getOptionalUser();

  if (user) {
    redirect("/dashboard");
  }

  return <SignupForm />;
}
