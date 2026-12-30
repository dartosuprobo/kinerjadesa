create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text
    check (role in (
      'admin',
      'superadmin',
      'kepala_desa',
      'sekretaris_desa',
      'kaur_keuangan',
      'kaur_perencanaan',
      'kaur_tata_usaha_dan_umum',
      'kasi_pemerintahan',
      'kasi_kesejahteraan',
      'kasi_pelayanan',
      'kepala_dusun',
      'bpd',
      'pkk',
      'rt',
      'kasi_pemerintahan_kecamatan',
      'kasi_pmd_kecamatan',
      'kasi_kesra_kecamatan',
      'kasi_pelayanan_umum_kecamatan',
      'sekcam',
      'camat',
      'pendamping_apbdes',
      'kasi_trantib_kecamatan'
    )),
  created_at timestamptz not null default now()
);

create table if not exists public.posyandu_records (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  subdistrict text not null check (length(pg_catalog.btrim(subdistrict)) > 0),
  village text not null check (length(pg_catalog.btrim(village)) > 0),
  pos_name text not null check (length(pg_catalog.btrim(pos_name)) > 0),
  rw text not null default '',
  rt text not null default '',
  male_residents integer not null default 0 check (male_residents >= 0),
  female_residents integer not null default 0 check (female_residents >= 0),
  reporting_month date not null,
  ilp_status text not null default 'Aktif'
    check (ilp_status in ('Aktif', 'Tidak Aktif')),
  ilp_note text not null default '',
  spm_indicators jsonb not null default '[]'::jsonb
    check (
      jsonb_typeof(spm_indicators) = 'array'
      and jsonb_array_length(spm_indicators) = 6
    ),
  created_at timestamptz not null default now(),
  unique (subdistrict, village, pos_name, reporting_month)
);

create table if not exists public.role_permissions (
  role text not null
    check (role in (
      'admin',
      'superadmin',
      'kepala_desa',
      'sekretaris_desa',
      'kaur_keuangan',
      'kaur_perencanaan',
      'kaur_tata_usaha_dan_umum',
      'kasi_pemerintahan',
      'kasi_kesejahteraan',
      'kasi_pelayanan',
      'kepala_dusun',
      'bpd',
      'pkk',
      'rt',
      'kasi_pemerintahan_kecamatan',
      'kasi_pmd_kecamatan',
      'kasi_kesra_kecamatan',
      'kasi_pelayanan_umum_kecamatan',
      'sekcam',
      'camat',
      'pendamping_apbdes',
      'kasi_trantib_kecamatan'
    )),
  module text not null
    check (module in (
      'Absensi',
      'Penugasan',
      'Pengumuman',
      'Berita',
      'Aparatur',
      'BPD',
      'PKK',
      'APBDesa',
      'RT / RW',
      'Posyandu',
      'Poskamling',
      'UMKM'
    )),
  enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (role, module)
);

alter table public.role_permissions
  drop constraint if exists role_permissions_role_check;
delete from public.role_permissions
where role in ('user', 'aparatur');
alter table public.role_permissions
  add constraint role_permissions_role_check
  check (role in (
    'admin',
    'superadmin',
    'kepala_desa',
    'sekretaris_desa',
    'kaur_keuangan',
    'kaur_perencanaan',
    'kaur_tata_usaha_dan_umum',
    'kasi_pemerintahan',
    'kasi_kesejahteraan',
    'kasi_pelayanan',
    'kepala_dusun',
    'bpd',
    'pkk',
    'rt',
    'kasi_pemerintahan_kecamatan',
    'kasi_pmd_kecamatan',
    'kasi_kesra_kecamatan',
    'kasi_pelayanan_umum_kecamatan',
    'sekcam',
    'camat',
    'pendamping_apbdes',
    'kasi_trantib_kecamatan'
  ));

insert into public.role_permissions (role, module, enabled)
select role_value, module_value, true
from (
  values
    ('admin'),
    ('superadmin'),
    ('kepala_desa'),
    ('sekretaris_desa'),
    ('kaur_keuangan'),
    ('kaur_perencanaan'),
    ('kaur_tata_usaha_dan_umum'),
    ('kasi_pemerintahan'),
    ('kasi_kesejahteraan'),
    ('kasi_pelayanan'),
    ('kepala_dusun'),
    ('bpd'),
    ('pkk'),
    ('rt'),
    ('kasi_pemerintahan_kecamatan'),
    ('kasi_pmd_kecamatan'),
    ('kasi_kesra_kecamatan'),
    ('kasi_pelayanan_umum_kecamatan'),
    ('sekcam'),
    ('camat'),
    ('pendamping_apbdes'),
    ('kasi_trantib_kecamatan')
) as roles(role_value)
cross join (
  values
    ('Absensi'),
    ('Penugasan'),
    ('Pengumuman'),
    ('Berita'),
    ('Aparatur'),
    ('BPD'),
    ('PKK'),
    ('APBDesa'),
    ('RT / RW'),
    ('Posyandu'),
    ('Poskamling'),
    ('UMKM')
) as modules(module_value)
on conflict (role, module) do nothing;

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  assignee_id uuid not null references auth.users(id) on delete cascade,
  assignee_name text not null check (length(pg_catalog.btrim(assignee_name)) > 0),
  title text not null check (length(pg_catalog.btrim(title)) > 0),
  description text not null check (length(pg_catalog.btrim(description)) > 0),
  assigned_at date not null,
  due_date date not null,
  attachment_path text,
  attachment_name text,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'submitted', 'revision', 'completed')),
  completion_note text not null default '',
  completion_attachment_path text,
  completion_attachment_name text,
  feedback_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (due_date >= assigned_at),
  check (
    (attachment_path is null and attachment_name is null)
    or (attachment_path is not null and attachment_name is not null)
  ),
  check (
    (completion_attachment_path is null and completion_attachment_name is null)
    or (completion_attachment_path is not null and completion_attachment_name is not null)
  )
);

