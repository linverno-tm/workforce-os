import { getDb } from "@/lib/db";
import type { ManagerRow } from "@/lib/db/types";

export async function findManagerByEmail(
  email: string
): Promise<ManagerRow | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM managers WHERE email = ?")
    .bind(email.toLowerCase().trim())
    .first<ManagerRow>();
  return row ?? null;
}

export async function findManagerById(
  id: string
): Promise<ManagerRow | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM managers WHERE id = ?")
    .bind(id)
    .first<ManagerRow>();
  return row ?? null;
}

export async function createManager(params: {
  email: string;
  passwordHash: string;
  organizationName: string;
}): Promise<ManagerRow> {
  const db = await getDb();
  const id = crypto.randomUUID();
  const email = params.email.toLowerCase().trim();
  await db
    .prepare(
      `INSERT INTO managers (id, email, password_hash, organization_name)
       VALUES (?, ?, ?, ?)`
    )
    .bind(id, email, params.passwordHash, params.organizationName)
    .run();
  const created = await findManagerById(id);
  if (!created) throw new Error("Manager yaratishda xatolik");
  return created;
}

export async function updateWorkStartTime(
  managerId: string,
  workStartTime: string
): Promise<void> {
  const db = await getDb();
  await db
    .prepare("UPDATE managers SET work_start_time = ? WHERE id = ?")
    .bind(workStartTime, managerId)
    .run();
}
