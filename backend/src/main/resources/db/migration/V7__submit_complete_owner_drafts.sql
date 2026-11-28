-- V7: Submit complete owner onboarding drafts so they immediately appear in the super-admin verification queue

DO $$
BEGIN
    IF to_regclass('owner_applications') IS NOT NULL THEN
        UPDATE owner_applications
        SET status = 'SUBMITTED',
            submitted_at = COALESCE(submitted_at, NOW()),
            updated_at = NOW()
        WHERE status = 'DRAFT'
          AND COALESCE(TRIM(personal_name), '') <> ''
          AND COALESCE(TRIM(personal_email), '') <> ''
          AND COALESCE(TRIM(personal_phone), '') <> ''
          AND COALESCE(TRIM(legal_name), '') <> ''
          AND COALESCE(TRIM(pan_number), '') <> ''
          AND COALESCE(TRIM(property_name), '') <> ''
          AND COALESCE(TRIM(address_line), '') <> ''
          AND COALESCE(TRIM(city), '') <> ''
          AND COALESCE(TRIM(state), '') <> ''
          AND COALESCE(TRIM(pin_code), '') <> '';
    END IF;
END
$$;

