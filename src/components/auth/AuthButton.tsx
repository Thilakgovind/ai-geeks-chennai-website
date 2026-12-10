import Link from "next/link";

export function AuthButton({ variant }: { variant: "pill" | "menu" }) {
  if (variant === "menu") {
    return (
      <Link href="/profile" className="text-paper/90 hover:text-paper">
        My profile →
      </Link>
    );
  }

  return (
    <Link
      href="/profile"
      className="block rounded-full px-3 py-1.5 text-sm text-paper/70 transition-colors hover:bg-paper/5 hover:text-paper"
    >
      My profile
    </Link>
  );
}
