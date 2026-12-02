DROP INDEX IF EXISTS unique_open_order_per_table;

CREATE UNIQUE INDEX IF NOT EXISTS unique_open_order_per_table
ON orders (table_number)
WHERE status NOT IN ('Pagada', 'Cancelada');
