-- Add onboarding fields to profiles if missing
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_complete boolean DEFAULT false;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS mode text;

-- Ensure existing rows default to false
UPDATE public.profiles SET onboarding_complete = false WHERE onboarding_complete IS NULL;
