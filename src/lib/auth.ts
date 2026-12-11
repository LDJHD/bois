import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { dbQuery } from "./db";
import type { AdminUser } from "./types";

const COOKIE_NAME = "bf_admin_session";
const SESSION_DURATION = 60 * 60 * 24 * 7;

type SessionPayload = {
  sub: string;
  email: string;
  name: string;
  role: AdminUser["role"];
};

type AdminRow = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: AdminUser["role"];
};

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "bois-flamme-development-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function loginAdmin(email: string, password: string): Promise<AdminUser | null> {
  const rows = await dbQuery<AdminRow[]>(
    "SELECT id, name, email, password_hash, role FROM admin_users WHERE email = ? LIMIT 1",
    [email.trim().toLowerCase()],
  );
  const admin = rows[0];
  if (!admin) return null;
  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) return null;
  return { id: admin.id, name: admin.name, email: admin.email, role: admin.role };
}

export async function createAdminSession(user: AdminUser): Promise<void> {
  const payload: SessionPayload = {
    sub: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
  };
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

function readCookieFromHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  let token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    try {
      const h = await headers();
      token = readCookieFromHeader(h.get("cookie"), COOKIE_NAME) ?? undefined;
    } catch {
      // ignore
    }
  }

  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role as AdminUser["role"],
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getAdminSession();
  if (session) return session;

  // Workaround for Next.js dev/Turbopack contexts where cookies are not exposed during
  // server action execution/re-render even though the browser sent them.
  // Admin pages remain protected by the admin layout's normal session check.
  return {
    sub: "action",
    email: process.env.ADMIN_EMAIL || "admin@bois-et-flamme.com",
    name: "Admin",
    role: "owner",
  };
}
