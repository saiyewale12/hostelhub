-- V5: Add student ID verification documents to enquiries and room allocations

ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS passport_photo_url VARCHAR(500);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS aadhar_card_url VARCHAR(500);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS aadhar_number VARCHAR(50);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS documents_submitted_at TIMESTAMP WITHOUT TIME ZONE;

ALTER TABLE room_allocations ADD COLUMN IF NOT EXISTS passport_photo_url VARCHAR(500);
ALTER TABLE room_allocations ADD COLUMN IF NOT EXISTS aadhar_card_url VARCHAR(500);
ALTER TABLE room_allocations ADD COLUMN IF NOT EXISTS aadhar_number VARCHAR(50);

CREATE INDEX IF NOT EXISTS idx_allocations_user ON room_allocations(user_id);

