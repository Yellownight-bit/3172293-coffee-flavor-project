ALTER TABLE users
ALTER COLUMN user_document_types TYPE VARCHAR(50);

ALTER TABLE suppliers
ALTER COLUMN supplier_document_type TYPE VARCHAR(50);

UPDATE users
SET user_document_types = 'Cédula de ciudadanía'
WHERE user_document_types IN ('CC', 'Cédula de ciudadania');
