-- V2: Add owner-managed property profile fields to hostels
ALTER TABLE hostels ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE hostels ADD COLUMN IF NOT EXISTS amenities TEXT;
ALTER TABLE hostels ADD COLUMN IF NOT EXISTS image_url VARCHAR(500);
ALTER TABLE hostels ADD COLUMN IF NOT EXISTS property_type VARCHAR(60);

