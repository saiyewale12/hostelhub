-- V1: Unified project schema for HostelHub

-- 1. Hostels
CREATE TABLE IF NOT EXISTS hostels (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL
);

-- 2. Users
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    hostel_id BIGINT REFERENCES hostels(id) ON DELETE SET NULL
);

-- 3. Rooms
CREATE TABLE IF NOT EXISTS rooms (
    id BIGSERIAL PRIMARY KEY,
    room_number VARCHAR(255) NOT NULL,
    floor INT NOT NULL,
    capacity INT NOT NULL,
    occupied_beds INT NOT NULL DEFAULT 0,
    maintenance_beds INT DEFAULT 0,
    status VARCHAR(255) NOT NULL DEFAULT 'AVAILABLE',
    hostel_id BIGINT NOT NULL REFERENCES hostels(id) ON DELETE CASCADE,
    occupancy_type VARCHAR(10) DEFAULT 'P2',
    rent_amount NUMERIC(12, 2) DEFAULT 0.00,
    deposit_amount NUMERIC(12, 2) DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'INR',
    deposit_basis VARCHAR(20) DEFAULT 'PER_BED',
    amenities TEXT,
    description TEXT,
    image_url VARCHAR(500),
    approval_status VARCHAR(30) DEFAULT 'APPROVED',
    publication_status VARCHAR(30) DEFAULT 'PUBLISHED',
    rejection_reason TEXT,
    room_type_name VARCHAR(100),
    UNIQUE (room_number, hostel_id)
);

ALTER TABLE rooms ADD COLUMN IF NOT EXISTS occupancy_type VARCHAR(10) DEFAULT 'P2';
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS rent_amount NUMERIC(12, 2) DEFAULT 0.00;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS deposit_amount NUMERIC(12, 2) DEFAULT 0.00;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS currency VARCHAR(10) DEFAULT 'INR';
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS deposit_basis VARCHAR(20) DEFAULT 'PER_BED';
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS amenities TEXT;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS image_url VARCHAR(500);
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS approval_status VARCHAR(30) DEFAULT 'APPROVED';
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS publication_status VARCHAR(30) DEFAULT 'PUBLISHED';
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS room_type_name VARCHAR(100);
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS maintenance_beds INT DEFAULT 0;

-- 4. Owner Onboarding Applications, Documents & History
CREATE TABLE IF NOT EXISTS owner_applications (
    id BIGSERIAL PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    personal_name VARCHAR(120) NOT NULL,
    personal_email VARCHAR(180) NOT NULL,
    personal_phone VARCHAR(30) NOT NULL,
    legal_name VARCHAR(180) NOT NULL,
    pan_number VARCHAR(10) NOT NULL,
    business_registration_number VARCHAR(40),
    gst_number VARCHAR(15),
    property_name VARCHAR(150) NOT NULL,
    address_line VARCHAR(240) NOT NULL,
    locality VARCHAR(160),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pin_code VARCHAR(6) NOT NULL,
    requested_fields TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP WITHOUT TIME ZONE,
    decided_at TIMESTAMP WITHOUT TIME ZONE
);

ALTER TABLE owner_applications ADD COLUMN IF NOT EXISTS requested_fields TEXT;

