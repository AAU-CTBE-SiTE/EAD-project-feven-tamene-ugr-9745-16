
SET @role_column_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'users'
      AND column_name = 'role'
);

SET @copy_roles_sql = IF(
    @role_column_exists > 0,
    'INSERT IGNORE INTO user_roles (user_id, role_id)
     SELECT u.id, r.id
     FROM users u
     JOIN roles r ON r.name = u.`role`
     WHERE u.`role` IS NOT NULL',
    'SELECT 1'
);

PREPARE copy_roles_statement FROM @copy_roles_sql;
EXECUTE copy_roles_statement;
DEALLOCATE PREPARE copy_roles_statement;


SET @drop_role_sql = IF(
    @role_column_exists > 0,
    'ALTER TABLE users DROP COLUMN role',
    'SELECT 1'
);

PREPARE drop_role_statement FROM @drop_role_sql;
EXECUTE drop_role_statement;
DEALLOCATE PREPARE drop_role_statement;