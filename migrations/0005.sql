ALTER TABLE workspaces ADD COLUMN mode TEXT NOT NULL DEFAULT 'demo';
ALTER TABLE sessions ADD COLUMN identity_id TEXT;
CREATE TABLE identities (
 id TEXT PRIMARY KEY,
 workspace_id TEXT NOT NULL REFERENCES workspaces(id),
 tenant_id TEXT NOT NULL REFERENCES tenants(id),
 email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 password_hash TEXT NOT NULL,
 role TEXT NOT NULL,
 sector TEXT,
 active INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL
);
CREATE INDEX identities_tenant ON identities(tenant_id,active);
CREATE TABLE auth_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, reset_at INTEGER NOT NULL);
