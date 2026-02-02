
-- Run this script to copy ALL existing users from Auth to Public
-- This fixes the foreign key error for users created before the trigger was active.

INSERT INTO public.users (id, email, full_name, avatar_url)
SELECT 
    id, 
    email, 
    raw_user_meta_data->>'full_name', 
    raw_user_meta_data->>'avatar_url'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Verification: Check if your user exists now
SELECT * FROM public.users;
