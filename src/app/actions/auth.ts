"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createManager, findManagerByEmail } from "@/lib/db/managers";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  clearSessionCookie,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth/session";

export interface AuthFormState {
  error?: string;
}

const registerSchema = z.object({
  email: z.string().email("Email noto'g'ri formatda"),
  password: z.string().min(8, "Parol kamida 8 belgidan iborat bo'lishi kerak"),
  organizationName: z
    .string()
    .trim()
    .min(2, "Tashkilot nomini kiriting"),
});

export async function registerManager(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    organizationName: formData.get("organizationName"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ma'lumotlar noto'g'ri" };
  }

  const existing = await findManagerByEmail(parsed.data.email);
  if (existing) {
    return { error: "Bu email bilan menejer allaqachon ro'yxatdan o'tgan" };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const manager = await createManager({
    email: parsed.data.email,
    passwordHash,
    organizationName: parsed.data.organizationName,
  });

  const token = await createSessionToken({
    managerId: manager.id,
    email: manager.email,
  });
  await setSessionCookie(token);
  redirect("/dashboard");
}

const loginSchema = z.object({
  email: z.string().email("Email noto'g'ri formatda"),
  password: z.string().min(1, "Parolni kiriting"),
});

export async function loginManager(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ma'lumotlar noto'g'ri" };
  }

  const manager = await findManagerByEmail(parsed.data.email);
  if (!manager) {
    return { error: "Email yoki parol noto'g'ri" };
  }

  const valid = await verifyPassword(parsed.data.password, manager.password_hash);
  if (!valid) {
    return { error: "Email yoki parol noto'g'ri" };
  }

  const token = await createSessionToken({
    managerId: manager.id,
    email: manager.email,
  });
  await setSessionCookie(token);
  redirect("/dashboard");
}

export async function logoutManager(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
