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
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_allocations_room ON room_allocations(room_id);
CREATE INDEX IF NOT EXISTS idx_allocations_status ON room_allocations(status);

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
