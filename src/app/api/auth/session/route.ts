import { cookies } from "next/headers";
import { AUTH_COOKIE, auth, signInLocal } from "@/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  return Response.json(session ?? { user: null });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    action?: string;
    email?: string;
    name?: string;
    role?: "builder" | "organiser";
  } | null;

  const store = await cookies();

  if (body?.action === "signout") {
    store.delete(AUTH_COOKIE);
    return Response.json({ ok: true, user: null });
  }

  const user = await signInLocal({
    email: body?.email,
    name: body?.name,
    role: body?.role,
  });

  store.set(AUTH_COOKIE, user.id, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });

  return Response.json({
    ok: true,
    user: {
      uid: user.id,
      name: user.display_name || user.name,
      email: user.email,
      image: user.image,
    },
  });
}
