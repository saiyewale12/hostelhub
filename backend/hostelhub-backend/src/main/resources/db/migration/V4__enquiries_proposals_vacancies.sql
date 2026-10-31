-- V4: Enquiry, Rent Negotiation, Admission Finalization and Vacancy Management

-- 1. Alter rooms table to support maintenance beds
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS maintenance_beds INT DEFAULT 0;

-- 2. Enquiries table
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
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_enquiries_student ON enquiries(student_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_hostel ON enquiries(hostel_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_room ON enquiries(room_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_ref ON enquiries(reference_number);

-- 3. Enquiry Messages / Discussion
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

-- 4. Rental Proposals (Structured versioned proposals)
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

-- 5. Room Capacity Adjustments (Audited inventory adjustments)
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

-- 6. Notifications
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
