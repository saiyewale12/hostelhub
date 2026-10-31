DO $$
BEGIN
    IF to_regclass('users') IS NOT NULL THEN
        DELETE FROM users WHERE role = 'ADMIN';
    END IF;
END
$$;