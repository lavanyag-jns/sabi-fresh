"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  buildClearedSessionCookie,
  getSessionCookieName,
  revokeSession,
} from "@/lib/auth";

export async function logoutAction(): Promise<never> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  if (token) {
    await revokeSession(token);
  }
  cookieStore.set(buildClearedSessionCookie());
  redirect("/auth");
}
