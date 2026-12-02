INSERT INTO user_groups (user_id, group_id)
SELECT u.id, g.group_id
FROM users u
INNER JOIN groups g
    ON LOWER(TRIM(g.group_name)) = LOWER(TRIM(u.rol))
WHERE NOT EXISTS (
    SELECT 1
    FROM user_groups ug
    WHERE ug.user_id = u.id
    AND ug.group_id = g.group_id
);