create or replace function public.is_valid_apbdesa_funding_sources(p_funding_sources jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when p_funding_sources is null
      then false
    when pg_catalog.jsonb_typeof(p_funding_sources) <> 'array'
      then false
    when pg_catalog.jsonb_array_length(p_funding_sources) = 0
      then false
    else
      not exists (
        select 1
        from pg_catalog.jsonb_array_elements(p_funding_sources) as item
        where pg_catalog.jsonb_typeof(item) <> 'object'
          or item->>'source' is null
          or item->>'source' not in ('PAD', 'ADD', 'DDS', 'PBH', 'PBP', 'PDL')
          or pg_catalog.jsonb_typeof(item->'amount') <> 'number'
          or case
            when pg_catalog.jsonb_typeof(item->'amount') = 'number'
              then (item->>'amount')::numeric <= 0
            else false
          end
      )
      and pg_catalog.jsonb_array_length(p_funding_sources) = (
        select count(distinct item->>'source')
        from pg_catalog.jsonb_array_elements(p_funding_sources) as item
      )
  end;
$$;

create or replace function public.is_valid_apbdesa_revenues(p_revenues jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when p_revenues is null
      then false
    when pg_catalog.jsonb_typeof(p_revenues) <> 'array'
      then false
    when pg_catalog.jsonb_array_length(p_revenues) = 0
      then false
    else
      not exists (
        select 1
        from pg_catalog.jsonb_array_elements(p_revenues) as item
        where pg_catalog.jsonb_typeof(item) <> 'object'
          or item->>'funding_source' is null
          or item->>'funding_source' not in ('PAD', 'ADD', 'DDS', 'PBH', 'PBP', 'PDL')
          or pg_catalog.jsonb_typeof(item->'amount') <> 'number'
          or case
            when pg_catalog.jsonb_typeof(item->'amount') = 'number'
              then (item->>'amount')::numeric < 0
            else false
          end
      )
      and pg_catalog.jsonb_array_length(p_revenues) = (
        select count(distinct item->>'funding_source')
        from pg_catalog.jsonb_array_elements(p_revenues) as item
      )
  end;
$$;

create table if not exists public.apbdesa_records (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  spc_number text not null check (length(pg_catalog.btrim(spc_number)) > 0),
  spc_date date not null,
  subdistrict text not null check (length(pg_catalog.btrim(subdistrict)) > 0),
  village text not null check (length(pg_catalog.btrim(village)) > 0),
  funding_sources jsonb not null
    check (
      case
        when jsonb_typeof(funding_sources) = 'array'
          then jsonb_array_length(funding_sources) > 0
        else false
      end
    ),
  spc_path text not null,
  spc_name text not null check (length(pg_catalog.btrim(spc_name)) > 0),
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (subdistrict, village, spc_number),
  check (spc_path like submitted_by::text || '/%')
);

alter table public.apbdesa_records
  add column if not exists funding_sources jsonb;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'apbdesa_records'
      and column_name = 'funding_source'
  ) then
    update public.apbdesa_records
    set funding_sources = jsonb_build_array(
      jsonb_build_object(
        'source',
        funding_source,
        'amount',
        amount
      )
    )
    where funding_sources is null;

    alter table public.apbdesa_records
      drop column funding_source,
      drop column amount;
  end if;
end;
$$;

alter table public.apbdesa_records
  alter column funding_sources set not null;
alter table public.apbdesa_records
  drop constraint if exists apbdesa_records_funding_sources_check;
alter table public.apbdesa_records
  add constraint apbdesa_records_funding_sources_check
  check (public.is_valid_apbdesa_funding_sources(funding_sources));

create table if not exists public.apbdesa_revenues (
  subdistrict text not null check (length(pg_catalog.btrim(subdistrict)) > 0),
  village text not null check (length(pg_catalog.btrim(village)) > 0),
  funding_source text not null
    check (funding_source in ('PAD', 'ADD', 'DDS', 'PBH', 'PBP', 'PDL')),
  amount bigint not null check (amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (subdistrict, village, funding_source)
);

drop function if exists public.create_apbdesa_record(
  text,
  date,
  text,
  text,
  jsonb,
  text,
  text,
  text,
  jsonb
);

create or replace function public.create_apbdesa_record(
  p_spc_number text,
  p_spc_date date,
  p_subdistrict text,
  p_village text,
  p_funding_sources jsonb,
  p_spc_path text,
  p_spc_name text,
  p_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_funding record;
  v_revenue numeric;
  v_existing_payout numeric;
begin
  if v_user_id is null
    or not exists (
      select 1
      from public.user_roles as user_role
      where user_role.user_id = v_user_id
        and user_role.role in ('admin', 'superadmin')
    ) then
    raise exception using errcode = '42501', message = 'Hak input APBDesa tidak tersedia.';
  end if;

  if not public.is_valid_apbdesa_funding_sources(p_funding_sources) then
    raise exception using errcode = '22023', message = 'Sumber dana pencairan tidak valid.';
  end if;
  for v_funding in
    select
      item->>'source' as source,
      (item->>'amount')::numeric as amount
    from pg_catalog.jsonb_array_elements(p_funding_sources) as item
  loop
    select amount
    into v_revenue
    from public.apbdesa_revenues
    where subdistrict = p_subdistrict
      and village = p_village
      and funding_source = v_funding.source;

    if v_revenue is null then
      raise exception using errcode = '22023',
        message = 'Pendapatan untuk sumber dana pencairan belum diisi.';
    end if;

    select coalesce(sum((item->>'amount')::numeric), 0)
    into v_existing_payout
    from public.apbdesa_records as record
    cross join lateral pg_catalog.jsonb_array_elements(record.funding_sources) as item
    where record.subdistrict = p_subdistrict
      and record.village = p_village
      and item->>'source' = v_funding.source;

    if v_existing_payout + v_funding.amount > v_revenue then
      raise exception using errcode = '22023',
        message = 'Pencairan melebihi pendapatan desa.';
    end if;
  end loop;

  insert into public.apbdesa_records (
    submitted_by,
    spc_number,
    spc_date,
    subdistrict,
    village,
    funding_sources,
    spc_path,
    spc_name,
    note
  )
  values (
    v_user_id,
    p_spc_number,
    p_spc_date,
    p_subdistrict,
    p_village,
    p_funding_sources,
    p_spc_path,
    p_spc_name,
    p_note
  );
end;
$$;

revoke all on function public.create_apbdesa_record(
  text,
  date,
  text,
  text,
  jsonb,
  text,
  text,
  text
) from public, anon, authenticated;
grant execute on function public.create_apbdesa_record(
  text,
  date,
  text,
  text,
  jsonb,
  text,
  text,
  text
) to authenticated;

create or replace function public.update_apbdesa_record(
  p_record_id uuid,
  p_spc_number text,
  p_spc_date date,
  p_subdistrict text,
  p_village text,
  p_funding_sources jsonb,
  p_spc_path text,
  p_spc_name text,
  p_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_funding record;
  v_revenue numeric;
  v_existing_payout numeric;
begin
  if v_user_id is null
    or not exists (
      select 1
      from public.user_roles as user_role
      where user_role.user_id = v_user_id
        and user_role.role in ('admin', 'superadmin')
    ) then
    raise exception using errcode = '42501', message = 'Hak ubah APBDesa tidak tersedia.';
  end if;

  if not public.is_valid_apbdesa_funding_sources(p_funding_sources) then
    raise exception using errcode = '22023', message = 'Sumber dana pencairan tidak valid.';
  end if;

  for v_funding in
    select
      item->>'source' as source,
      (item->>'amount')::numeric as amount
    from pg_catalog.jsonb_array_elements(p_funding_sources) as item
  loop
    select amount
    into v_revenue
    from public.apbdesa_revenues
    where subdistrict = p_subdistrict
      and village = p_village
      and funding_source = v_funding.source;

    if v_revenue is null then
      raise exception using errcode = '22023',
        message = 'Pendapatan untuk sumber dana pencairan belum diisi.';
    end if;

    select coalesce(sum((item->>'amount')::numeric), 0)
    into v_existing_payout
    from public.apbdesa_records as record
    cross join lateral pg_catalog.jsonb_array_elements(record.funding_sources) as item
    where record.id <> p_record_id
      and record.subdistrict = p_subdistrict
      and record.village = p_village
      and item->>'source' = v_funding.source;

    if v_existing_payout + v_funding.amount > v_revenue then
      raise exception using errcode = '22023',
        message = 'Pencairan melebihi pendapatan desa.';
    end if;
  end loop;

  update public.apbdesa_records
  set spc_number = p_spc_number,
      spc_date = p_spc_date,
      subdistrict = p_subdistrict,
      village = p_village,
      funding_sources = p_funding_sources,
      spc_path = p_spc_path,
      spc_name = p_spc_name,
      note = p_note
  where id = p_record_id;

  if not found then
    raise exception using errcode = 'P0002', message = 'Data APBDesa tidak ditemukan.';
  end if;
end;
$$;

revoke all on function public.update_apbdesa_record(
  uuid,
  text,
  date,
  text,
  text,
  jsonb,
  text,
  text,
  text
) from public, anon, authenticated;
grant execute on function public.update_apbdesa_record(
  uuid,
  text,
  date,
  text,
  text,
  jsonb,
  text,
  text,
  text
) to authenticated;

create or replace function public.delete_apbdesa_record(p_record_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null
    or not exists (
      select 1
      from public.user_roles as user_role
      where user_role.user_id = v_user_id
        and user_role.role in ('admin', 'superadmin')
    ) then
    raise exception using errcode = '42501', message = 'Hak hapus APBDesa tidak tersedia.';
  end if;

  delete from public.apbdesa_records
  where id = p_record_id;

  if not found then
    raise exception using errcode = 'P0002', message = 'Data APBDesa tidak ditemukan.';
  end if;
end;
$$;

revoke all on function public.delete_apbdesa_record(uuid)
  from public, anon, authenticated;
grant execute on function public.delete_apbdesa_record(uuid)
  to authenticated;

create or replace function public.save_apbdesa_revenues(
  p_subdistrict text,
  p_village text,
  p_revenues jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_revenue_item record;
  v_existing_payout numeric;
begin
  if v_user_id is null
    or not exists (
      select 1
      from public.user_roles as user_role
      where user_role.user_id = v_user_id
        and user_role.role in ('admin', 'superadmin')
    ) then
    raise exception using errcode = '42501', message = 'Hak input pendapatan APBDesa tidak tersedia.';
  end if;

  if nullif(pg_catalog.btrim(p_subdistrict), '') is null
    or nullif(pg_catalog.btrim(p_village), '') is null
    or not public.is_valid_apbdesa_revenues(p_revenues) then
    raise exception using errcode = '22023', message = 'Pendapatan desa tidak valid.';
  end if;

  for v_revenue_item in
    select
      revenue->>'funding_source' as source,
      (revenue->>'amount')::numeric as amount
    from pg_catalog.jsonb_array_elements(p_revenues) as revenue
  loop
    select coalesce(sum((item->>'amount')::numeric), 0)
    into v_existing_payout
    from public.apbdesa_records as record
    cross join lateral pg_catalog.jsonb_array_elements(record.funding_sources) as item
    where record.subdistrict = p_subdistrict
      and record.village = p_village
      and item->>'source' = v_revenue_item.source;

    if v_existing_payout > v_revenue_item.amount then
      raise exception using errcode = '22023',
        message = 'Pendapatan desa tidak boleh lebih rendah dari pencairan yang sudah tercatat.';
    end if;
  end loop;

  insert into public.apbdesa_revenues (
    subdistrict,
    village,
    funding_source,
    amount
  )
  select
    p_subdistrict,
    p_village,
    revenue->>'funding_source',
    (revenue->>'amount')::bigint
  from pg_catalog.jsonb_array_elements(p_revenues) as revenue
  on conflict (subdistrict, village, funding_source)
  do update
  set amount = excluded.amount,
      updated_at = pg_catalog.now();
end;
$$;

revoke all on function public.save_apbdesa_revenues(text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.save_apbdesa_revenues(text, text, jsonb)
  to authenticated;

create or replace function public.delete_apbdesa_revenues(
  p_subdistrict text,
  p_village text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null
    or not exists (
      select 1
      from public.user_roles as user_role
      where user_role.user_id = v_user_id
        and user_role.role in ('admin', 'superadmin')
    ) then
    raise exception using errcode = '42501', message = 'Hak hapus pendapatan APBDesa tidak tersedia.';
  end if;

  if exists (
    select 1
    from public.apbdesa_records as record
    where record.subdistrict = p_subdistrict
      and record.village = p_village
  ) then
    raise exception using errcode = '23503',
      message = 'Pendapatan desa tidak dapat dihapus karena masih memiliki SPC.';
  end if;

  delete from public.apbdesa_revenues
  where subdistrict = p_subdistrict
    and village = p_village;

  if not found then
    raise exception using errcode = 'P0002', message = 'Pendapatan desa tidak ditemukan.';
  end if;
end;
$$;

revoke all on function public.delete_apbdesa_revenues(text, text)
  from public, anon, authenticated;
grant execute on function public.delete_apbdesa_revenues(text, text)
  to authenticated;

alter table public.user_roles
  add column if not exists bpd_member_name text;
alter table public.user_roles
  add column if not exists bpd_member_village text;
alter table public.user_roles
  add column if not exists aparatur_member_name text;
alter table public.user_roles
  add column if not exists aparatur_member_village text;
alter table public.user_roles
  add column if not exists scope_subdistrict text;
alter table public.user_roles
  add column if not exists scope_village text;
alter table public.user_roles
  add column if not exists scope_hamlet text;
alter table public.user_roles
  drop constraint if exists user_roles_role_check;
alter table public.user_roles
  drop constraint if exists user_roles_aparatur_member_check;
update public.user_roles
set role = null,
  aparatur_member_name = null,
  aparatur_member_village = null,
  scope_subdistrict = null,
  scope_village = null,
  scope_hamlet = null
where role in ('user', 'aparatur');
alter table public.user_roles
  alter column role drop default,
  alter column role drop not null;
alter table public.user_roles
  add constraint user_roles_role_check
  check (role in (
    'admin',
    'superadmin',
    'kepala_desa',
    'sekretaris_desa',
    'kaur_keuangan',
    'kaur_perencanaan',
    'kaur_tata_usaha_dan_umum',
    'kasi_pemerintahan',
    'kasi_kesejahteraan',
    'kasi_pelayanan',
    'kepala_dusun',
    'bpd',
    'pkk',
    'rt',
    'kasi_pemerintahan_kecamatan',
    'kasi_pmd_kecamatan',
    'kasi_kesra_kecamatan',
    'kasi_pelayanan_umum_kecamatan',
    'sekcam',
    'camat',
    'pendamping_apbdes',
    'kasi_trantib_kecamatan'
  ));
alter table public.user_roles
  drop constraint if exists user_roles_bpd_member_check;
alter table public.user_roles
  add constraint user_roles_bpd_member_check
  check (
    (role = 'bpd'
      and nullif(pg_catalog.btrim(bpd_member_name), '') is not null
      and nullif(pg_catalog.btrim(bpd_member_village), '') is not null)
    or (role is distinct from 'bpd'
      and bpd_member_name is null
      and bpd_member_village is null)
  );
alter table public.user_roles
  drop constraint if exists user_roles_village_apparatus_member_check;
alter table public.user_roles
  add constraint user_roles_village_apparatus_member_check
  check (
    (
      role is not null
      and role in (
        'kepala_desa',
        'sekretaris_desa',
        'kaur_keuangan',
        'kaur_perencanaan',
        'kaur_tata_usaha_dan_umum',
        'kasi_pemerintahan',
        'kasi_kesejahteraan',
        'kasi_pelayanan',
        'kepala_dusun'
      )
      and (
        (aparatur_member_name is null and aparatur_member_village is null)
        or (
          nullif(pg_catalog.btrim(aparatur_member_name), '') is not null
          and nullif(pg_catalog.btrim(aparatur_member_village), '') is not null
        )
      )
    )
    or (
      role is null
      and aparatur_member_name is null
      and aparatur_member_village is null
    )
    or (role not in (
      'kepala_desa',
      'sekretaris_desa',
      'kaur_keuangan',
      'kaur_perencanaan',
      'kaur_tata_usaha_dan_umum',
      'kasi_pemerintahan',
      'kasi_kesejahteraan',
      'kasi_pelayanan',
      'kepala_dusun'
    ) and role is not null
      and aparatur_member_name is null
      and aparatur_member_village is null)
  );
alter table public.user_roles
  drop constraint if exists user_roles_scope_check;
alter table public.user_roles
  add constraint user_roles_scope_check
  check (
    (
      scope_subdistrict is null
      and scope_village is null
      and scope_hamlet is null
    )
    or (
      role in (
        'camat',
        'kasi_pemerintahan_kecamatan',
        'kasi_pmd_kecamatan',
        'kasi_kesra_kecamatan',
        'kasi_pelayanan_umum_kecamatan',
        'kasi_trantib_kecamatan',
        'pendamping_apbdes',
        'sekcam'
      )
      and nullif(pg_catalog.btrim(scope_subdistrict), '') is not null
      and scope_village is null
      and scope_hamlet is null
    )
    or (
      nullif(pg_catalog.btrim(scope_subdistrict), '') is not null
      and nullif(pg_catalog.btrim(scope_village), '') is not null
      and (
        (role = 'kepala_dusun'
          and nullif(pg_catalog.btrim(scope_hamlet), '') is not null)
        or (role <> 'kepala_dusun' and scope_hamlet is null)
      )
    )
  );

create table if not exists public.subdistricts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  regency text not null default 'Tuban',
  created_at timestamptz not null default now()
);

create table if not exists public.villages (
  id uuid primary key default gen_random_uuid(),
  code text unique,
  subdistrict_id uuid references public.subdistricts(id) on delete set null,
  name text not null,
  subdistrict_name text not null,
  regency text not null default 'Tuban',
  created_at timestamptz not null default now(),
  unique (regency, subdistrict_name, name)
);

alter table public.villages
  add column if not exists code text;
alter table public.villages
  add column if not exists subdistrict_id uuid references public.subdistricts(id) on delete set null;

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  village_id uuid references public.villages(id) on delete set null,
  title text not null,
  body text not null,
  category text not null default 'Informasi',
  published_at date not null default current_date,
  is_pinned boolean not null default false,
  image_url text,
  image_path text,
  attachment_url text,
  attachment_path text,
  attachment_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.village_news (
  id uuid primary key default gen_random_uuid(),
  village_id uuid references public.villages(id) on delete set null,
  title text not null,
  excerpt text not null,
  body text not null default '',
  category text not null default 'Kegiatan',
  published_at date not null default current_date,
  read_time integer not null default 3 check (read_time > 0),
  image_url text not null default '',
  image_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.umkm_products (
  id uuid primary key default gen_random_uuid(),
  village_id uuid references public.villages(id) on delete set null,
  name text not null,
  description text not null default '',
  category text not null,
  price bigint not null check (price >= 0),
  seller_name text not null,
  seller_whatsapp text not null default '',
  seller_address text not null default '',
  image_url text not null default '',
  image_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.poskamling_shifts (
  id uuid primary key default gen_random_uuid(),
  village_id uuid references public.villages(id) on delete set null,
  date date not null,
  shift_time text not null,
  neighborhood text not null,
  members text[] not null default '{}',
  subdistrict text not null default 'Senori',
  village text not null default '',
  hamlet text not null default '',
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

create table if not exists public.rt_rw_records (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  subdistrict text not null check (length(pg_catalog.btrim(subdistrict)) > 0),
  village text not null check (length(pg_catalog.btrim(village)) > 0),
  hamlet text not null check (length(pg_catalog.btrim(hamlet)) > 0),
  name text not null check (length(pg_catalog.btrim(name)) > 0),
  gender text not null check (gender in ('Laki-laki', 'Perempuan')),
  nik text not null check (nik ~ '^[0-9]{16}$'),
  kk_number text not null check (kk_number ~ '^[0-9]{16}$'),
  rt text not null check (length(pg_catalog.btrim(rt)) > 0),
  rw text not null check (length(pg_catalog.btrim(rw)) > 0),
  address text not null check (length(pg_catalog.btrim(address)) > 0),
  presence_status text not null
    check (presence_status in ('Ada di rumah', 'Tidak di rumah')),
  health_status text not null
    check (health_status in ('Sehat', 'Sakit', 'Ibu Hamil')),
  siaga_status text not null check (siaga_status in ('Ya', 'Tidak')),
  poskamling_duty text not null default '',
  vehicle_duty text not null default '',
  dues_month date not null,
  dues_amount bigint not null default 0 check (dues_amount >= 0),
  dues_status text not null default 'Belum Lunas'
    check (dues_status in ('Lunas', 'Belum Lunas')),
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (latitude is null and longitude is null)
    or (
      latitude between -90 and 90
      and longitude between -180 and 180
    )
  )
);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  work_date date not null,
  check_in timestamptz not null,
  check_out timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, work_date),
  check (check_out is null or check_out >= check_in)
);

alter table public.posyandu_records
  add column if not exists rw text not null default '';
alter table public.posyandu_records
  add column if not exists rt text not null default '';
alter table public.posyandu_records
  add column if not exists male_residents integer not null default 0;
alter table public.posyandu_records
  add column if not exists female_residents integer not null default 0;
alter table public.posyandu_records
  drop constraint if exists posyandu_records_male_residents_check;
alter table public.posyandu_records
  add constraint posyandu_records_male_residents_check
  check (male_residents >= 0);
alter table public.posyandu_records
  drop constraint if exists posyandu_records_female_residents_check;
alter table public.posyandu_records
  add constraint posyandu_records_female_residents_check
  check (female_residents >= 0);

alter table public.attendance_records
  drop column if exists check_in_latitude,
  drop column if exists check_in_longitude,
  drop column if exists check_in_accuracy,
  drop column if exists check_out_latitude,
  drop column if exists check_out_longitude,
  drop column if exists check_out_accuracy;

create table if not exists public.bpd_activities (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  member_name text not null,
  village text not null,
  activity_name text not null check (length(pg_catalog.btrim(activity_name)) > 0),
  activity_date date not null,
  description text not null check (length(pg_catalog.btrim(description)) > 0),
  document_path text,
  created_at timestamptz not null default now(),
  check (
    document_path is null
    or document_path like submitted_by::text || '/%'
  )
);

create table if not exists public.aparatur_activities (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  member_name text not null,
  village text not null,
  activity_name text not null check (length(pg_catalog.btrim(activity_name)) > 0),
  activity_date date not null,
  description text not null check (length(pg_catalog.btrim(description)) > 0),
  document_path text,
  created_at timestamptz not null default now(),
  check (
    document_path is null
    or document_path like submitted_by::text || '/%'
  )
);

alter table public.announcements
  add column if not exists village_id uuid references public.villages(id) on delete set null;
alter table public.announcements
  add column if not exists image_url text;
alter table public.announcements
  add column if not exists image_path text;
alter table public.announcements
  add column if not exists attachment_url text;
alter table public.announcements
  add column if not exists attachment_path text;
alter table public.announcements
  add column if not exists attachment_name text;
alter table public.village_news
  add column if not exists village_id uuid references public.villages(id) on delete set null;
alter table public.village_news
  add column if not exists body text not null default '';
alter table public.village_news
  add column if not exists image_path text;
alter table public.umkm_products
  add column if not exists village_id uuid references public.villages(id) on delete set null;
alter table public.umkm_products
  add column if not exists description text not null default '';
alter table public.umkm_products
  add column if not exists seller_whatsapp text not null default '';
alter table public.umkm_products
  add column if not exists seller_address text not null default '';
alter table public.umkm_products
  add column if not exists image_path text;
alter table public.poskamling_shifts
  add column if not exists village_id uuid references public.villages(id) on delete set null;
alter table public.poskamling_shifts
  add column if not exists subdistrict text not null default 'Senori';
alter table public.poskamling_shifts
  add column if not exists village text not null default '';
alter table public.poskamling_shifts
  add column if not exists hamlet text not null default '';
alter table public.poskamling_shifts
  add column if not exists latitude double precision;
alter table public.poskamling_shifts
  add column if not exists longitude double precision;
alter table public.poskamling_shifts
  drop constraint if exists poskamling_shifts_latitude_check;
alter table public.poskamling_shifts
  add constraint poskamling_shifts_latitude_check
  check (latitude is null or latitude between -90 and 90);
alter table public.poskamling_shifts
  drop constraint if exists poskamling_shifts_longitude_check;
alter table public.poskamling_shifts
  add constraint poskamling_shifts_longitude_check
  check (longitude is null or longitude between -180 and 180);
alter table public.poskamling_shifts
  drop constraint if exists poskamling_shifts_coordinates_check;
alter table public.poskamling_shifts
  add constraint poskamling_shifts_coordinates_check
  check (
    (latitude is null and longitude is null)
    or (latitude is not null and longitude is not null)
  );

create index if not exists villages_regency_name_idx
  on public.villages (regency, name);
create unique index if not exists villages_code_key
  on public.villages (code);
create index if not exists announcements_village_published_at_idx
  on public.announcements (village_id, published_at desc);
create index if not exists village_news_village_published_at_idx
  on public.village_news (village_id, published_at desc);
create index if not exists umkm_products_village_created_at_idx
  on public.umkm_products (village_id, created_at desc);
create index if not exists poskamling_shifts_village_date_idx
  on public.poskamling_shifts (village_id, date, shift_time);
create index if not exists rt_rw_records_location_idx
  on public.rt_rw_records (subdistrict, village, rw, rt);
create index if not exists rt_rw_records_siaga_idx
  on public.rt_rw_records (siaga_status, health_status);
create index if not exists bpd_activities_date_created_idx
  on public.bpd_activities (activity_date desc, created_at desc);
create unique index if not exists user_roles_bpd_member_assignment_key
  on public.user_roles (bpd_member_name, bpd_member_village)
  where role = 'bpd';
create index if not exists aparatur_activities_date_created_idx
  on public.aparatur_activities (activity_date desc, created_at desc);
drop index if exists public.user_roles_aparatur_member_assignment_key;
create unique index if not exists user_roles_village_apparatus_member_assignment_key
  on public.user_roles (aparatur_member_name, aparatur_member_village)
  where role in (
    'kepala_desa',
    'sekretaris_desa',
    'kaur_keuangan',
    'kaur_perencanaan',
    'kaur_tata_usaha_dan_umum',
    'kasi_pemerintahan',
    'kasi_kesejahteraan',
    'kasi_pelayanan',
    'kepala_dusun'
  ) and aparatur_member_name is not null;

alter table public.subdistricts enable row level security;
alter table public.villages enable row level security;
alter table public.announcements enable row level security;
alter table public.village_news enable row level security;
alter table public.umkm_products enable row level security;
alter table public.poskamling_shifts enable row level security;
alter table public.rt_rw_records enable row level security;
alter table public.posyandu_records enable row level security;
alter table public.assignments enable row level security;
alter table public.apbdesa_records enable row level security;
alter table public.apbdesa_revenues enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.attendance_records enable row level security;
alter table public.bpd_activities enable row level security;
alter table public.aparatur_activities enable row level security;

create or replace function public.is_assignment_creator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as user_role
    where user_role.user_id = (select auth.uid())
      and user_role.role in (
        'admin',
        'superadmin',
        'kepala_desa',
        'sekretaris_desa'
      )
  );
$$;

revoke all on function public.is_assignment_creator() from public, anon, authenticated;
grant execute on function public.is_assignment_creator() to authenticated;

create or replace function public.can_create_assignment()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as user_role
    where user_role.user_id = (select auth.uid())
      and user_role.role in (
        'admin',
        'superadmin',
        'kepala_desa',
        'sekretaris_desa',
        'camat',
        'sekcam',
        'kasi_pemerintahan_kecamatan',
        'kasi_pmd_kecamatan',
        'kasi_kesra_kecamatan',
        'kasi_pelayanan_umum_kecamatan',
        'kasi_trantib_kecamatan'
      )
  );
$$;

revoke all on function public.can_create_assignment() from public, anon, authenticated;
grant execute on function public.can_create_assignment() to authenticated;

create or replace function public.can_assign_user(p_assignee_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as creator
    join public.user_roles as assignee
      on assignee.user_id = p_assignee_id
    where creator.user_id = (select auth.uid())
      and assignee.role is not null
      and (
        creator.role in ('admin', 'superadmin')
        or (
          creator.role in ('kepala_desa', 'sekretaris_desa')
          and nullif(pg_catalog.btrim(creator.scope_subdistrict), '') is not null
          and nullif(pg_catalog.btrim(creator.scope_village), '') is not null
          and assignee.scope_subdistrict = creator.scope_subdistrict
          and assignee.scope_village = creator.scope_village
        )
        or (
          creator.role in (
            'camat',
            'sekcam',
            'kasi_pemerintahan_kecamatan',
            'kasi_pmd_kecamatan',
            'kasi_kesra_kecamatan',
            'kasi_pelayanan_umum_kecamatan',
            'kasi_trantib_kecamatan'
          )
          and nullif(pg_catalog.btrim(creator.scope_subdistrict), '') is not null
          and assignee.scope_subdistrict = creator.scope_subdistrict
        )
      )
      and (
        creator.role not in ('kepala_desa', 'sekretaris_desa')
        or assignee.role <> 'kepala_desa'
      )
      and (
        creator.role not in (
          'camat',
          'sekcam',
          'kasi_pemerintahan_kecamatan',
          'kasi_pmd_kecamatan',
          'kasi_kesra_kecamatan',
          'kasi_pelayanan_umum_kecamatan',
          'kasi_trantib_kecamatan'
        )
        or assignee.role <> 'camat'
      )
  );
$$;

revoke all on function public.can_assign_user(uuid) from public, anon, authenticated;
grant execute on function public.can_assign_user(uuid) to authenticated;

create or replace function public.get_assignments()
returns table (
  id uuid,
  created_by uuid,
  assignee_id uuid,
  assignee_name text,
  title text,
  description text,
  assigned_at date,
  due_date date,
  attachment_path text,
  attachment_name text,
  status text,
  completion_note text,
  completion_attachment_path text,
  completion_attachment_name text,
  feedback_note text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by_name text,
  created_by_role text,
  created_by_scope_village text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    assignment.id,
    assignment.created_by,
    assignment.assignee_id,
    assignment.assignee_name,
    assignment.title,
    assignment.description,
    assignment.assigned_at,
    assignment.due_date,
    assignment.attachment_path,
    assignment.attachment_name,
    assignment.status,
    assignment.completion_note,
    assignment.completion_attachment_path,
    assignment.completion_attachment_name,
    assignment.feedback_note,
    assignment.created_at,
    assignment.updated_at,
    coalesce(
      nullif(pg_catalog.btrim(creator.raw_user_meta_data->>'full_name'), ''),
      nullif(pg_catalog.split_part(creator.email, '@', 1), ''),
      'Pengguna'
    ),
    creator_role.role,
    creator_role.scope_village
  from public.assignments as assignment
  join auth.users as creator
    on creator.id = assignment.created_by
  left join public.user_roles as creator_role
    on creator_role.user_id = assignment.created_by
  where (select auth.uid()) is not null
    and (
      assignment.created_by = (select auth.uid())
      or assignment.assignee_id = (select auth.uid())
      or (select public.is_assignment_creator())
    )
  order by assignment.due_date asc, assignment.created_at desc;
$$;

revoke all on function public.get_assignments() from public, anon, authenticated;
grant execute on function public.get_assignments() to authenticated;

create or replace function public.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as user_role
    where user_role.user_id = (select auth.uid())
      and user_role.role = 'superadmin'
  );
$$;

revoke all on function public.is_superadmin() from public, anon, authenticated;
grant execute on function public.is_superadmin() to authenticated;

create or replace function public.is_village_apparatus()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as user_role
    where user_role.user_id = (select auth.uid())
      and user_role.role in (
        'kepala_desa',
        'sekretaris_desa',
        'kaur_keuangan',
        'kaur_perencanaan',
        'kaur_tata_usaha_dan_umum',
        'kasi_pemerintahan',
        'kasi_kesejahteraan',
        'kasi_pelayanan',
        'kepala_dusun'
      )
  );
$$;

revoke all on function public.is_village_apparatus() from public, anon, authenticated;
grant execute on function public.is_village_apparatus() to authenticated;

drop policy if exists "Public can read Tuban subdistricts" on public.subdistricts;
drop policy if exists "Public can read Tuban villages" on public.villages;
drop policy if exists "Public can read announcements" on public.announcements;
drop policy if exists "Public can read village news" on public.village_news;
drop policy if exists "Public can read UMKM products" on public.umkm_products;
drop policy if exists "Public can read poskamling shifts" on public.poskamling_shifts;
drop policy if exists "Users can read their own role" on public.user_roles;
drop policy if exists "Authenticated users can read role permissions" on public.role_permissions;
drop policy if exists "Superadmins can insert role permissions" on public.role_permissions;
drop policy if exists "Superadmins can update role permissions" on public.role_permissions;
drop policy if exists "Superadmins can delete role permissions" on public.role_permissions;
drop policy if exists "Admins can create announcements" on public.announcements;
drop policy if exists "Admins can update announcements" on public.announcements;
drop policy if exists "Admins can delete announcements" on public.announcements;
drop policy if exists "Admins can create village news" on public.village_news;
drop policy if exists "Admins can update village news" on public.village_news;
drop policy if exists "Admins can delete village news" on public.village_news;
drop policy if exists "Admins can create UMKM products" on public.umkm_products;
drop policy if exists "Admins can update UMKM products" on public.umkm_products;
drop policy if exists "Admins can delete UMKM products" on public.umkm_products;
drop policy if exists "Admins can create Poskamling shifts" on public.poskamling_shifts;
drop policy if exists "Admins can update Poskamling shifts" on public.poskamling_shifts;
drop policy if exists "Admins can delete Poskamling shifts" on public.poskamling_shifts;
drop policy if exists "Public can read RT/RW records" on public.rt_rw_records;
drop policy if exists "Admins can create RT/RW records" on public.rt_rw_records;
drop policy if exists "Admins can update RT/RW records" on public.rt_rw_records;
drop policy if exists "Admins can delete RT/RW records" on public.rt_rw_records;
drop policy if exists "Public can read Posyandu records" on public.posyandu_records;
drop policy if exists "Admins can create Posyandu records" on public.posyandu_records;
drop policy if exists "Admins can update Posyandu records" on public.posyandu_records;
drop policy if exists "Admins can delete Posyandu records" on public.posyandu_records;
drop policy if exists "Users can read assignments" on public.assignments;
drop policy if exists "Assignment creators can create assignments" on public.assignments;
drop policy if exists "Public can read APBDesa records" on public.apbdesa_records;
drop policy if exists "Admins can create APBDesa records" on public.apbdesa_records;
drop policy if exists "Public can read APBDesa revenues" on public.apbdesa_revenues;
drop policy if exists "Users can read their own attendance" on public.attendance_records;
drop policy if exists "Admins can read BPD activities" on public.bpd_activities;
drop policy if exists "BPD members can submit activities" on public.bpd_activities;
drop policy if exists "Admins can read Aparatur activities" on public.aparatur_activities;
drop policy if exists "Aparatur members can submit activities" on public.aparatur_activities;

create policy "Public can read Tuban subdistricts"
  on public.subdistricts for select to anon, authenticated using (regency = 'Tuban');
create policy "Public can read Tuban villages"
  on public.villages for select to anon, authenticated using (regency = 'Tuban');
create policy "Public can read announcements"
  on public.announcements for select to anon, authenticated using (true);
create policy "Public can read village news"
  on public.village_news for select to anon, authenticated using (true);
create policy "Public can read UMKM products"
  on public.umkm_products for select to anon, authenticated using (true);
create policy "Public can read poskamling shifts"
  on public.poskamling_shifts for select to anon, authenticated using (true);
create policy "Public can read RT/RW records"
  on public.rt_rw_records for select to anon, authenticated using (true);
create policy "Public can read Posyandu records"
  on public.posyandu_records for select to anon, authenticated using (true);
create policy "Users can read assignments"
  on public.assignments for select to authenticated
  using (
    created_by = (select auth.uid())
    or assignee_id = (select auth.uid())
    or (select public.is_assignment_creator())
  );
create policy "Assignment creators can create assignments"
  on public.assignments for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (select public.can_create_assignment())
    and (select public.can_assign_user(assignee_id))
  );
create policy "Public can read APBDesa records"
  on public.apbdesa_records for select to anon, authenticated using (true);
create policy "Public can read APBDesa revenues"
  on public.apbdesa_revenues for select to anon, authenticated using (true);
create policy "Admins can create APBDesa records"
  on public.apbdesa_records for insert to authenticated
  with check (
    submitted_by = (select auth.uid())
    and (select public.is_announcement_editor())
  );
create policy "Users can read their own role"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Authenticated users can read role permissions"
  on public.role_permissions for select to authenticated using (true);
create policy "Superadmins can insert role permissions"
  on public.role_permissions for insert to authenticated
  with check ((select public.is_superadmin()));
create policy "Superadmins can update role permissions"
  on public.role_permissions for update to authenticated
  using ((select public.is_superadmin()))
  with check ((select public.is_superadmin()));
create policy "Superadmins can delete role permissions"
  on public.role_permissions for delete to authenticated
  using ((select public.is_superadmin()));
create policy "Users can read their own attendance"
  on public.attendance_records for select to authenticated
  using (
    user_id = (select auth.uid())
    and (select public.is_village_apparatus())
  );

create or replace function public.assign_initial_user_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_roles as existing_role (user_id, role)
  values (
    new.id,
    case
      when lower(coalesce(new.email, '')) = 'dartosuprobo@gmail.com'
        and new.email_confirmed_at is not null then 'superadmin'
      else null
    end
  )
  on conflict (user_id) do update
  set role = case
    when lower(coalesce(new.email, '')) = 'dartosuprobo@gmail.com'
      and new.email_confirmed_at is not null then 'superadmin'
    else existing_role.role
  end;
  return new;
end;
$$;

revoke all on function public.assign_initial_user_role() from public, anon, authenticated;

drop trigger if exists assign_initial_user_role on auth.users;
create trigger assign_initial_user_role
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function public.assign_initial_user_role();

insert into public.user_roles (user_id, role)
select id, 'superadmin'
from auth.users
where lower(email) = 'dartosuprobo@gmail.com'
  and email_confirmed_at is not null
on conflict (user_id) do update set role = 'superadmin';

create or replace function public.is_announcement_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as user_role
    where user_role.user_id = (select auth.uid())
      and user_role.role in ('admin', 'superadmin')
  );
$$;

revoke all on function public.is_announcement_editor() from public, anon, authenticated;
grant execute on function public.is_announcement_editor() to authenticated;

drop function if exists public.get_assignable_users();

create function public.get_assignable_users()
returns table (
  user_id uuid,
  role text,
  display_name text,
  email text,
  scope_subdistrict text,
  scope_village text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    user_role.user_id,
    user_role.role,
    coalesce(
      nullif(pg_catalog.btrim(auth_user.raw_user_meta_data->>'full_name'), ''),
      split_part(auth_user.email, '@', 1),
      'Pengguna'
    ) as display_name,
    auth_user.email,
    user_role.scope_subdistrict,
    user_role.scope_village
  from public.user_roles as user_role
  join auth.users as auth_user
    on auth_user.id = user_role.user_id
  where (select public.can_create_assignment())
    and (select public.can_assign_user(user_role.user_id))
  order by display_name, auth_user.email;
$$;

revoke all on function public.get_assignable_users() from public, anon, authenticated;
grant execute on function public.get_assignable_users() to authenticated;

drop function if exists public.get_manage_users();

create function public.get_manage_users()
returns table (
  user_id uuid,
  role text,
  display_name text,
  email text,
  is_active boolean,
  scope_subdistrict text,
  scope_village text,
  scope_hamlet text,
  bpd_member_name text,
  bpd_member_village text,
  aparatur_member_name text,
  aparatur_member_village text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    user_role.user_id,
    user_role.role,
    coalesce(
      nullif(pg_catalog.btrim(auth_user.raw_user_meta_data->>'full_name'), ''),
      split_part(auth_user.email, '@', 1),
      'Pengguna'
    ) as display_name,
    coalesce(auth_user.email, '') as email,
    (
      auth_user.banned_until is null
      or auth_user.banned_until <= pg_catalog.now()
    ) as is_active,
    user_role.scope_subdistrict,
    user_role.scope_village,
    user_role.scope_hamlet,
    user_role.bpd_member_name,
    user_role.bpd_member_village,
    user_role.aparatur_member_name,
    user_role.aparatur_member_village
  from public.user_roles as user_role
  join auth.users as auth_user
    on auth_user.id = user_role.user_id
  where (select public.is_superadmin())
  order by display_name, auth_user.email;
$$;

revoke all on function public.get_manage_users() from public, anon, authenticated;
grant execute on function public.get_manage_users() to authenticated;

create or replace function public.start_assignment(p_assignment_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.assignments
  set status = 'in_progress',
      updated_at = pg_catalog.now()
  where id = p_assignment_id
    and assignee_id = (select auth.uid())
    and status = 'pending';

  if not found then
    raise exception using errcode = 'P0001', message = 'Penugasan tidak dapat dimulai.';
  end if;
end;
$$;

revoke all on function public.start_assignment(uuid) from public, anon, authenticated;
grant execute on function public.start_assignment(uuid) to authenticated;

create or replace function public.submit_assignment(
  p_assignment_id uuid,
  p_completion_note text,
  p_completion_attachment_path text,
  p_completion_attachment_name text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if nullif(pg_catalog.btrim(p_completion_note), '') is null then
    raise exception using errcode = 'P0001', message = 'Uraian hasil penugasan wajib diisi.';
  end if;

  update public.assignments
  set status = 'submitted',
      completion_note = pg_catalog.btrim(p_completion_note),
      completion_attachment_path = p_completion_attachment_path,
      completion_attachment_name = p_completion_attachment_name,
      updated_at = pg_catalog.now()
  where id = p_assignment_id
    and assignee_id = (select auth.uid())
    and status in ('pending', 'in_progress', 'revision');

  if not found then
    raise exception using errcode = 'P0001', message = 'Hasil penugasan tidak dapat dikirim.';
  end if;
end;
$$;

revoke all on function public.submit_assignment(uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_assignment(uuid, text, text, text)
  to authenticated;

create or replace function public.review_assignment(
  p_assignment_id uuid,
  p_status text,
  p_feedback_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_status not in ('revision', 'completed') then
    raise exception using errcode = 'P0001', message = 'Status peninjauan tidak valid.';
  end if;
  if p_status = 'revision'
    and nullif(pg_catalog.btrim(p_feedback_note), '') is null then
    raise exception using errcode = 'P0001', message = 'Uraian revisi wajib diisi.';
  end if;

  update public.assignments
  set status = p_status,
      feedback_note = pg_catalog.btrim(p_feedback_note),
      updated_at = pg_catalog.now()
  where id = p_assignment_id
    and created_by = (select auth.uid())
    and (select public.can_create_assignment())
    and status = 'submitted';

  if not found then
    raise exception using errcode = 'P0001', message = 'Penugasan tidak dapat ditinjau.';
  end if;
end;
$$;

revoke all on function public.review_assignment(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.review_assignment(uuid, text, text)
  to authenticated;

create policy "Admins can read BPD activities"
  on public.bpd_activities for select to authenticated
  using ((select public.is_announcement_editor()));
create policy "BPD members can submit activities"
  on public.bpd_activities for insert to authenticated
  with check (
    submitted_by = (select auth.uid())
    and exists (
      select 1
      from public.user_roles as member_role
      where member_role.user_id = (select auth.uid())
        and member_role.role = 'bpd'
        and member_role.bpd_member_name = bpd_activities.member_name
        and member_role.bpd_member_village = bpd_activities.village
    )
  );

create policy "Admins can read Aparatur activities"
  on public.aparatur_activities for select to authenticated
  using ((select public.is_announcement_editor()));
create policy "Aparatur members can submit activities"
  on public.aparatur_activities for insert to authenticated
  with check (
    submitted_by = (select auth.uid())
    and (select public.is_village_apparatus())
    and exists (
      select 1
      from public.user_roles as member_role
      where member_role.user_id = (select auth.uid())
        and member_role.aparatur_member_name = aparatur_activities.member_name
        and member_role.aparatur_member_village = aparatur_activities.village
    )
  );

create policy "Admins can create announcements"
  on public.announcements for insert to authenticated
  with check ((select public.is_announcement_editor()));
create policy "Admins can update announcements"
  on public.announcements for update to authenticated
  using ((select public.is_announcement_editor()))
  with check ((select public.is_announcement_editor()));
create policy "Admins can create Posyandu records"
  on public.posyandu_records for insert to authenticated
  with check (
    submitted_by = (select auth.uid())
    and (select public.is_announcement_editor())
  );
create policy "Admins can update Posyandu records"
  on public.posyandu_records for update to authenticated
  using ((select public.is_announcement_editor()))
  with check ((select public.is_announcement_editor()));
create policy "Admins can delete Posyandu records"
  on public.posyandu_records for delete to authenticated
  using ((select public.is_announcement_editor()));
create policy "Admins can delete announcements"
  on public.announcements for delete to authenticated
  using ((select public.is_announcement_editor()));
create policy "Admins can create village news"
  on public.village_news for insert to authenticated
  with check ((select public.is_announcement_editor()));
create policy "Admins can update village news"
  on public.village_news for update to authenticated
  using ((select public.is_announcement_editor()))
  with check ((select public.is_announcement_editor()));
create policy "Admins can delete village news"
  on public.village_news for delete to authenticated
  using ((select public.is_announcement_editor()));
create policy "Admins can create UMKM products"
  on public.umkm_products for insert to authenticated
  with check ((select public.is_announcement_editor()));
create policy "Admins can update UMKM products"
  on public.umkm_products for update to authenticated
  using ((select public.is_announcement_editor()))
  with check ((select public.is_announcement_editor()));
create policy "Admins can delete UMKM products"
  on public.umkm_products for delete to authenticated
  using ((select public.is_announcement_editor()));
create policy "Admins can create Poskamling shifts"
  on public.poskamling_shifts for insert to authenticated
  with check ((select public.is_announcement_editor()));
create policy "Admins can update Poskamling shifts"
  on public.poskamling_shifts for update to authenticated
  using ((select public.is_announcement_editor()))
  with check ((select public.is_announcement_editor()));
create policy "Admins can delete Poskamling shifts"
  on public.poskamling_shifts for delete to authenticated
  using ((select public.is_announcement_editor()));
create policy "Admins can create RT/RW records"
  on public.rt_rw_records for insert to authenticated
  with check (
    submitted_by = (select auth.uid())
    and (select public.is_announcement_editor())
  );
create policy "Admins can update RT/RW records"
  on public.rt_rw_records for update to authenticated
  using ((select public.is_announcement_editor()))
  with check ((select public.is_announcement_editor()));
create policy "Admins can delete RT/RW records"
  on public.rt_rw_records for delete to authenticated
  using ((select public.is_announcement_editor()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'announcement-images',
  'announcement-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read announcement images" on storage.objects;
drop policy if exists "Admins can upload announcement images" on storage.objects;
drop policy if exists "Admins can update announcement images" on storage.objects;
drop policy if exists "Admins can delete announcement images" on storage.objects;

create policy "Public can read announcement images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'announcement-images');
create policy "Admins can upload announcement images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'announcement-images'
    and (select public.is_announcement_editor())
  );
create policy "Admins can update announcement images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'announcement-images'
    and (select public.is_announcement_editor())
  )
  with check (
    bucket_id = 'announcement-images'
    and (select public.is_announcement_editor())
  );
create policy "Admins can delete announcement images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'announcement-images'
    and (select public.is_announcement_editor())
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'announcement-files',
  'announcement-files',
  true,
  5242880,
  array['application/pdf']
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read announcement files" on storage.objects;
drop policy if exists "Admins can upload announcement files" on storage.objects;
drop policy if exists "Admins can update announcement files" on storage.objects;
drop policy if exists "Admins can delete announcement files" on storage.objects;

create policy "Public can read announcement files"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'announcement-files');
create policy "Admins can upload announcement files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'announcement-files'
    and (select public.is_announcement_editor())
  );
create policy "Admins can update announcement files"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'announcement-files'
    and (select public.is_announcement_editor())
  )
  with check (
    bucket_id = 'announcement-files'
    and (select public.is_announcement_editor())
  );
create policy "Admins can delete announcement files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'announcement-files'
    and (select public.is_announcement_editor())
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'assignment-files',
  'assignment-files',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png'
  ]
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Assignment participants can read files" on storage.objects;
drop policy if exists "Assignment users can upload files" on storage.objects;
drop policy if exists "Assignment users can delete files" on storage.objects;

create policy "Assignment participants can read files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'assignment-files'
    and exists (
      select 1
      from public.assignments as assignment
      where (
        assignment.created_by = (select auth.uid())
        or assignment.assignee_id = (select auth.uid())
        or (select public.is_assignment_creator())
      )
      and (
        assignment.attachment_path = storage.objects.name
        or assignment.completion_attachment_path = storage.objects.name
      )
    )
  );
create policy "Assignment users can upload files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'assignment-files'
    and storage.objects.name like (((select auth.uid())::text) || '/%')
    and (
      (select public.can_create_assignment())
      or exists (
        select 1
        from public.assignments as assignment
        where assignment.assignee_id = (select auth.uid())
          and assignment.status in ('pending', 'in_progress', 'revision')
      )
    )
  );
create policy "Assignment users can delete files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'assignment-files'
    and storage.objects.name like (((select auth.uid())::text) || '/%')
    and (
      (select public.can_create_assignment())
      or exists (
        select 1
        from public.assignments as assignment
        where assignment.assignee_id = (select auth.uid())
          and assignment.status in ('pending', 'in_progress', 'revision')
      )
    )
  );

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values (
    'apbdesa-spc-documents',
    'apbdesa-spc-documents',
    false,
    10485760,
    array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
  )
  on conflict (id) do update
  set name = excluded.name,
      public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

  drop policy if exists "Public can read APBDesa SPC documents" on storage.objects;
  drop policy if exists "Admins can upload APBDesa SPC documents" on storage.objects;
  drop policy if exists "Admins can delete APBDesa SPC documents" on storage.objects;

  create policy "Public can read APBDesa SPC documents"
    on storage.objects for select to anon, authenticated
    using (bucket_id = 'apbdesa-spc-documents');
  create policy "Admins can upload APBDesa SPC documents"
    on storage.objects for insert to authenticated
    with check (
      bucket_id = 'apbdesa-spc-documents'
      and storage.objects.name like (((select auth.uid())::text) || '/%')
      and (select public.is_announcement_editor())
    );
  create policy "Admins can delete APBDesa SPC documents"
    on storage.objects for delete to authenticated
    using (
      bucket_id = 'apbdesa-spc-documents'
      and (select public.is_announcement_editor())
    );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'village-news-images',
  'village-news-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read village news images" on storage.objects;
drop policy if exists "Admins can upload village news images" on storage.objects;
drop policy if exists "Admins can update village news images" on storage.objects;
drop policy if exists "Admins can delete village news images" on storage.objects;

create policy "Public can read village news images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'village-news-images');
create policy "Admins can upload village news images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'village-news-images'
    and (select public.is_announcement_editor())
  );
create policy "Admins can update village news images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'village-news-images'
    and (select public.is_announcement_editor())
  )
  with check (
    bucket_id = 'village-news-images'
    and (select public.is_announcement_editor())
  );
