CREATE TABLE payment_details (
 tenant_id TEXT NOT NULL,
 payment_id TEXT NOT NULL,
 tendered INTEGER NOT NULL,
 change_amount INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(tenant_id,payment_id),
 FOREIGN KEY(tenant_id,payment_id) REFERENCES payments(tenant_id,id)
);
