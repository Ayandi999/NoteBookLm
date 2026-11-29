import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ==========================================
// Enums
// ==========================================

export const sourceTypeEnum = pgEnum('source_type', [
  'PDF',
  'WEBSITE',
  'YOUTUBE',
  'TEXT',
  'MARKDOWN',
]);

export const sourceStatusEnum = pgEnum('source_status', [
  'PENDING',
  'PROCESSING',
  'READY',
  'FAILED',
]);

export const messageRoleEnum = pgEnum('message_role', [
  'USER',
  'ASSISTANT',
]);

export const artifactTypeEnum = pgEnum('artifact_type', [
  'SUMMARY',
  'TAKEAWAYS',
  'FLASHCARDS',
  'QUIZ',
  'MINDMAP',
  'REPORT',
]);

export const artifactStatusEnum = pgEnum('artifact_status', [
  'PENDING',
  'PROCESSING',
  'READY',
  'FAILED',
]);

// ==========================================
// Better Auth Tables
// ==========================================

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at').notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (table) => [
    index('session_user_id_idx').on(table.userId),
  ]
);

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('account_user_id_idx').on(table.userId),
  ]
);

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('verification_identifier_idx').on(table.identifier),
  ]
);

// ==========================================
// Application Schema (Workspace, Sources, Conversations, Artifacts)
// ==========================================

export const workspace = pgTable(
  'workspace',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    icon: text('icon'),
    defaultModel: text('default_model').default('gpt-4o-mini').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('workspace_user_id_idx').on(table.userId),
  ]
);

export const source = pgTable(
  'source',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    workspaceId: text('workspace_id')
      .notNull()
      .references(() => workspace.id, { onDelete: 'cascade' }),
    type: sourceTypeEnum('type').notNull(),
    title: text('title').notNull(),
    content: text('content'),
    url: text('url'),
    status: sourceStatusEnum('status').default('PENDING').notNull(),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('source_workspace_id_idx').on(table.workspaceId),
    index('source_workspace_id_type_idx').on(table.workspaceId, table.type),
    index('source_workspace_id_status_idx').on(table.workspaceId, table.status),
  ]
);

export const sourceChunk = pgTable(
  'source_chunk',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sourceId: text('source_id')
      .notNull()
      .references(() => source.id, { onDelete: 'cascade' }),
    index: integer('index').notNull(),
    content: text('content').notNull(),
    tokenCount: integer('token_count'),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('source_chunk_source_id_index_unique').on(table.sourceId, table.index),
    index('source_chunk_source_id_idx').on(table.sourceId),
  ]
);

export const conversation = pgTable(
  'conversation',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    workspaceId: text('workspace_id')
      .notNull()
      .references(() => workspace.id, { onDelete: 'cascade' }),
    title: text('title'),
    summary: text('summary'),
    summaryMessageCount: integer('summary_message_count').default(0).notNull(),
    summarizedAt: timestamp('summarized_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('conversation_workspace_id_idx').on(table.workspaceId),
    index('conversation_workspace_id_updated_at_idx').on(table.workspaceId, table.updatedAt),
  ]
);

export const message = pgTable(
  'message',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversation.id, { onDelete: 'cascade' }),
    role: messageRoleEnum('role').notNull(),
    content: text('content').notNull(),
    citations: jsonb('citations'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('message_conversation_id_idx').on(table.conversationId),
    index('message_conversation_id_created_at_idx').on(table.conversationId, table.createdAt),
  ]
);

export const learningArtifact = pgTable(
  'learning_artifact',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    workspaceId: text('workspace_id')
      .notNull()
      .references(() => workspace.id, { onDelete: 'cascade' }),
    type: artifactTypeEnum('type').notNull(),
    title: text('title').notNull(),
    content: jsonb('content'),
    sourceIds: text('source_ids')
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    status: artifactStatusEnum('status').default('PENDING').notNull(),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('learning_artifact_workspace_id_idx').on(table.workspaceId),
    index('learning_artifact_workspace_id_type_idx').on(table.workspaceId, table.type),
    index('learning_artifact_workspace_id_status_idx').on(table.workspaceId, table.status),
  ]
);


