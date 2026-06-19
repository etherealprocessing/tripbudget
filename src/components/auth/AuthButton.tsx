"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { LogIn, LayoutDashboard } from "lucide-react";

/** Auth-aware header control. Shows sign-in when logged out, avatar + dashboard when in. */
export function AuthButton() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className="h-9 w-24 animate-pulse rounded-full bg-line" />;
  }

  if (!session?.user) {
    return (
      <button onClick={() => signIn("google")} className="btn-ghost">
        <LogIn className="h-4 w-4" />
        Sign in
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/dashboard" className="btn-ghost hidden sm:inline-flex">
        <LayoutDashboard className="h-4 w-4" />
        Dashboard
      </Link>
      <button
        onClick={() => signOut()}
        className="flex items-center gap-2 rounded-full border border-line bg-card py-1 pl-1 pr-3 text-sm hover:border-jungle/40"
        title="Sign out"
      >
        {session.user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={session.user.image}
            alt=""
            className="h-7 w-7 rounded-full"
          />
        ) : (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-jungle text-xs font-semibold text-white">
            {(session.user.name || session.user.email || "?")
              .charAt(0)
              .toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-[8rem] truncate sm:inline">
          {session.user.name?.split(" ")[0] || "Account"}
        </span>
      </button>
    </div>
  );
}
