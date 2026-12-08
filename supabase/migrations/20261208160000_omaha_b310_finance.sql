-- Omaha B310: private commercial outbox, atomic sales, manual/automatic revocation.
-- Disabled until the operator configures the shared secret and explicitly enables it.
begin;
create schema if not exists omaha_private;
revoke all on schema omaha_private from public, anon, authenticated;
create table omaha_private.operators (uid uuid primary key references auth.users(id) on delete cascade);
-- Existing confirmed accounts are the only two existing finance operators; no future signup inherits access.
insert into omaha_private.operators select id from auth.users where email_confirmed_at is not null;
create table omaha_private.settings (id boolean primary key default true check(id), enabled boolean not null default false);
insert into omaha_private.settings default values;
create table omaha_private.events (
 event_id uuid primary key, customer_id bigint not null references public.clientes(id), seq bigint not null check(seq>0),
 payload jsonb not null, sale_id bigint references public.ingresos(id), request_fingerprint jsonb,
 state text not null default 'pending' check(state in ('pending','applied','attention','superseded')),
 attempts integer not null default 0, next_attempt timestamptz not null default now(),
 response jsonb, http_status integer, created_at timestamptz not null default now(), finished_at timestamptz,
 unique(customer_id,seq), unique(sale_id)
);
create index omaha_events_due on omaha_private.events(next_attempt,created_at) where state='pending';
alter table omaha_private.operators enable row level security;
alter table omaha_private.settings enable row level security;
alter table omaha_private.events enable row level security;
revoke all on all tables in schema omaha_private from public,anon,authenticated;
create function public.omaha_operator() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from omaha_private.operators where uid=auth.uid())
$$;
revoke all on function public.omaha_operator() from public;
grant execute on function public.omaha_operator() to anon,authenticated;
create policy omaha_clients_read on public.clientes as restrictive for select to anon,authenticated
 using (servicio is distinct from 'omaha_gold' and servicio is distinct from 'omaha_platinum' or public.omaha_operator());
create policy omaha_income_read on public.ingresos as restrictive for select to anon,authenticated
 using (servicio is distinct from 'omaha_gold' and servicio is distinct from 'omaha_platinum' or public.omaha_operator());
-- Existing client policies allow anonymous writes. Prevent bypassing the commercial RPCs.
create function omaha_private.guard_client() returns trigger language plpgsql set search_path='' as $$
declare old_o boolean:=false; new_o boolean:=false;
begin
 if tg_op<>'INSERT' then old_o:=coalesce(old.servicio in ('omaha_gold','omaha_platinum'),false); end if;
 if tg_op<>'DELETE' then new_o:=coalesce(new.servicio in ('omaha_gold','omaha_platinum'),false); end if;
 if (old_o or new_o) and current_user in ('anon','authenticated') then
  if tg_op<>'UPDATE' or not public.omaha_operator() then raise exception 'Omaha: use el circuito comercial autorizado'; end if;
  if (to_jsonb(old)-array['nombre','notas','vendedor','transferido','telefono']) is distinct from (to_jsonb(new)-array['nombre','notas','vendedor','transferido','telefono']) then
   raise exception 'Omaha: use alta, renovación o baja comercial';
  end if;
 end if;
 if tg_op='DELETE' then return old; end if; return new;
end $$;
create trigger omaha_guard_client before insert or update or delete on public.clientes for each row execute function omaha_private.guard_client();
create function omaha_private.guard_income() returns trigger language plpgsql set search_path='' as $$
declare old_o boolean:=false; new_o boolean:=false;
begin
 if tg_op<>'INSERT' then old_o:=coalesce(old.servicio in ('omaha_gold','omaha_platinum'),false); end if;
 if tg_op<>'DELETE' then new_o:=coalesce(new.servicio in ('omaha_gold','omaha_platinum'),false); end if;
 if (old_o or new_o) and current_user in ('anon','authenticated') then
  if tg_op<>'UPDATE' or not public.omaha_operator() then raise exception 'Omaha: movimiento comercial protegido'; end if;
  if (to_jsonb(old)-array['notas','vendedor','transferido']) is distinct from (to_jsonb(new)-array['notas','vendedor','transferido']) then
   raise exception 'Omaha: movimiento comercial protegido';
  end if;
 end if;
 if tg_op='DELETE' then return old; end if; return new;
