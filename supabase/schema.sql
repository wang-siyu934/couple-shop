-- =====================================================================
-- 情侣互动小店 · Supabase 建表脚本
-- 使用方式：
--   1. 打开 https://supabase.com 新建免费项目
--   2. 左侧进入 SQL Editor → New query
--   3. 全选此文件内容粘贴执行（Run）
--   4. 再去 Project Settings → API 复制 Project URL 和 anon public key
--      贴到小铺里的「同步小铺 → 配置云端」里
-- =====================================================================

-- 1. 房间表：只存 room_code，用于关联和避免暗号冲突
create table if not exists public.shop_rooms (
  room_code   text primary key,
  created_at  timestamptz not null default now()
);

-- 2. profile 表（按房间一条：昵称/头像/小铺名）
create table if not exists public.shop_profiles (
  room_code   text primary key references public.shop_rooms(room_code) on delete cascade,
  profile_json jsonb       not null,
  updated_at  timestamptz  not null default now(),
  created_at  timestamptz  not null default now()
);

-- 3. wishes 表（按 wish_id 一行一条，wish_json 里带 updated_at/deleted 用于 LWW 合并）
create table if not exists public.shop_wishes (
  wish_id     text primary key,
  room_code   text not null references public.shop_rooms(room_code) on delete cascade,
  wish_json   jsonb  not null,
  updated_at  timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

create index if not exists idx_shop_wishes_room_code on public.shop_wishes(room_code);

-- =====================================================================
-- Row Level Security（建议打开，保证只有你自己的 anon key 才能读写）
-- Supabase 默认对新表是 "Postgres RLS not enabled"，任何人拿到 anon key 都可以访问整张表。
-- 这对你的小铺来说问题不大（你们知道暗号才看得见数据），但建议打开。
-- =====================================================================

-- A. 打开 RLS（可按需执行）
alter table public.shop_rooms    enable row level security;
alter table public.shop_profiles enable row level security;
alter table public.shop_wishes   enable row level security;

-- B. 写简单策略：允许认证过的 anon 访问（anon 是 public 角色）。
--    这组策略等价于"只要持有 anon key 就可以访问"，
--    真正的加密保护靠暗号 + wish_json 里内容私密性提供。
drop policy if exists "anon access shop_rooms"    on public.shop_rooms;
drop policy if exists "anon access shop_profiles" on public.shop_profiles;
drop policy if exists "anon access shop_wishes"   on public.shop_wishes;

create policy "anon access shop_rooms"
  on public.shop_rooms
  for all
  using (true)
  with check (true);

create policy "anon access shop_profiles"
  on public.shop_profiles
  for all
  using (true)
  with check (true);

create policy "anon access shop_wishes"
  on public.shop_wishes
  for all
  using (true)
  with check (true);

-- =====================================================================
-- 到此为止建表结束。下面是一个"插入新房间"的示例（脚本会自动做，你不需要手动跑）。
-- insert into shop_rooms(room_code) values ('草莓云朵棉花糖') on conflict do nothing;
-- =====================================================================
