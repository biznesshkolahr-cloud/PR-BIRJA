-- PR Birja — 2-yangilanish: Muller Pro, Kutubxona, Do'kon, arizalar.
-- Supabase > SQL Editor ga to'liq joylab, "Run" bosing. Avval update-1.sql ishga tushirilgan bo'lishi kerak.

alter table members add column if not exists pro_until timestamptz;

-- ---------- Sozlamalar (Pro narxlari) ----------
create table if not exists settings (
  id         int primary key default 1 check (id = 1),
  pro_month  integer not null default 49000,
  pro_year   integer not null default 490000
);
insert into settings (id) values (1) on conflict (id) do nothing;

-- ---------- Mahsulotlar: kutubxona va do'kon ----------
create table if not exists products (
  id          bigserial primary key,
  kind        text not null check (kind in ('library','shop')),
  title_uz    text not null,
  title_ru    text not null,
  desc_uz     text not null default '',
  desc_ru     text not null default '',
  category    text not null default '',
  price       integer not null default 0 check (price >= 0),   -- so'm; 0 = bepul
  pro_free    boolean not null default false,                   -- Pro a'zolarga bepul
  file_url    text not null default '',                         -- fayl yoki kurs havolasi
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- Arizalar (to'lov o'rniga) ----------
create table if not exists orders (
  id          bigserial primary key,
  user_id     bigint not null references members(id) on delete cascade,
  kind        text not null check (kind in ('pro','product')),
  plan        text not null default '' check (plan in ('','month','year')),
  product_id  bigint references products(id) on delete set null,
  title       text not null default '',
  amount      integer not null default 0,
  phone       text not null default '',
  note        text not null default '',
  status      text not null default 'new' check (status in ('new','done','canceled')),
  created_at  timestamptz not null default now(),
  handled_at  timestamptz
);

create table if not exists product_access (
  user_id     bigint not null references members(id) on delete cascade,
  product_id  bigint not null references products(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

alter table settings       enable row level security;
alter table products       enable row level security;
alter table orders         enable row level security;
alter table product_access enable row level security;

-- ---------- Arizani bajarish: Pro muddatini uzaytirish yoki mahsulotni ochish ----------
create or replace function complete_order(p_id bigint)
returns json language plpgsql as $$
declare
  v_order orders%rowtype;
  v_user  members%rowtype;
begin
  select * into v_order from orders where id = p_id and status = 'new' for update;
  if not found then
    raise exception 'NOT_PENDING';
  end if;

  if v_order.kind = 'pro' then
    update members
       set pro_until = greatest(coalesce(pro_until, now()), now())
                       + case when v_order.plan = 'year' then interval '365 days' else interval '30 days' end
     where id = v_order.user_id
    returning * into v_user;
  else
    if v_order.product_id is null then
      raise exception 'NOT_FOUND';
    end if;
    insert into product_access (user_id, product_id) values (v_order.user_id, v_order.product_id)
    on conflict do nothing;
    select * into v_user from members where id = v_order.user_id;
  end if;

  update orders set status = 'done', handled_at = now() where id = p_id;

  return json_build_object('user_id', v_user.id, 'lang', v_user.lang, 'kind', v_order.kind,
                           'plan', v_order.plan, 'title', v_order.title, 'pro_until', v_user.pro_until);
end $$;

-- ---------- Tekshiruv: Pro a'zolarga qo'shimcha +5% ----------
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
    if v_user.pro_until is not null and v_user.pro_until > now() then
      v_pct := v_pct + 5;
    end if;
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

-- ---------- Statistika: Pro va arizalar bilan ----------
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
    'suggestions_pending', (select count(*) from suggestions where status = 'pending'),
    'pro_active',       (select count(*) from members where pro_until > now()),
    'orders_new',       (select count(*) from orders where status = 'new'),
    'orders_done',      (select count(*) from orders where status = 'done'),
    'orders_done_sum',  (select coalesce(sum(amount), 0) from orders where status = 'done'),
    'products_active',  (select count(*) from products where active)
  );
$$;

-- ---------- Ruxsatlar ----------
revoke all on table settings, products, orders, product_access from anon, authenticated;
grant all on table settings, products, orders, product_access to service_role;
grant usage, select on all sequences in schema public to service_role;

revoke execute on function complete_order(bigint) from public, anon, authenticated;
revoke execute on function review_submission(bigint, boolean, text) from public, anon, authenticated;
revoke execute on function admin_stats() from public, anon, authenticated;
grant execute on function complete_order(bigint) to service_role;
grant execute on function review_submission(bigint, boolean, text) to service_role;
grant execute on function admin_stats() to service_role;

notify pgrst, 'reload schema';
