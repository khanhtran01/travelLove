
-- Fix infinite recursion by using a security definer function to check ownership
-- This bypasses RLS on the trips table when checking for ownership from other policies/tables

-- 1. Create a secure function to get IDs of trips owned by the current user
CREATE OR REPLACE FUNCTION public.get_own_trip_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  select id from public.trips where user_id = auth.uid();
$$;

-- 2. Update trip_shared_with policy to use the function instead of querying trips directly
DROP POLICY IF EXISTS "Users can view who their trips are shared with" ON public.trip_shared_with;

CREATE POLICY "Users can view who their trips are shared with"
  ON public.trip_shared_with FOR SELECT
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR user_id = auth.uid()
  );

-- 3. (Optional but recommended) Update other policies to use the function for performance
-- Itinerary Items
DROP POLICY IF EXISTS "Users can view itinerary items of their trips" ON public.itinerary_items;
CREATE POLICY "Users can view itinerary items of their trips"
  ON public.itinerary_items FOR SELECT
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() )
  );

-- Expenses
DROP POLICY IF EXISTS "Users can view expenses of their trips" ON public.expenses;
CREATE POLICY "Users can view expenses of their trips"
  ON public.expenses FOR SELECT
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() )
  );

-- Media
DROP POLICY IF EXISTS "Users can view media of their trips" ON public.media;
CREATE POLICY "Users can view media of their trips"
  ON public.media FOR SELECT
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() )
  );