create policy "Admins can delete village news images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'village-news-images'
    and (select public.is_announcement_editor())
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'umkm-product-images',
  'umkm-product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read UMKM product images" on storage.objects;
drop policy if exists "Admins can upload UMKM product images" on storage.objects;
drop policy if exists "Admins can update UMKM product images" on storage.objects;
drop policy if exists "Admins can delete UMKM product images" on storage.objects;

create policy "Public can read UMKM product images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'umkm-product-images');
create policy "Admins can upload UMKM product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'umkm-product-images'
    and (select public.is_announcement_editor())
  );
create policy "Admins can update UMKM product images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'umkm-product-images'
    and (select public.is_announcement_editor())
  )
  with check (
    bucket_id = 'umkm-product-images'
    and (select public.is_announcement_editor())
  );
create policy "Admins can delete UMKM product images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'umkm-product-images'
    and (select public.is_announcement_editor())
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bpd-activity-documents',
  'bpd-activity-documents',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can read BPD activity documents" on storage.objects;
drop policy if exists "BPD members can upload their own activity documents" on storage.objects;
drop policy if exists "BPD members can delete their own activity documents" on storage.objects;

create policy "Admins can read BPD activity documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'bpd-activity-documents'
    and (select public.is_announcement_editor())
  );
create policy "BPD members can upload their own activity documents"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'bpd-activity-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1
      from public.user_roles as member_role
      where member_role.user_id = (select auth.uid())
        and member_role.role = 'bpd'
    )
  );
