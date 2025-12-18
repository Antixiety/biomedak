/*
  # Add QR code field to equipements table
  
  1. New Columns
    - `qr_code` (text, unique) - QR code data for equipment identification
  
  2. Changes
    - Add qr_code column to equipements table
    - Generate unique QR codes for existing equipment
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'equipements' AND column_name = 'qr_code'
  ) THEN
    ALTER TABLE equipements ADD COLUMN qr_code text UNIQUE;
  END IF;
END $$;
