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
        ('Preparar órdenes en cocina', 'prepare_order'),
        ('Entregar órdenes', 'deliver_order'),
        ('Cobrar órdenes', 'charge_order'),
        ('Cancelar órdenes', 'cancel_order')
) AS p(permission_name, permission_codename)
CROSS JOIN content_type ct
WHERE ct.app_label = 'orders'
AND NOT EXISTS (
    SELECT 1
    FROM permissions existing
    WHERE existing.permission_codename = p.permission_codename
);

INSERT INTO group_permissions (group_id, permission_id)
SELECT g.group_id, p.permission_id
FROM (
    VALUES
        ('mesero', 'list_order'),
        ('mesero', 'create_order'),
        ('mesero', 'update_order'),
        ('mesero', 'deliver_order'),
        ('cocinero', 'list_order'),
        ('cocinero', 'prepare_order'),
        ('cajero', 'list_order'),
        ('cajero', 'charge_order'),
        ('cajero', 'cancel_order'),
        ('cajero', 'report_order')
) AS assignment(group_name, permission_codename)
INNER JOIN groups g
    ON LOWER(TRIM(g.group_name)) = assignment.group_name
INNER JOIN permissions p
    ON p.permission_codename = assignment.permission_codename
WHERE NOT EXISTS (
    SELECT 1
    FROM group_permissions gp
    WHERE gp.group_id = g.group_id
    AND gp.permission_id = p.permission_id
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
