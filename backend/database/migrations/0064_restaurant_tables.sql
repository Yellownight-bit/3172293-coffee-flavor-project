CREATE TABLE IF NOT EXISTS restaurant_tables (
    id SERIAL PRIMARY KEY,
    table_number INTEGER NOT NULL UNIQUE CHECK (table_number > 0),
    capacity INTEGER NOT NULL CHECK (capacity IN (2, 4, 6, 8)),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Las 10 mesas que antes estaban fijas en el frontend
INSERT INTO restaurant_tables (table_number, capacity)
VALUES
    (1, 4),
    (2, 4),
    (3, 6),
    (4, 2),
    (5, 6),
    (6, 4),
    (7, 4),
    (8, 4),
    (9, 6),
    (10, 2)
ON CONFLICT (table_number) DO NOTHING;
