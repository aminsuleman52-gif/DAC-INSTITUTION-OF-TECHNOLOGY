import { query } from '@/lib/db';

export interface ActivityLogInput {
  actorId?: string | null;
  actorName?: string | null;
  actorRole?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  details?: string | null;
}

/**
 * Record an audit event in PostgreSQL so administrators can monitor platform activity.
 * Never throws so primary user actions remain resilient if logging fails.
 */
export async function logActivity(input: ActivityLogInput): Promise<void> {
  try {
    await query(
      `INSERT INTO activity_logs
         (actor_id, actor_name, actor_role, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        input.actorId ?? null,
        input.actorName ?? null,
        input.actorRole ?? null,
        input.action,
        input.entityType ?? null,
        input.entityId ?? null,
        input.details ?? null,
      ]
    );
  } catch (err) {
    console.error('Failed to record activity log:', err);
  }
}
