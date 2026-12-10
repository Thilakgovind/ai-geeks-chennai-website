"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "@/lib/client-session";
import { GlowButton } from "@/components/GlowButton";
import { safeInternalPath } from "@/lib/safe-redirect";

export function SignInButton({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const { status } = useSession();
  const target = safeInternalPath(callbackUrl, "/");
  const [name, setName] = useState("Aarav Menon");
  const [email, setEmail] = useState("builder@aigeeks.community");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "authenticated") router.replace(target);
  }, [status, target, router]);

  async function handleDemoSignIn(role: "builder" | "organiser", custom = false) {
    setSubmitting(true);
    try {
      await signIn("local", {
        callbackUrl: target,
        role,
        ...(custom ? { name, email } : {}),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="w-full rounded-2xl border border-paper/15 bg-surface p-5 text-left">
        <p className="text-xs font-mono uppercase tracking-wider text-blue-pastel">
          Local Demo Session · Zero Config
        </p>
        <p className="mt-1.5 text-sm text-paper/75">
          Sign in locally to bookmark agenda talks, link sample passes, and publish mini-game scores.
        </p>
        <div className="mt-4 space-y-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your display name"
            className="w-full rounded-xl border border-paper/15 bg-ink px-3.5 py-2 text-sm text-paper focus:border-blue-pastel focus:outline-none"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="builder@aigeeks.community"
            className="w-full rounded-xl border border-paper/15 bg-ink px-3.5 py-2 text-sm text-paper focus:border-blue-pastel focus:outline-none"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleDemoSignIn("builder", true)}
            className="rounded-xl bg-blue px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {submitting ? "Signing in…" : "Continue as Builder"}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleDemoSignIn("organiser", false)}
            className="rounded-xl border border-paper/20 px-3.5 py-2 text-xs font-medium text-paper/85 transition hover:border-paper/45 hover:text-paper disabled:opacity-50"
          >
            Organiser Demo
          </button>
        </div>
      </div>

      <GlowButton
        onClick={() => void handleDemoSignIn("builder", false)}
        shape="pill"
        size="lg"
      >
        Quick Demo Sign-In →
      </GlowButton>
    </div>
  );
}
