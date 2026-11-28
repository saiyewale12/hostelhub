-- V6: Sync users who registered as property owners (have owner_applications) out of STUDENT/USER role

DO $$
BEGIN
    IF to_regclass('users') IS NOT NULL AND to_regclass('owner_applications') IS NOT NULL THEN
        UPDATE users u
        SET role = CASE
            WHEN EXISTS (
                SELECT 1 FROM owner_applications oa
                WHERE oa.owner_id = u.id AND oa.status = 'APPROVED'
            ) THEN 'ROOM_OWNER'
            ELSE 'PENDING_OWNER'
        END
        WHERE UPPER(u.role) IN ('STUDENT', 'USER')
          AND EXISTS (
              SELECT 1 FROM owner_applications oa
              WHERE oa.owner_id = u.id
          );
    END IF;
END
$$;

