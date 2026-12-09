create table if not exists public.sb_tx(
  id text primary key,
  type text not null check (type in ('orders','bookings')),
  data jsonb not null check (pg_column_size(data) < 3000000),
  created_at timestamptz not null default now());
alter table public.sb_tx enable row level security;
revoke all on public.sb_tx from anon, authenticated;
grant insert on public.sb_tx to anon, authenticated;
grant select, update on public.sb_tx to authenticated;
drop policy if exists tx_insert on public.sb_tx;
create policy tx_insert on public.sb_tx for insert to anon, authenticated with check (true);
drop policy if exists tx_admin on public.sb_tx;
create policy tx_admin on public.sb_tx for all to authenticated
 using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'))
 with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

-- stok berkurang saat pesan, kembali saat pembayaran ditolak
create or replace function public.sb_stock() returns trigger language plpgsql security definer set search_path=public as $$
declare i jsonb; q int; sign int; n int;
begin
  if new.type<>'orders' then return new; end if;
  if tg_op='INSERT' then sign:=-1;
  elsif new.data->>'pay'='Ditolak' and old.data->>'pay' is distinct from 'Ditolak' then sign:=1;
  else return new; end if;
  for i in select * from jsonb_array_elements(new.data->'items') loop
    q:=(i->>1)::int;
    if q<1 then raise exception 'Jumlah tidak valid'; end if;
    if new.data->>'k'='Produk' then
      update products set stock=stock+sign*q where id::text=i->>0 and stock+sign*q>=0;
    else
      update menu_items set stock=stock+sign*q where id::text=i->>0 and stock+sign*q>=0;
    end if;
    get diagnostics n = row_count;
    if n=0 and sign<0 then raise exception 'Stok tidak cukup atau item tidak ditemukan'; end if;
  end loop;
  return new;
end $$;
drop trigger if exists sb_stock on public.sb_tx;
create trigger sb_stock before insert or update on public.sb_tx for each row execute function public.sb_stock();

-- aksi pelanggan: batalkan booking / konfirmasi sudah bayar
create or replace function public.sb_action(p_id text,p_action text) returns void language sql security definer set search_path=public as $$
  update sb_tx set data=jsonb_set(data,'{s}','"Cancelled"') where id=p_id and p_action='cancel' and data->>'s'='Menunggu konfirmasi';
  update sb_tx set data=jsonb_set(data,'{pay}','"Menunggu"') where id=p_id and p_action='paid' and data->>'pay'='Belum dibayar';
$$;
create or replace function public.sb_status(p_ids text[]) returns table(id text,s text,pay text,proc text) language sql security definer set search_path=public as $$
  select t.id,t.data->>'s',t.data->>'pay',t.data->>'proc' from sb_tx t where t.id=any(p_ids);
$$;
grant execute on function public.sb_action(text,text), public.sb_status(text[]) to anon, authenticated;

alter publication supabase_realtime add table public.sb_tx;
