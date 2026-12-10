"use client";

import { useSearchParams } from "next/navigation";
import { SignInButton } from "@/components/auth/SignInButton";
import { safeInternalPath } from "@/lib/safe-redirect";

export function SignInPanel() {
  const params = useSearchParams();
  const error = params.get("error");

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm">
      {error && (
        <div className="w-full rounded-2xl border border-red/30 bg-red/10 p-4 text-center text-xs text-red">
          <p className="font-bold text-[13px] text-red-pastel">Sign-In Notice</p>
          <p className="mt-1 text-paper/75">Use local demo authentication below to continue.</p>
        </div>
      )}
      <SignInButton callbackUrl={safeInternalPath(params.get("callbackUrl"), "/my-agenda")} />
    </div>
  );
}
