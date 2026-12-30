ALTER TABLE identities ADD COLUMN courier_id TEXT;
CREATE INDEX sessions_identity ON sessions(identity_id);
