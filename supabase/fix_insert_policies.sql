
-- Update INSERT/UPDATE/DELETE policies to use the secure get_own_trip_ids() function
-- This ensures consistency and prevents RLS recursion/violations during data modification

-- ==================
-- EXPENSES
-- ==================

DROP POLICY IF EXISTS "Users can insert expenses for their trips" ON public.expenses;
CREATE POLICY "Users can insert expenses for their trips"
  ON public.expenses FOR INSERT
  WITH CHECK (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

DROP POLICY IF EXISTS "Users can update expenses for their trips" ON public.expenses;
CREATE POLICY "Users can update expenses for their trips"
  ON public.expenses FOR UPDATE
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

DROP POLICY IF EXISTS "Users can delete expenses for their trips" ON public.expenses;
CREATE POLICY "Users can delete expenses for their trips"
  ON public.expenses FOR DELETE
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

-- ==================
-- ITINERARY ITEMS
-- ==================

DROP POLICY IF EXISTS "Users can insert itinerary items for their trips" ON public.itinerary_items;
CREATE POLICY "Users can insert itinerary items for their trips"
  ON public.itinerary_items FOR INSERT
  WITH CHECK (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

DROP POLICY IF EXISTS "Users can update itinerary items for their trips" ON public.itinerary_items;
CREATE POLICY "Users can update itinerary items for their trips"
  ON public.itinerary_items FOR UPDATE
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

DROP POLICY IF EXISTS "Users can delete itinerary items for their trips" ON public.itinerary_items;
CREATE POLICY "Users can delete itinerary items for their trips"
  ON public.itinerary_items FOR DELETE
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

-- ==================
-- MEDIA
-- ==================

DROP POLICY IF EXISTS "Users can insert media for their trips" ON public.media;
CREATE POLICY "Users can insert media for their trips"
  ON public.media FOR INSERT
  WITH CHECK (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

DROP POLICY IF EXISTS "Users can update media for their trips" ON public.media;
CREATE POLICY "Users can update media for their trips"
  ON public.media FOR UPDATE
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );

DROP POLICY IF EXISTS "Users can delete media for their trips" ON public.media;
CREATE POLICY "Users can delete media for their trips"
  ON public.media FOR DELETE
  USING (
    trip_id IN ( SELECT public.get_own_trip_ids() )
    OR trip_id IN ( select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor') )
  );
