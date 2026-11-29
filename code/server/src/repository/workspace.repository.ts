import { and, desc, eq } from 'drizzle-orm';
import { db } from '../database/index';
import { workspace } from '../database/schema';
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
} from '../validator/workspace.validator';


//THis is just what the workspace is gonna have.
export const workspaceSelect = {
  id: workspace.id,
  title: workspace.title,
  description: workspace.description,
  icon: workspace.icon,
  defaultModel: workspace.defaultModel,
  createdAt: workspace.createdAt,
  updatedAt: workspace.updatedAt,
};

export type WorkspaceRecord = {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  defaultModel: string;
  createdAt: Date;
  updatedAt: Date;
};

export async function findWorkspacesByUserId(
  userId: string,
): Promise<WorkspaceRecord[]> {
  return db
    .select(workspaceSelect)
    .from(workspace)
    .where(eq(workspace.userId, userId))
    .orderBy(desc(workspace.updatedAt));
}

export async function findWorkspaceByIdAndUserId(
  workspaceId: string,
  userId: string,
): Promise<WorkspaceRecord | null> {
  const [result] = await db
    .select(workspaceSelect)
    .from(workspace)
    .where(and(eq(workspace.id, workspaceId), eq(workspace.userId, userId)))
    .limit(1);

  return result ?? null;
}

export async function createWorkspaceRecord(
  userId: string,
  data: CreateWorkspaceInput,
): Promise<WorkspaceRecord> {
  const [result] = await db
    .insert(workspace)
    .values({
      userId,
      ...data,
    })
    .returning(workspaceSelect);

  if (!result) {
    throw new Error('Failed to create workspace');
  }

  return result;
}

export async function updateWorkspaceRecord(
  workspaceId: string,
  data: UpdateWorkspaceInput,
): Promise<WorkspaceRecord | null> {
  const [result] = await db
    .update(workspace)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(workspace.id, workspaceId))
    .returning(workspaceSelect);

  return result ?? null;
}

export async function deleteWorkspaceRecord(workspaceId: string): Promise<void> {
  await db.delete(workspace).where(eq(workspace.id, workspaceId));
}
