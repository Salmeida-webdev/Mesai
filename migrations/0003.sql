ALTER TABLE sessions ADD COLUMN table_scope TEXT;
CREATE INDEX audit_recent ON audit(tenant_id,created_at DESC);
CREATE INDEX records_qr ON records(json_extract(data,'$.qr')) WHERE kind='tables';
