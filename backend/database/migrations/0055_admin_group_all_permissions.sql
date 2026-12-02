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