CREATE TABLE IF NOT EXISTS owner_application_photos (
    id BIGSERIAL PRIMARY KEY,
    application_id BIGINT NOT NULL REFERENCES owner_applications(id) ON DELETE CASCADE,
    storage_name VARCHAR(80) NOT NULL UNIQUE,
    original_name VARCHAR(120) NOT NULL,
    content_type VARCHAR(80) NOT NULL,
    document_type VARCHAR(30) NOT NULL DEFAULT 'ROOM_PHOTO',
    size_bytes BIGINT NOT NULL,
    uploaded_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE owner_application_photos ADD COLUMN IF NOT EXISTS document_type VARCHAR(30) NOT NULL DEFAULT 'ROOM_PHOTO';

CREATE TABLE IF NOT EXISTS owner_application_history (
    id BIGSERIAL PRIMARY KEY,
    application_id BIGINT NOT NULL REFERENCES owner_applications(id) ON DELETE CASCADE,
    actor_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(40) NOT NULL,
    message VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Room Allocations
CREATE TABLE IF NOT EXISTS room_allocations (
    id BIGSERIAL PRIMARY KEY,
    room_id BIGINT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    allocation_type VARCHAR(20) NOT NULL,
    bed_number INT,
    occupant_name VARCHAR(255) NOT NULL,
    occupant_email VARCHAR(255),
    occupant_phone VARCHAR(50),
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    check_in_date DATE,
    check_out_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    agreed_rent_amount NUMERIC(12, 2) DEFAULT 0.00,
    agreed_deposit_amount NUMERIC(12, 2) DEFAULT 0.00,
    agreed_deposit_basis VARCHAR(20) DEFAULT 'PER_BED',
    currency VARCHAR(10) DEFAULT 'INR',
    deposit_paid BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    passport_photo_url VARCHAR(500),
    aadhar_card_url VARCHAR(500),
    aadhar_number VARCHAR(50),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE room_allocations ADD COLUMN IF NOT EXISTS passport_photo_url VARCHAR(500);
ALTER TABLE room_allocations ADD COLUMN IF NOT EXISTS aadhar_card_url VARCHAR(500);
ALTER TABLE room_allocations ADD COLUMN IF NOT EXISTS aadhar_number VARCHAR(50);

CREATE INDEX IF NOT EXISTS idx_allocations_room ON room_allocations(room_id);
CREATE INDEX IF NOT EXISTS idx_allocations_status ON room_allocations(status);
CREATE INDEX IF NOT EXISTS idx_allocations_user ON room_allocations(user_id);

-- 6. Banners
CREATE TABLE IF NOT EXISTS banners (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500) NOT NULL,
    destination_url VARCHAR(500),
    display_order INT DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_banners_active_order ON banners(active, display_order);

-- 7. Platform Reviews
CREATE TABLE IF NOT EXISTS platform_reviews (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    author_name VARCHAR(255) NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    admin_response TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reviews_status ON platform_reviews(status);

-- 8. Enquiries
CREATE TABLE IF NOT EXISTS enquiries (
    id BIGSERIAL PRIMARY KEY,
    reference_number VARCHAR(50) NOT NULL UNIQUE,
    student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    room_id BIGINT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    hostel_id BIGINT NOT NULL REFERENCES hostels(id) ON DELETE CASCADE,
    requested_beds INT NOT NULL DEFAULT 1,
    preferred_move_in_date DATE NOT NULL,
    message TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'NEW',
    listed_rent_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    listed_deposit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    proposed_rent_amount NUMERIC(12, 2),
    proposed_deposit_amount NUMERIC(12, 2),
    final_agreed_rent NUMERIC(12, 2),
    final_agreed_deposit NUMERIC(12, 2),
    allocation_id BIGINT REFERENCES room_allocations(id) ON DELETE SET NULL,
    passport_photo_url VARCHAR(500),
    aadhar_card_url VARCHAR(500),
    aadhar_number VARCHAR(50),
    documents_submitted_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS passport_photo_url VARCHAR(500);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS aadhar_card_url VARCHAR(500);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS aadhar_number VARCHAR(50);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS documents_submitted_at TIMESTAMP WITHOUT TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_enquiries_student ON enquiries(student_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_hostel ON enquiries(hostel_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_room ON enquiries(room_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_ref ON enquiries(reference_number);

-- 9. Enquiry Messages
CREATE TABLE IF NOT EXISTS enquiry_messages (
    id BIGSERIAL PRIMARY KEY,
    enquiry_id BIGINT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_name VARCHAR(255) NOT NULL,
    sender_role VARCHAR(30) NOT NULL,
    message_type VARCHAR(30) NOT NULL DEFAULT 'CHAT',
    content TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_enquiry_messages_enquiry ON enquiry_messages(enquiry_id);

-- 10. Rental Proposals
CREATE TABLE IF NOT EXISTS rental_proposals (
    id BIGSERIAL PRIMARY KEY,
    enquiry_id BIGINT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    version INT NOT NULL DEFAULT 1,
    proposed_by_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    monthly_rent NUMERIC(12, 2) NOT NULL,
    security_deposit NUMERIC(12, 2) NOT NULL,
    additional_recurring_charges NUMERIC(12, 2) DEFAULT 0.00,
    one_time_charges NUMERIC(12, 2) DEFAULT 0.00,
    discount_amount NUMERIC(12, 2) DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'INR',
    proposed_move_in_date DATE NOT NULL,
    requested_beds INT NOT NULL DEFAULT 1,
    terms_and_conditions TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    student_notes TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_rental_proposals_enquiry ON rental_proposals(enquiry_id);

-- 11. Room Capacity Adjustments
CREATE TABLE IF NOT EXISTS room_capacity_adjustments (
    id BIGSERIAL PRIMARY KEY,
    room_id BIGINT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    adjusted_by_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    previous_capacity INT NOT NULL,
    new_capacity INT NOT NULL,
    previous_maintenance_beds INT DEFAULT 0,
    new_maintenance_beds INT DEFAULT 0,
    reason TEXT NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_capacity_adj_room ON room_capacity_adjustments(room_id);

-- 12. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    link_url VARCHAR(255),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read);

-- 13. Data alignment and cascading FK enforcement for existing schemas
DO $$
DECLARE
    fk_spec RECORD;
    fk_row RECORD;
BEGIN
    DELETE FROM users WHERE role = 'ADMIN';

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

    FOR fk_spec IN
        SELECT * FROM (VALUES
            ('owner_applications', 'owner_id', 'fk_owner_applications_owner_cascade', 'users', 'id'),
            ('owner_application_photos', 'application_id', 'fk_owner_app_photos_app_cascade', 'owner_applications', 'id'),
            ('owner_application_history', 'application_id', 'fk_owner_app_history_app_cascade', 'owner_applications', 'id'),
            ('owner_application_history', 'actor_id', 'fk_owner_app_history_actor_cascade', 'users', 'id')
        ) AS t(tbl, col, new_con, ref_tbl, ref_col)
    LOOP
        FOR fk_row IN
            SELECT con.conname
            FROM pg_constraint con
            JOIN pg_class rel ON rel.oid = con.conrelid
            JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
            JOIN pg_attribute att ON att.attrelid = rel.oid AND att.attnum = ANY(con.conkey)
            WHERE con.contype = 'f'
              AND nsp.nspname = current_schema()
              AND rel.relname = fk_spec.tbl
              AND att.attname = fk_spec.col
        LOOP
            EXECUTE format('ALTER TABLE %I DROP CONSTRAINT %I', fk_spec.tbl, fk_row.conname);
        END LOOP;

        EXECUTE format(
            'ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %I(%I) ON DELETE CASCADE',
            fk_spec.tbl, fk_spec.new_con, fk_spec.col, fk_spec.ref_tbl, fk_spec.ref_col
        );
    END LOOP;
END $$;

