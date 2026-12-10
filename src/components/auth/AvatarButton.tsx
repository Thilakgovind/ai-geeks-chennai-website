"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/lib/client-session";
import { currentInternalPath } from "@/lib/safe-redirect";

export function AvatarButton({
  hidden = false,
  inline = false,
}: {
  hidden?: boolean;
  inline?: boolean;
}) {
  const router = useRouter();
  const { data, status } = useSession();
  const authed = status === "authenticated";
  const image = authed ? data?.user?.image ?? null : null;

  function go() {
    if (authed) {
      router.push("/profile");
    } else {
      router.push(`/signin?callbackUrl=${encodeURIComponent(currentInternalPath("/"))}`);
    }
  }

  const baseClasses = `transition-opacity duration-200 ${
    hidden ? "opacity-0 [&_button]:pointer-events-none" : "opacity-100"
  }`;

  const wrapperClasses = inline
    ? `pointer-events-auto flex items-center ${baseClasses}`
    : `pointer-events-none fixed right-[max(calc(1rem+3.25rem),calc(env(safe-area-inset-right,0px)+3.25rem))] top-[max(1.75rem,calc(env(safe-area-inset-top,0px)+0.75rem))] z-50 sm:right-[max(calc(2rem+3.25rem),calc(env(safe-area-inset-right,0px)+3.25rem))] ${baseClasses}`;

  return (
    <div className={wrapperClasses}>
      <span className="glow-btn h-11 w-11 rounded-2xl" data-shape="box">
        <span className="glow-btn__corners" aria-hidden="true" />
        <button
          type="button"
          onClick={go}
          aria-label={authed ? "Your profile" : "Sign in"}
          className="glow-btn__surface pointer-events-auto flex h-11 w-11 items-center justify-center rounded-2xl"
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={data?.user?.name ?? "Profile"}
              className="h-7 w-7 rounded-full object-cover"
            />
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true" className="text-paper">
              <circle cx="12" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="2" />
              <path
                d="M5 20c1.4-3.6 4-5.2 7-5.2S17.6 16.4 19 20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </span>
    </div>
  );
}
