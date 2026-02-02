-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Table: users
create table public.users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default now()
);

-- Table: trips
create table public.trips (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade,
  title text not null,
  description text,
  start_date date not null,
  end_date date not null,
  destination text not null,
  cover_image_url text,
  total_budget numeric(12, 2) default 0,
  actual_cost numeric(12, 2) default 0,
  status text check (status in ('planning', 'ongoing', 'completed')) default 'planning',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create index idx_trips_user_id on public.trips(user_id);
create index idx_trips_status on public.trips(status);

-- Table: itinerary_items
create table public.itinerary_items (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references public.trips(id) on delete cascade,
  day_number integer not null,
  time time,
  location_name text not null,
  address text,
  latitude numeric(10, 8),
  longitude numeric(11, 8),
  activity_type text check (activity_type in ('sightseeing', 'dining', 'accommodation', 'transport', 'other')),
  notes text,
  estimated_cost numeric(12, 2) default 0,
  actual_cost numeric(12, 2) default 0,
  duration_minutes integer,
  order_index integer not null,
  created_at timestamp with time zone default now()
);

create index idx_itinerary_trip_id on public.itinerary_items(trip_id);
create index idx_itinerary_day on public.itinerary_items(trip_id, day_number);

-- Table: expenses
create table public.expenses (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references public.trips(id) on delete cascade,
  itinerary_item_id uuid references public.itinerary_items(id) on delete set null,
  category text check (category in ('food', 'transport', 'accommodation', 'activities', 'shopping', 'other')) not null,
  amount numeric(12, 2) not null,
  currency text default 'VND',
  description text,
  date date not null,
  paid_by text,
  receipt_image_url text,
  created_at timestamp with time zone default now()
);

create index idx_expenses_trip_id on public.expenses(trip_id);
create index idx_expenses_date on public.expenses(date);

-- Table: media
create table public.media (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references public.trips(id) on delete cascade,
  itinerary_item_id uuid references public.itinerary_items(id) on delete set null,
  cloudinary_public_id text not null,
  url text not null,
  thumbnail_url text,
  type text check (type in ('image', 'video')) not null,
  caption text,
  taken_at timestamp with time zone,
  location text,
  uploaded_at timestamp with time zone default now()
);

create index idx_media_trip_id on public.media(trip_id);
create index idx_media_type on public.media(type);

-- Table: trip_shared_with
create table public.trip_shared_with (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references public.trips(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  role text check (role in ('owner', 'editor', 'viewer')) default 'viewer',
  created_at timestamp with time zone default now(),
  unique(trip_id, user_id)
);

create index idx_shared_trip_id on public.trip_shared_with(trip_id);
create index idx_shared_user_id on public.trip_shared_with(user_id);

-- RLS Policies

-- Users
alter table public.users enable row level security;

create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

-- Trips
alter table public.trips enable row level security;

create policy "Users can view own trips or shared trips"
  on public.trips for select
  using (
    user_id = auth.uid() or
    id in (
      select trip_id from public.trip_shared_with where user_id = auth.uid()
    )
  );

create policy "Users can create own trips"
  on public.trips for insert
  with check (user_id = auth.uid());

create policy "Users can update own trips or shared with editor role"
  on public.trips for update
  using (
    user_id = auth.uid() or
    id in (
      select trip_id from public.trip_shared_with 
      where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

create policy "Users can delete own trips"
  on public.trips for delete
  using (user_id = auth.uid());

-- Itinerary Items
alter table public.itinerary_items enable row level security;

create policy "Users can view itinerary items of their trips"
  on public.itinerary_items for select
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid()
    )
  );

create policy "Users can insert itinerary items for their trips"
  on public.itinerary_items for insert
  with check (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

create policy "Users can update itinerary items for their trips"
  on public.itinerary_items for update
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

create policy "Users can delete itinerary items for their trips"
  on public.itinerary_items for delete
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

-- Expenses
alter table public.expenses enable row level security;

create policy "Users can view expenses of their trips"
  on public.expenses for select
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid()
    )
  );

create policy "Users can insert expenses for their trips"
  on public.expenses for insert
  with check (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

create policy "Users can update expenses for their trips"
  on public.expenses for update
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

create policy "Users can delete expenses for their trips"
  on public.expenses for delete
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

-- Media
alter table public.media enable row level security;

create policy "Users can view media of their trips"
  on public.media for select
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid()
    )
  );

create policy "Users can insert media for their trips"
  on public.media for insert
  with check (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

create policy "Users can update media for their trips"
  on public.media for update
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

create policy "Users can delete media for their trips"
  on public.media for delete
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
      union
      select trip_id from public.trip_shared_with where user_id = auth.uid() and role in ('owner', 'editor')
    )
  );

-- Trip Shared With
alter table public.trip_shared_with enable row level security;

create policy "Users can view who their trips are shared with"
  on public.trip_shared_with for select
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
    ) or user_id = auth.uid()
  );

create policy "Users can share their own trips"
  on public.trip_shared_with for insert
  with check (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
    )
  );

create policy "Users can unshare their own trips"
  on public.trip_shared_with for delete
  using (
    trip_id in (
      select id from public.trips where user_id = auth.uid()
    )
  );
