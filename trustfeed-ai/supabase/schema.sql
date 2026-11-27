-- ============================================================================
-- TrustFeed AI - Comprehensive Supabase Database Schema & Row Level Security
-- ============================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- ============================================================================
-- 2. User Profiles Table
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  handle text unique,
  avatar_url text,
  trust_reputation integer default 80 check (trust_reputation between 0 and 100),
  bio text,
  is_verified boolean default false,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ============================================================================
-- 3. User Interests Table
-- ============================================================================
create table if not exists public.user_interests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  interest text not null,
  created_at timestamptz default now() not null,
  unique(user_id, interest)
);

-- ============================================================================
-- 4. User Preferences Table
-- ============================================================================
create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  min_trust_score integer default 30 check (min_trust_score between 0 and 100),
  show_fact_check_badges boolean default true,
  filter_extreme_flags boolean default true,
  ai_explanations_expanded boolean default false,
  feed_algorithm_mode text default 'for_you' check (feed_algorithm_mode in ('for_you', 'highest_trust', 'latest', 'science_tech')),
  languages text[] default array['en'],
  unwanted_topics text[] default array['Clickbait Headlines', 'Sensationalist Rumors'],
  daily_screen_time_goal_minutes integer default 45 check (daily_screen_time_goal_minutes > 0),
  break_reminder_minutes integer default 25 check (break_reminder_minutes > 0),
  break_reminders_enabled boolean default true,
  onboarding_completed boolean default false,
  updated_at timestamptz default now() not null
);

-- ============================================================================
-- 5. Posts Table (Public & User Posts)
-- ============================================================================
create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  category text not null,
  content text not null,
  image_url text,
  image_verified boolean default false,
  tags text[] default array[]::text[],
  trust_status text not null default 'Unverified / Insufficient Evidence' 
    check (trust_status in ('Supported', 'False / Contradicted', 'Misleading / Missing Context', 'Unverified / Insufficient Evidence')),
  trust_score integer default 50 check (trust_score between 0 and 100),
  trust_reasoning text,
  trust_flags text[] default array[]::text[],
  likes_count integer default 0,
  comments_count integer default 0,
  shares_count integer default 0,
  saves_count integer default 0,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ============================================================================
-- 6. Verification Results Table
-- ============================================================================
create table if not exists public.verification_results (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete set null,
  post_id uuid references public.posts(id) on delete set null,
  input_type text not null check (input_type in ('claim', 'headline', 'post', 'url', 'image')),
  claim_text text not null,
  image_url text,
  verdict text not null check (verdict in ('Supported', 'False / Contradicted', 'Misleading / Missing Context', 'Unverified / Insufficient Evidence')),
  confidence integer not null check (confidence between 0 and 100),
  explanation text not null,
  limitations text[] default array[]::text[],
  extracted_claims text[] default array[]::text[],
  search_queries text[] default array[]::text[],
  created_at timestamptz default now() not null
);

-- ============================================================================
-- 7. Verification Sources Table (Citations linked to verification results)
-- ============================================================================
create table if not exists public.verification_sources (
  id uuid primary key default uuid_generate_v4(),
  verification_id uuid references public.verification_results(id) on delete cascade not null,
  publisher text not null,
  publication_date text,
  url text not null,
  title text not null,
  snippet text not null,
  stance text not null check (stance in ('supports', 'contradicts', 'neutral', 'context')),
  credibility_tier text not null check (credibility_tier in ('Peer-Reviewed', 'Institutional / Official', 'Major Journalistic', 'Independent Fact-Checker')),
  created_at timestamptz default now() not null
);

-- ============================================================================
-- 8. Saved Posts Table (Bookmarks)
-- ============================================================================
create table if not exists public.saved_posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  unique(user_id, post_id)
);

-- ============================================================================
-- 9. Blocked Topics Table
-- ============================================================================
create table if not exists public.blocked_topics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  topic text not null,
  created_at timestamptz default now() not null,
  unique(user_id, topic)
);

