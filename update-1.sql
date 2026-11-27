-- PR Birja — 1-yangilanish: darajalar, referal, takliflar, to'lovlar, reyting, statistika.
-- Supabase > SQL Editor ga to'liq joylab, "Run" bosing. Bir necha marta ishga tushirsa ham zarar qilmaydi.

-- ---------- Yangi ustunlar ----------
alter table members add column if not exists ref_by bigint references members(id) on delete set null;
alter table members add column if not exists ref_earned integer not null default 0;
alter table members add column if not exists paid_total integer not null default 0;
alter table members add column if not exists approved_count integer not null default 0;

alter table submissions add column if not exists awarded integer not null default 0;

update members m
   set approved_count = (select count(*) from submissions s where s.user_id = m.id and s.status = 'approved');

update submissions s
   set awarded = t.points
  from tasks t
 where s.task_id = t.id and s.status = 'approved' and s.awarded = 0;

-- ---------- Yangi jadvallar ----------
create table if not exists suggestions (
  id          bigserial primary key,
  user_id     bigint not null references members(id) on delete cascade,
  title       text not null,
  details     text not null default '',
  status      text not null default 'pending' check (status in ('pending','accepted','rejected')),
  admin_note  text not null default '',
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists payouts (
  id          bigserial primary key,
  user_id     bigint not null references members(id) on delete cascade,
  amount      integer not null,
  note        text not null default '',
  created_at  timestamptz not null default now()
);

alter table suggestions enable row level security;
alter table payouts     enable row level security;

-- ---------- Tekshiruv: daraja bonusi va referal ulushi bilan ----------
-- Bronza: 0–4 ta tasdiqlangan ish, Kumush: 5–19 (+5%), Oltin: 20+ (+10%).
-- Taklif qilgan do'st har bir tasdiqlangan ishdan 5% oladi.
create or replace function review_submission(p_id bigint, p_approve boolean, p_note text)
returns json language plpgsql as $$
declare
  v_sub       submissions%rowtype;
  v_task      tasks%rowtype;
  v_user      members%rowtype;
  v_pct       int := 0;
  v_award     int := 0;
  v_ref_award int := 0;
begin
  select * into v_sub from submissions where id = p_id and status = 'pending' for update;
  if not found then
    raise exception 'NOT_PENDING';
  end if;

  select * into v_task from tasks where id = v_sub.task_id;
  select * into v_user from members where id = v_sub.user_id for update;

  if p_approve then
    v_pct := case when v_user.approved_count >= 20 then 10
                  when v_user.approved_count >= 5  then 5
                  else 0 end;
    v_award := v_task.points + floor(v_task.points * v_pct / 100.0)::int;

    update members
       set points = points + v_award, approved_count = approved_count + 1
     where id = v_user.id
    returning * into v_user;

    if v_user.ref_by is not null then
      v_ref_award := floor(v_task.points * 5 / 100.0)::int;
      if v_ref_award > 0 then
        update members set points = points + v_ref_award, ref_earned = ref_earned + v_ref_award
         where id = v_user.ref_by;
      end if;
    end if;
  end if;

  update submissions
     set status = case when p_approve then 'approved' else 'rejected' end,
         admin_note = coalesce(p_note, ''),
         reviewed_at = now(),
         awarded = v_award
   where id = p_id;

  return json_build_object(
    'user_id', v_user.id, 'lang', v_user.lang, 'total', v_user.points,
    'points', v_award, 'bonus_pct', v_pct,
    'title_uz', v_task.title_uz, 'title_ru', v_task.title_ru,
    'approve', p_approve, 'note', coalesce(p_note, ''),
    'ref_by', v_user.ref_by, 'ref_award', v_ref_award
  );
end $$;

-- ---------- Oylik reyting ----------
create or replace function leaderboard(p_user bigint)
returns json language sql stable as $$
  with sc as (
    select s.user_id, sum(s.awarded)::int as pts, count(*)::int as cnt
      from submissions s
     where s.status = 'approved' and s.reviewed_at >= date_trunc('month', now())
     group by s.user_id
  ), r as (
    select sc.user_id, sc.pts, sc.cnt, m.first_name,
           rank() over (order by sc.pts desc, sc.cnt desc)::int as rnk
      from sc join members m on m.id = sc.user_id
  )
  select json_build_object(
    'top', coalesce((select json_agg(x order by x.rnk) from (select * from r order by rnk limit 20) x), '[]'::json),
    'me',  (select row_to_json(r) from r where r.user_id = p_user)
  );
$$;

-- ---------- Admin statistikasi ----------
create or replace function admin_stats()
returns json language sql stable as $$
  select json_build_object(
    'members',          (select count(*) from members),
    'members_7d',       (select count(*) from members where created_at >= now() - interval '7 days'),
    'active_members',   (select count(distinct user_id) from submissions),
    'tasks_active',     (select count(*) from tasks where active),
    'subs_pending',     (select count(*) from submissions where status = 'pending'),
    'subs_approved',    (select count(*) from submissions where status = 'approved'),
    'subs_rejected',    (select count(*) from submissions where status = 'rejected'),
    'points_awarded',   (select coalesce(sum(awarded), 0) from submissions),
    'points_unpaid',    (select coalesce(sum(points), 0) from members),
    'points_paid',      (select coalesce(sum(paid_total), 0) from members),
    'referrals',        (select count(*) from members where ref_by is not null),
    'suggestions_pending', (select count(*) from suggestions where status = 'pending')
  );
$$;

-- ---------- Ballni to'langan deb belgilash ----------
create or replace function pay_member(p_id bigint, p_note text)
returns json language plpgsql as $$
declare
  v_user members%rowtype;
  v_amount int;
begin
  select * into v_user from members where id = p_id for update;
  if not found or v_user.points <= 0 then
    raise exception 'NOTHING';
  end if;
  v_amount := v_user.points;
  update members set points = 0, paid_total = paid_total + v_amount where id = p_id returning * into v_user;
  insert into payouts (user_id, amount, note) values (p_id, v_amount, coalesce(p_note, ''));
  return json_build_object('user_id', p_id, 'amount', v_amount, 'lang', v_user.lang);
end $$;

-- ---------- Ruxsatlar ----------
revoke all on table suggestions, payouts from anon, authenticated;
grant all on table suggestions, payouts to service_role;
grant usage, select on all sequences in schema public to service_role;

revoke execute on function review_submission(bigint, boolean, text) from public, anon, authenticated;
revoke execute on function leaderboard(bigint) from public, anon, authenticated;
revoke execute on function admin_stats() from public, anon, authenticated;
revoke execute on function pay_member(bigint, text) from public, anon, authenticated;
grant execute on function review_submission(bigint, boolean, text) to service_role;
grant execute on function leaderboard(bigint) to service_role;
grant execute on function admin_stats() to service_role;
grant execute on function pay_member(bigint, text) to service_role;

notify pgrst, 'reload schema';
