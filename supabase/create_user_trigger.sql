
-- Create a function that handles new user creation
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

-- Enable the trigger on auth.users
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Optional: Backfill existing users if needed (Run this manually in SQL editor if you have existing auth users not in public.users)
-- insert into public.users (id, email)
-- select id, email from auth.users
-- where id not in (select id from public.users);
