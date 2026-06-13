-- FolksFood Database Schema
-- Run this script in the Supabase SQL Editor to set up your tables, triggers, and RLS policies.

-- Enable UUID generator extension
create extension if not exists "uuid-ossp";

-- ==========================================
-- 1. TABLES CREATION
-- ==========================================

-- Profiles Table (Linked to Supabase Auth users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  profile_image text,
  college_name text,
  is_admin boolean default false,
  created_at timestamp with time zone default now()
);

-- Cafes Table
create table public.cafes (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  avg_budget integer not null,
  category text not null check (category in ('Cafe', 'Restaurant', 'Fast Food', 'Tea Stall', 'Bakery', 'Hangout Spot')),
  contact_number text,
  image_url text,
  created_by uuid references public.profiles(id) on delete set null,
  approval_status text default 'Pending' check (approval_status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamp with time zone default now()
);

-- Reviews Table
create table public.reviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  cafe_id uuid references public.cafes(id) on delete cascade not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  review_text text not null,
  created_at timestamp with time zone default now()
);

-- Saved_Cafes Table (Bookmarks)
create table public.saved_cafes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  cafe_id uuid references public.cafes(id) on delete cascade not null,
  created_at timestamp with time zone default now(),
  constraint unique_user_cafe unique (user_id, cafe_id)
);

-- Cafe_Images Table (Multiple images per cafe)
create table public.cafe_images (
  id uuid default gen_random_uuid() primary key,
  cafe_id uuid references public.cafes(id) on delete cascade not null,
  image_url text not null,
  uploaded_at timestamp with time zone default now()
);

-- ==========================================
-- 2. TRIGGER FOR NEW USER REGISTRATION
-- ==========================================
-- Automatically inserts a record into public.profiles when a new user signs up in auth.users

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, profile_image, college_name, is_admin)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'avatar_url', 'https://api.dicebear.com/7.x/avataaars/svg?seed=' || new.id),
    coalesce(new.raw_user_meta_data->>'college_name', 'Student'),
    -- Set the first user or designated emails as admin if needed (otherwise defaults to false)
    false
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==========================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.cafes enable row level security;
alter table public.reviews enable row level security;
alter table public.saved_cafes enable row level security;
alter table public.cafe_images enable row level security;

-- Helper function to check if the current user is an admin
create or replace function public.is_admin()
returns boolean as $$
begin
  return coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
end;
$$ language plpgsql security definer;


-- Profiles Policies
create policy "Public profiles are viewable by everyone" 
  on public.profiles for select using (true);

create policy "Users can update their own profile" 
  on public.profiles for update using (auth.uid() = id);


-- Cafes Policies
create policy "Approved cafes are viewable by everyone" 
  on public.cafes for select 
  using (approval_status = 'Approved');

create policy "Users can view their own pending/rejected cafes" 
  on public.cafes for select 
  using (auth.uid() = created_by);

create policy "Admins can select all cafes" 
  on public.cafes for select 
  using (public.is_admin());

create policy "Authenticated users can insert cafes" 
  on public.cafes for insert 
  with check (auth.role() = 'authenticated' and auth.uid() = created_by);

create policy "Admins can update all cafes" 
  on public.cafes for update 
  using (public.is_admin() or auth.uid() = created_by);

create policy "Admins can delete cafes" 
  on public.cafes for delete 
  using (public.is_admin());


-- Reviews Policies
create policy "Reviews are viewable by everyone" 
  on public.reviews for select using (true);

create policy "Authenticated users can insert reviews" 
  on public.reviews for insert 
  with check (auth.role() = 'authenticated' and auth.uid() = user_id);

create policy "Users can update their own reviews" 
  on public.reviews for update 
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can delete their own reviews" 
  on public.reviews for delete 
  using (auth.uid() = user_id or public.is_admin());


-- Saved_Cafes (Bookmarks) Policies
create policy "Users can select their own saved cafes" 
  on public.saved_cafes for select 
  using (auth.uid() = user_id);

create policy "Users can insert their own saved cafes" 
  on public.saved_cafes for insert 
  with check (auth.role() = 'authenticated' and auth.uid() = user_id);

create policy "Users can delete their own saved cafes" 
  on public.saved_cafes for delete 
  using (auth.uid() = user_id);


-- Cafe_Images Policies
create policy "Cafe images are viewable by everyone" 
  on public.cafe_images for select using (true);

create policy "Authenticated users can insert cafe images" 
  on public.cafe_images for insert 
  with check (auth.role() = 'authenticated');

create policy "Admins can manage cafe images" 
  on public.cafe_images for all 
  using (public.is_admin());


-- ==========================================
-- 4. BUCKETS CONFIGURATION (STORAGE)
-- ==========================================
-- Note: Make sure to create buckets named 'profile-images' and 'cafe-images' in Supabase Storage.
-- You can configure the storage security rules as public readable, but upload only for authenticated users.

-- SQL snippet to create buckets if not exists via SQL
insert into storage.buckets (id, name, public) 
values ('profile-images', 'profile-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public) 
values ('cafe-images', 'cafe-images', true)
on conflict (id) do nothing;

-- Storage policies for profile-images
create policy "Profile images are public" 
  on storage.objects for select using (bucket_id = 'profile-images');

create policy "Authenticated users can upload profile images" 
  on storage.objects for insert 
  with check (bucket_id = 'profile-images' and auth.role() = 'authenticated');

create policy "Users can update their own profile images" 
  on storage.objects for update 
  using (bucket_id = 'profile-images' and auth.uid()::text = (storage.foldername(name))[1]);


-- Storage policies for cafe-images
create policy "Cafe images are public" 
  on storage.objects for select using (bucket_id = 'cafe-images');

create policy "Authenticated users can upload cafe images" 
  on storage.objects for insert 
  with check (bucket_id = 'cafe-images' and auth.role() = 'authenticated');