-- ============================================================================
-- 10. Usage Statistics Table (Daily TrustFeed Reading & Exposure)
-- ============================================================================
create table if not exists public.usage_statistics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  date date default current_date not null,
  screen_time_minutes integer default 0 check (screen_time_minutes >= 0),
  verified_posts_viewed integer default 0 check (verified_posts_viewed >= 0),
  suspicious_posts_viewed integer default 0 check (suspicious_posts_viewed >= 0),
  category_breakdown jsonb default '{"technology": 0, "science": 0, "health": 0, "education": 0}'::jsonb,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id, date)
);

-- ============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- Strict Isolation: Users only access their own private data
-- ============================================================================

-- Enable RLS across all tables
alter table public.profiles enable row level security;
alter table public.user_interests enable row level security;
alter table public.user_preferences enable row level security;
alter table public.posts enable row level security;
alter table public.verification_results enable row level security;
alter table public.verification_sources enable row level security;
alter table public.saved_posts enable row level security;
alter table public.blocked_topics enable row level security;
alter table public.usage_statistics enable row level security;

-- PROFILES
create policy "Public profiles are viewable by all users" 
  on public.profiles for select using (true);

create policy "Users can update their own profile" 
  on public.profiles for update using (auth.uid() = id);

-- USER INTERESTS
create policy "Users can view their own interests" 
  on public.user_interests for select using (auth.uid() = user_id);

create policy "Users can insert their own interests" 
  on public.user_interests for insert with check (auth.uid() = user_id);

create policy "Users can delete their own interests" 
  on public.user_interests for delete using (auth.uid() = user_id);

-- USER PREFERENCES
create policy "Users can view their own preferences" 
  on public.user_preferences for select using (auth.uid() = user_id);

create policy "Users can insert/update their own preferences" 
  on public.user_preferences for all using (auth.uid() = user_id);

-- POSTS (Public feed reads, private modifications)
create policy "Posts are viewable by everyone" 
  on public.posts for select using (true);

create policy "Users can insert their own posts" 
  on public.posts for insert with check (auth.uid() = user_id);

create policy "Users can update their own posts" 
  on public.posts for update using (auth.uid() = user_id);

create policy "Users can delete their own posts" 
  on public.posts for delete using (auth.uid() = user_id);

-- VERIFICATION RESULTS
create policy "Verification results are viewable by all users" 
  on public.verification_results for select using (true);

create policy "Users can create verification results" 
  on public.verification_results for insert with check (auth.uid() = user_id or user_id is null);

-- VERIFICATION SOURCES
create policy "Verification sources are viewable by all users" 
  on public.verification_sources for select using (true);

-- SAVED POSTS (Private)
create policy "Users can view their own saved posts" 
  on public.saved_posts for select using (auth.uid() = user_id);

create policy "Users can save posts" 
  on public.saved_posts for insert with check (auth.uid() = user_id);

create policy "Users can delete their saved posts" 
  on public.saved_posts for delete using (auth.uid() = user_id);

-- BLOCKED TOPICS (Private)
create policy "Users can view their own blocked topics" 
  on public.blocked_topics for select using (auth.uid() = user_id);

create policy "Users can insert blocked topics" 
  on public.blocked_topics for insert with check (auth.uid() = user_id);

create policy "Users can delete their blocked topics" 
  on public.blocked_topics for delete using (auth.uid() = user_id);

-- USAGE STATISTICS (Private)
create policy "Users can view their own usage stats" 
  on public.usage_statistics for select using (auth.uid() = user_id);

create policy "Users can insert or update their own usage stats" 
  on public.usage_statistics for all using (auth.uid() = user_id);

-- ============================================================================
-- 12. Automated Profile & Preference Creation Trigger on Auth Sign-Up
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, handle, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'TrustFeed Explorer'),
    coalesce(new.raw_user_meta_data->>'handle', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'avatar_url', null)
  );

  insert into public.user_preferences (user_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

-- Trigger definition
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
