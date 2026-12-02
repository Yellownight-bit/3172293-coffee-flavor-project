INSERT INTO user_groups (
    user_id,
    group_id
)
SELECT 1, 1
WHERE EXISTS (SELECT 1 FROM users WHERE id = 1)
AND EXISTS (SELECT 1 FROM groups WHERE group_id = 1)
AND NOT EXISTS (SELECT 1 FROM user_groups WHERE user_id = 1 AND group_id = 1);