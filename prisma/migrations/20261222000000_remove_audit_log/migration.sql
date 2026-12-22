-- The audit log feature was removed; its data is no longer needed.
-- safety: allow the audit log feature is removed; its table and data are intentionally dropped.
DROP TABLE IF EXISTS "AuditLog";