end $$;
create trigger omaha_guard_income before insert or update or delete on public.ingresos for each row execute function omaha_private.guard_income();
create unique index omaha_one_email on public.clientes(lower(btrim(email))) where servicio in ('omaha_gold','omaha_platinum');
create function omaha_private.enqueue(c public.clientes, p_type text, p_id uuid, p_sale bigint default null, p_fingerprint jsonb default null)
 returns bigint language plpgsql set search_path='' as $$
declare n bigint;
begin
 select coalesce(max(seq),0)+1 into n from omaha_private.events where customer_id=c.id;
 -- On revocation suppress old unsent activations; a later paid reactivation is an independent event.
 if p_type='baja' then
  update omaha_private.events set state='superseded',finished_at=now() where customer_id=c.id and state='pending';
 end if;
 insert into omaha_private.events(event_id,customer_id,seq,payload,sale_id,request_fingerprint)
 values(p_id,c.id,n,jsonb_build_object('event_id',p_id::text,'type',p_type,'customer_id','CLI-'||c.id::text,
 'seq',n,'email',lower(btrim(c.email)),'name',c.nombre,'plan',c.servicio,
 'starts_at',c.fecha_inicio,'expires_at',c.fecha_vencimiento),p_sale,p_fingerprint);
 return n;
end $$;
create function public.omaha_sale(p_request uuid,p_client_id bigint,p_name text,p_email text,p_plan text,p_paid date,p_amount numeric,p_notes text,p_income_notes text,p_seller text)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.clientes; i public.ingresos; prior omaha_private.events; d date:=(now() at time zone 'America/Argentina/Buenos_Aires')::date;
 dur integer; price numeric; start_day date; kind text; fp jsonb; seller text:=coalesce(p_seller,''); transferred boolean;
