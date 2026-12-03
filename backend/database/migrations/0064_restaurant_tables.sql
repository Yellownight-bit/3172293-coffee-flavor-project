CREATE TABLE IF NOT EXISTS restaurant_tables (
    id SERIAL PRIMARY KEY,
    table_number INTEGER NOT NULL UNIQUE CHECK (table_number > 0),
    capacity INTEGER NOT NULL CHECK (capacity BETWEEN 1 AND 12),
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

INSERT INTO content_type (app_label, model, display_name)
SELECT 'tables', 'table', 'Mesas'
WHERE NOT EXISTS (
    SELECT 1
    FROM content_type
    WHERE app_label = 'tables'
);

INSERT INTO permissions (
    permission_name,
    permission_codename,
    content_type_id
)
SELECT
    p.permission_name,
    p.permission_codename,
    ct.content_type_id
FROM (
    VALUES
        ('Listar mesas', 'list_table'),
        ('Crear mesas', 'create_table'),
        ('Editar mesas', 'update_table'),
        ('Deshabilitar mesas', 'disable_table')
) AS p(permission_name, permission_codename)
CROSS JOIN content_type ct
WHERE ct.app_label = 'tables'
AND NOT EXISTS (
    SELECT 1
    FROM permissions existing
    WHERE existing.permission_codename = p.permission_codename
);

INSERT INTO group_permissions (group_id, permission_id)
SELECT g.group_id, p.permission_id
FROM groups g
CROSS JOIN permissions p
WHERE LOWER(TRIM(g.group_name)) = 'administrador'
AND NOT EXISTS (
    SELECT 1
    FROM group_permissions gp
    WHERE gp.group_id = g.group_id
    AND gp.permission_id = p.permission_id
);
