ALTER TABLE products
ADD COLUMN IF NOT EXISTS supplier_id INTEGER REFERENCES suppliers(id);

UPDATE products p
SET supplier_id = s.id
FROM suppliers s
WHERE p.supplier_id IS NULL
AND s.id::text = p.product_supplier_names;

ALTER TABLE inventory
ADD COLUMN IF NOT EXISTS supplier_id INTEGER REFERENCES suppliers(id);

UPDATE inventory i
SET supplier_id = s.id
FROM suppliers s
WHERE i.supplier_id IS NULL
AND s.id::text = i.product_supplier_names;

ALTER TABLE inventory
ALTER COLUMN product_id DROP NOT NULL;

UPDATE inventory i
SET product_id = NULL
WHERE product_id IS NOT NULL
AND NOT EXISTS (
    SELECT 1
    FROM products p
    WHERE p.id = i.product_id
);

ALTER TABLE inventory
DROP CONSTRAINT IF EXISTS inventory_product_id_fkey;

ALTER TABLE inventory
ADD CONSTRAINT inventory_product_id_fkey
FOREIGN KEY (product_id) REFERENCES products(id);