begin
 if not public.omaha_operator() then raise exception 'No autorizado'; end if;
 if not exists(select 1 from omaha_private.settings where enabled) or not exists(select 1 from vault.decrypted_secrets where name='OMAHA_WEBHOOK_SECRET' and length(decrypted_secret)>=32) then raise exception 'Integración Omaha no habilitada'; end if;
 if p_request is null or p_plan is null or p_plan not in ('omaha_gold','omaha_platinum') or p_paid is null or p_paid>d or p_name is null or btrim(p_name)='' or p_email is null or lower(btrim(p_email)) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Datos de venta inválidos'; end if;
 dur:=case p_plan when 'omaha_gold' then 30 else 365 end; price:=case p_plan when 'omaha_gold' then 19 else 190 end;
 if p_amount is distinct from price or p_paid+dur+1<d then raise exception 'Importe o fecha de venta inválidos'; end if;
 if seller not in ('','Cristian','Bahiano','Luigi','Jeremy') then raise exception 'Vendedor inválido'; end if;
 transferred:=seller not in ('Luigi','Jeremy');
 p_email:=lower(btrim(p_email)); fp:=jsonb_build_array(p_client_id,btrim(p_name),p_email,p_plan,p_paid,p_amount,seller,p_notes,p_income_notes);
 perform pg_advisory_xact_lock(hashtextextended('omaha-email:'||p_email,0));
 select * into prior from omaha_private.events where event_id=p_request;
 if found then
  if prior.request_fingerprint is distinct from fp then raise exception 'Identificador de operación en conflicto'; end if;
  select * into c from public.clientes where id=prior.customer_id;
  select * into i from public.ingresos where id=prior.sale_id;
  return jsonb_build_object('cliente',to_jsonb(c),'ingreso',to_jsonb(i),'duplicate',true,'event_id',prior.event_id);
 end if;
 if p_client_id is not null then
  select * into c from public.clientes where id=p_client_id for update;
  if not found or c.servicio not in ('omaha_gold','omaha_platinum') or lower(btrim(c.email)) is distinct from p_email then raise exception 'Membresía o correo no coincide'; end if;
 else
  select * into c from public.clientes where lower(btrim(email))=p_email and servicio in ('omaha_gold','omaha_platinum') for update;
 end if;
 if c.id is not null then
  select * into i from public.ingresos where cliente_id=c.id and servicio=p_plan and fecha_pago=p_paid and monto=price order by id desc limit 1;
  if found then
   select * into prior from omaha_private.events where sale_id=i.id;
   if not found then raise exception 'Venta existente sin evento: requiere revisión'; end if;
   return jsonb_build_object('cliente',to_jsonb(c),'ingreso',to_jsonb(i),'duplicate',true,'event_id',prior.event_id);
  end if;
  kind:=case when c.estado_manual is distinct from 'activo' or c.fecha_vencimiento+1<d then 'reactivacion' when c.servicio<>p_plan then 'cambio_plan' else 'renovacion' end;
  start_day:=case when c.estado_manual='activo' then greatest(p_paid,coalesce(c.fecha_vencimiento,p_paid)) else p_paid end;
  if start_day+dur+1<d then raise exception 'Membresía ya vencida'; end if;
  update public.clientes set nombre=btrim(p_name),servicio=p_plan,fecha_inicio=start_day,fecha_vencimiento=start_day+dur,monto=price,duracion_dias=dur,
    estado_manual='activo',deuda_restante=0,acceso_drive=false,notas=coalesce(p_notes,''),vendedor=seller,transferido=transferred where id=c.id returning * into c;
 else
  kind:='alta';start_day:=p_paid;
  insert into public.clientes(nombre,email,servicio,fecha_inicio,fecha_vencimiento,monto,duracion_dias,estado_manual,deuda_restante,acceso_drive,notas,vendedor,transferido)
  values(btrim(p_name),p_email,p_plan,start_day,start_day+dur,price,dur,'activo',0,false,coalesce(p_notes,''),seller,transferred) returning * into c;
 end if;
 insert into public.ingresos(cliente_id,cliente_nombre,email,servicio,monto,fecha_pago,notas,vendedor,transferido)
 values(c.id,c.nombre,c.email,p_plan,price,p_paid,coalesce(p_income_notes,''),seller,transferred) returning * into i;
 perform omaha_private.enqueue(c,kind,p_request,i.id,fp);
 return jsonb_build_object('cliente',to_jsonb(c),'ingreso',to_jsonb(i),'duplicate',false,'event_id',p_request);
end $$;
revoke all on function public.omaha_sale(uuid,bigint,text,text,text,date,numeric,text,text,text) from public,anon;
grant execute on function public.omaha_sale(uuid,bigint,text,text,text,date,numeric,text,text,text) to authenticated;
create function omaha_private.revoke_client(p_id bigint,p_reason text) returns uuid language plpgsql set search_path='' as $$
declare c public.clientes; ev uuid:=gen_random_uuid();
begin
 select * into c from public.clientes where id=p_id and servicio in ('omaha_gold','omaha_platinum') for update;
 if not found then raise exception 'Membresía Omaha inexistente'; end if;
 if c.estado_manual='baja_operativa' then select event_id into ev from omaha_private.events where customer_id=p_id and payload->>'type'='baja' order by seq desc limit 1; return ev; end if;
 update public.clientes set estado_manual='baja_operativa', notas=concat_ws(' · ',nullif(notas,''),p_reason),acceso_drive=false where id=p_id returning * into c;
 perform omaha_private.enqueue(c,'baja',ev);
 return ev;
end $$;
create function public.omaha_baja(p_client_id bigint) returns uuid language plpgsql security definer set search_path='' as $$
begin
 if not public.omaha_operator() then raise exception 'No autorizado'; end if;
 return omaha_private.revoke_client(p_client_id,'Baja manual Omaha');
