CREATE UNIQUE INDEX IF NOT EXISTS users_user_email_lower_key
ON users (LOWER(user_email));

CREATE UNIQUE INDEX IF NOT EXISTS suppliers_supplier_email_lower_key
ON suppliers (LOWER(supplier_email));
