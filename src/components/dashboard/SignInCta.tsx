"use client";

import { signIn } from "next-auth/react";
import { LogIn } from "lucide-react";

export function SignInCta() {
  return (
    <button onClick={() => signIn("google", { callbackUrl: "/dashboard" })} className="btn-primary">
      <LogIn className="h-4 w-4" />
      Sign in with Google
    </button>
  );
}