create policy "BPD members can delete their own activity documents"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'bpd-activity-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1
      from public.user_roles as member_role
      where member_role.user_id = (select auth.uid())
        and member_role.role = 'bpd'
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'aparatur-activity-documents',
  'aparatur-activity-documents',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can read Aparatur activity documents" on storage.objects;
drop policy if exists "Aparatur members can upload their own activity documents" on storage.objects;
drop policy if exists "Aparatur members can delete their own activity documents" on storage.objects;

create policy "Admins can read Aparatur activity documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'aparatur-activity-documents'
    and (select public.is_announcement_editor())
  );
create policy "Aparatur members can upload their own activity documents"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'aparatur-activity-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_village_apparatus())
  );
create policy "Aparatur members can delete their own activity documents"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'aparatur-activity-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_village_apparatus())
  );

drop function if exists public.record_attendance(text);
drop function if exists public.record_attendance(text, double precision, double precision, double precision);

create or replace function public.record_attendance(
  p_action text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_work_date date := pg_catalog.timezone('Asia/Jakarta', pg_catalog.now())::date;
  v_record public.attendance_records;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Silakan masuk terlebih dahulu.';
  end if;
  if p_action is null or p_action not in ('check_in', 'check_out') then
    raise exception using errcode = '22023', message = 'Jenis absensi tidak valid.';
  end if;
  if not (select public.is_village_apparatus()) then
    raise exception using errcode = '42501', message = 'Absensi hanya tersedia untuk perangkat desa.';
  end if;

  if p_action = 'check_in' then
    select * into v_record
    from public.attendance_records as attendance
    where attendance.user_id = v_user_id and attendance.work_date = v_work_date
    for update;
    if found then
      raise exception using errcode = 'P0001', message = 'Check-in hari ini sudah tercatat.';
    end if;

    insert into public.attendance_records (
      user_id,
      work_date,
      check_in
    )
    values (
      v_user_id,
      v_work_date,
      pg_catalog.now()
    )
    returning * into v_record;
  else
    update public.attendance_records
    set check_out = pg_catalog.now()
    where user_id = v_user_id
      and work_date = v_work_date
      and check_out is null
    returning * into v_record;
    if not found then
      raise exception using errcode = 'P0001', message = 'Tidak ada check-in aktif yang dapat diselesaikan.';
    end if;
  end if;

  return;
end;
$$;

revoke all on function public.record_attendance(text)
  from public, anon, authenticated;
grant execute on function public.record_attendance(text)
  to authenticated;

drop function if exists public.get_admin_attendance_records();
create function public.get_admin_attendance_records()
returns table (
  id uuid,
  work_date date,
  check_in timestamptz,
  check_out timestamptz,
  aparatur_member_name text,
  aparatur_member_village text,
  role text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    attendance.id,
    attendance.work_date,
    attendance.check_in,
    attendance.check_out,
    coalesce(
      nullif(pg_catalog.btrim(member_role.aparatur_member_name), ''),
      nullif(pg_catalog.btrim(auth_user.raw_user_meta_data->>'full_name'), ''),
      nullif(pg_catalog.split_part(auth_user.email, '@', 1), ''),
      'Pengguna'
    ),
    coalesce(
      nullif(pg_catalog.btrim(member_role.aparatur_member_village), ''),
      nullif(pg_catalog.btrim(member_role.scope_village), '')
    ),
    member_role.role
  from public.attendance_records as attendance
  join public.user_roles as member_role
    on member_role.user_id = attendance.user_id
  join auth.users as auth_user
    on auth_user.id = attendance.user_id
  where (select public.is_announcement_editor())
    and member_role.role in (
      'kepala_desa',
      'sekretaris_desa',
      'kaur_keuangan',
      'kaur_perencanaan',
      'kaur_tata_usaha_dan_umum',
      'kasi_pemerintahan',
      'kasi_kesejahteraan',
      'kasi_pelayanan',
      'kepala_dusun'
    )
  order by attendance.work_date desc, attendance.check_in desc;
$$;

revoke all on function public.get_admin_attendance_records() from public, anon, authenticated;
grant execute on function public.get_admin_attendance_records() to authenticated;

grant usage on schema public to anon, authenticated;
grant select on table public.subdistricts to anon, authenticated;
grant select on table public.villages to anon, authenticated;
revoke all on table public.user_roles from anon, authenticated;
grant select on table public.user_roles to authenticated;
grant select, insert, update, delete on table public.user_roles to service_role;
revoke all on table public.role_permissions from anon, authenticated;
grant select on table public.role_permissions to authenticated;
grant insert, update, delete on table public.role_permissions to authenticated;
grant select on table
  public.announcements,
  public.village_news,
  public.umkm_products,
  public.poskamling_shifts,
  public.posyandu_records,
  public.rt_rw_records
to anon, authenticated;
revoke all on table public.attendance_records from anon, authenticated;
grant select (
  id,
  user_id,
  work_date,
  check_in,
  check_out,
  created_at
) on table public.attendance_records to authenticated;
revoke all on table public.bpd_activities from anon, authenticated;
grant select, insert on table public.bpd_activities to authenticated;
revoke all on table public.aparatur_activities from anon, authenticated;
grant select, insert on table public.aparatur_activities to authenticated;
grant insert, update, delete on table public.announcements to authenticated;
grant insert, update, delete on table public.village_news to authenticated;
grant insert, update, delete on table public.umkm_products to authenticated;
grant insert, update, delete on table public.poskamling_shifts to authenticated;
revoke all on table public.rt_rw_records from anon, authenticated;
grant select on table public.rt_rw_records to anon, authenticated;
grant insert, update, delete on table public.rt_rw_records to authenticated;
revoke all on table public.posyandu_records from anon, authenticated;
grant select on table public.posyandu_records to anon, authenticated;
grant insert, update, delete on table public.posyandu_records to authenticated;
revoke all on table public.assignments from anon, authenticated;
grant select, insert on table public.assignments to authenticated;
revoke all on table public.apbdesa_records from anon, authenticated;
grant select on table public.apbdesa_records to anon, authenticated;
grant insert on table public.apbdesa_records to authenticated;
revoke all on table public.apbdesa_revenues from anon, authenticated;
grant select on table public.apbdesa_revenues to anon, authenticated;

notify pgrst, 'reload schema';
