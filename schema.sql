-- PR Birja — baza tuzilmasi. Supabase > SQL Editor ga to'liq joylab, "Run" bosing.

create table if not exists members (
  id          bigint primary key,              -- Telegram user id
  first_name  text not null default '',
  username    text not null default '',
  lang        text not null default 'uz' check (lang in ('uz','ru')),
  points      integer not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists tasks (
  id          bigserial primary key,
  title_uz    text not null,
  title_ru    text not null,
  desc_uz     text not null default '',
  desc_ru     text not null default '',
  platform    text not null default '',
  points      integer not null check (points >= 0),
  slots       integer not null check (slots > 0),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists submissions (
  id          bigserial primary key,
  task_id     bigint not null references tasks(id) on delete cascade,
  user_id     bigint not null references members(id) on delete cascade,
  url         text not null,
  comment     text not null default '',
  status      text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note  text not null default '',
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (task_id, user_id)
);

-- Jadvallarga faqat server (secret / service_role kalit) kira oladi
alter table members     enable row level security;
alter table tasks       enable row level security;
alter table submissions enable row level security;

-- Topshiriq + band joylar soni
create or replace view tasks_public as
select t.*,
       (select count(*) from submissions s
         where s.task_id = t.id and s.status <> 'rejected')::int as taken
from tasks t;

-- Havola yuborish (joy va takrorlanishni tekshiradi)
create or replace function submit_link(p_task bigint, p_user bigint, p_url text, p_comment text)
returns json language plpgsql as $$
declare
  v_task  tasks%rowtype;
  v_taken int;
  v_id    bigint;
begin
  select * into v_task from tasks where id = p_task for update;
  if not found or not v_task.active then
    raise exception 'INACTIVE';
  end if;

  select count(*) into v_taken from submissions
   where task_id = p_task and status <> 'rejected' and user_id <> p_user;
  if v_taken >= v_task.slots then
    raise exception 'SLOTS_FULL';
  end if;

  insert into submissions (task_id, user_id, url, comment)
  values (p_task, p_user, p_url, coalesce(p_comment, ''))
  on conflict (task_id, user_id) do update
    set url = excluded.url, comment = excluded.comment, status = 'pending',
        admin_note = '', created_at = now(), reviewed_at = null
    where submissions.status = 'rejected'
  returning id into v_id;

  if v_id is null then
    raise exception 'ALREADY';
  end if;

  return json_build_object('id', v_id, 'title_uz', v_task.title_uz);
end $$;

-- Admin tekshiruvi: tasdiqlash (ball qo'shiladi) yoki rad etish
create or replace function review_submission(p_id bigint, p_approve boolean, p_note text)
returns json language plpgsql as $$
declare
  v_sub  submissions%rowtype;
  v_task tasks%rowtype;
  v_user members%rowtype;
begin
  update submissions
     set status = case when p_approve then 'approved' else 'rejected' end,
         admin_note = coalesce(p_note, ''),
         reviewed_at = now()
   where id = p_id and status = 'pending'
  returning * into v_sub;

  if not found then
    raise exception 'NOT_PENDING';
  end if;

  select * into v_task from tasks where id = v_sub.task_id;

  if p_approve then
    update members set points = points + v_task.points
     where id = v_sub.user_id returning * into v_user;
  else
    select * into v_user from members where id = v_sub.user_id;
  end if;

  return json_build_object(
    'user_id', v_user.id, 'lang', v_user.lang, 'total', v_user.points,
    'points', v_task.points, 'title_uz', v_task.title_uz, 'title_ru', v_task.title_ru,
    'approve', p_approve, 'note', coalesce(p_note, '')
  );
end $$;

-- Ochiq (anon) kalit orqali hech narsa o'qib/yozib bo'lmasin
revoke all on table members, tasks, submissions, tasks_public from anon, authenticated;
revoke execute on function submit_link(bigint, bigint, text, text) from public, anon, authenticated;
revoke execute on function review_submission(bigint, boolean, text) from public, anon, authenticated;
grant all on table members, tasks, submissions, tasks_public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function submit_link(bigint, bigint, text, text) to service_role;
grant execute on function review_submission(bigint, boolean, text) to service_role;

notify pgrst, 'reload schema';