end $$;
revoke all on function public.omaha_baja(bigint) from public,anon;
grant execute on function public.omaha_baja(bigint) to authenticated;
create function public.omaha_status() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.omaha_operator() then raise exception 'No autorizado'; end if;
 return jsonb_build_object('enabled',exists(select 1 from omaha_private.settings where enabled) and exists(select 1 from vault.decrypted_secrets where name='OMAHA_WEBHOOK_SECRET' and length(decrypted_secret)>=32),
 'memberships',coalesce((select jsonb_agg(jsonb_build_object('customer_id',customer_id,'state',state,'event_id',event_id,'type',payload->>'type','http_status',http_status,'attempts',attempts,'outcome',response->>'outcome','error',response->>'error')) from (select distinct on(customer_id) * from omaha_private.events order by customer_id,seq desc) s),'[]'::jsonb));
end $$;
revoke all on function public.omaha_status() from public,anon;
grant execute on function public.omaha_status() to authenticated;
-- Signing and dispatch are exclusively performed by the privileged scheduled worker.
create extension if not exists http with schema extensions;
create extension if not exists pg_cron;
create function omaha_private.worker() returns void language plpgsql set search_path='' as $$
declare sec text; ts text; body text; sig text; e omaha_private.events; c record; res extensions.http_response; j jsonb; code integer; delay interval; state_new text;
begin
 if not pg_try_advisory_xact_lock(31012026) then return; end if;
 if not exists(select 1 from omaha_private.settings where enabled) then return; end if;
 select decrypted_secret into sec from vault.decrypted_secrets where name='OMAHA_WEBHOOK_SECRET';
 if sec is null or length(sec)<32 then return; end if;
 for c in select id from public.clientes where servicio in ('omaha_gold','omaha_platinum') and estado_manual='activo' and fecha_vencimiento+2<=(now() at time zone 'America/Argentina/Buenos_Aires')::date for update skip locked loop
  perform omaha_private.revoke_client(c.id,'Baja automática Omaha: un día de gracia agotado');
 end loop;
 perform set_config('http.curlopt_timeout_ms','12000',true);
 perform set_config('http.curlopt_connecttimeout_ms','3000',true);
 perform set_config('http.curlopt_followlocation','0',true);
 for e in select a.* from omaha_private.events a where a.state='pending' and a.next_attempt<=now()
  and not exists(select 1 from omaha_private.events b where b.customer_id=a.customer_id and b.seq<a.seq and b.state='pending')
  order by case when a.payload->>'type'='baja' then 0 else 1 end,a.created_at limit 4 for update skip locked loop
  body:=e.payload::text;ts:=floor(extract(epoch from clock_timestamp()))::bigint::text;
  sig:='sha256='||encode(extensions.hmac(convert_to(ts||'.'||body,'UTF8'),convert_to(sec,'UTF8'),'sha256'),'hex');
  code:=null;j:=null;state_new:='pending';
  begin
   select * into res from extensions.http(('POST','https://app.seminariocripto.com.ar/api/integrations/ingresos/events',
    array[extensions.http_header('x-omaha-timestamp',ts),extensions.http_header('x-omaha-signature',sig)],
    'application/json',body)::extensions.http_request);
   code:=res.status;
   begin j:=res.content::jsonb; exception when others then j:=jsonb_build_object('error','invalid_response'); end;
   if code=200 and j->>'event_id'=e.event_id::text and j->>'ok'='true' and j->>'outcome'='applied' then state_new:='applied';
   elsif code between 400 and 499 and code not in (408,429) or code=200 then state_new:='attention';
   end if;
  exception when others then j:=jsonb_build_object('error','transport_failure'); end;
  delay:=case when e.attempts=0 then interval '1 minute' when e.attempts=1 then interval '5 minutes' else interval '30 minutes' end;
  update omaha_private.events set state=state_new,attempts=attempts+1,response=j,http_status=code,next_attempt=now()+delay,
   finished_at=case when state_new='pending' then null else now() end where event_id=e.event_id;
 end loop;
end $$;
revoke all on all functions in schema omaha_private from public,anon,authenticated;
select cron.schedule('omaha-b310-worker','* * * * *','select omaha_private.worker()');
commit;
