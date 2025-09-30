-- Add verified_at column to users table
ALTER TABLE users 
ADD COLUMN "verifiedAt" TIMESTAMP WITH TIME ZONE;

-- Update existing verified users to have the current timestamp
UPDATE users 
SET "verifiedAt" = CURRENT_TIMESTAMP 
WHERE "isVerified" = true;
