"use client";

import { signOut } from "@/lib/client-session";
import { GlowButton } from "@/components/GlowButton";

export function SignOutButton() {
  return (
    <GlowButton
      onClick={() => {
        void signOut({ callbackUrl: "/" });
      }}
      shape="pill"
      size="md"
    >
      Sign out
    </GlowButton>
  );
}
