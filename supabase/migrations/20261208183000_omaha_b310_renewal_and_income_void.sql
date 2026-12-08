alter table omaha_private.events add column if not exists voided_at timestamptz, add column if not exists voided_sale jsonb;
CREATE OR REPLACE FUNCTION public.omaha_sale(p_request uuid, p_client_id bigint, p_name text, p_email text, p_plan text, p_paid date, p_amount numeric, p_notes text, p_income_notes text, p_seller text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.clientes; i public.ingresos; prior omaha_private.events; d date:=(now() at time zone 'America/Argentina/Buenos_Aires')::date;
 dur integer; price numeric; start_day date; kind text; fp jsonb; seller text:=coalesce(p_seller,''); transferred boolean;
begin
 if not public.omaha_operator() then raise exception 'No autorizado'; end if;
 if not exists(select 1 from omaha_private.settings where enabled) or not exists(select 1 from vault.decrypted_secrets where name='OMAHA_WEBHOOK_SECRET' and length(decrypted_secret)>=32) then raise exception 'Integración Omaha no habilitada'; end if;
 if p_request is null or p_plan is null or p_plan not in ('omaha_gold','omaha_platinum') or p_paid is null or p_paid>d or p_name is null or btrim(p_name)='' or p_email is null or lower(btrim(p_email)) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Datos de venta inválidos'; end if;
 dur:=case p_plan when 'omaha_gold' then 30 else 365 end; price:=p_amount;
 if p_amount is null or p_amount::text in ('NaN','Infinity','-Infinity') or p_amount<0 or p_amount<>round(p_amount,2) or p_paid+dur+1<d then raise exception 'Importe o fecha de venta inválidos'; end if;
 if seller not in ('','Cristian','Bahiano','Luigi','Jeremy') then raise exception 'Vendedor inválido'; end if;
 transferred:=price=0 or seller not in ('Luigi','Jeremy');
 p_email:=lower(btrim(p_email)); fp:=jsonb_build_array(p_client_id,btrim(p_name),p_email,p_plan,p_paid,p_amount,seller,p_notes,p_income_notes);
 perform pg_advisory_xact_lock(hashtextextended('omaha-email:'||p_email,0));
 select * into prior from omaha_private.events where event_id=p_request;
 if found then
  if prior.voided_at is not null then raise exception 'Esta operación fue anulada'; end if;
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
end $function$;
create or replace function public.omaha_delete_income(p_income_id bigint) returns jsonb
language plpgsql security definer set search_path='' as $function$
declare i public.ingresos; c public.clientes; ev omaha_private.events; prev omaha_private.events;
 latest_baja bigint; latest_sale bigint; correction uuid; next_kind text; action text:='solo_contabilidad'; actor text;
begin
 if not public.omaha_operator() then raise exception 'No autorizado'; end if;
 select * into i from public.ingresos where id=p_income_id and servicio in ('omaha_gold','omaha_platinum');
 if not found then
  if exists(select 1 from omaha_private.events where voided_sale->>'id'=p_income_id::text) then return jsonb_build_object('duplicate',true); end if;
  raise exception 'Ingreso Omaha inexistente';
 end if;
 perform pg_advisory_xact_lock(hashtextextended('omaha-email:'||lower(btrim(i.email)),0));
 select * into c from public.clientes where id=i.cliente_id for update;
 select * into ev from omaha_private.events where sale_id=p_income_id for update;
 if not found or c.id is null then raise exception 'Ingreso sin membresía o evento asociado';end if;
 select coalesce(max(seq),0) into latest_baja from omaha_private.events where customer_id=c.id and payload->>'type'='baja';
 select max(seq) into latest_sale from omaha_private.events where customer_id=c.id and sale_id is not null and voided_at is null and seq>latest_baja;
 if c.estado_manual='activo' and ev.seq>latest_baja then
  if ev.seq is distinct from latest_sale then raise exception 'Para anular pagos del período activo, eliminá primero la renovación más reciente';end if;
  select * into prev from omaha_private.events where customer_id=c.id and sale_id is not null and voided_at is null and seq>latest_baja and seq<ev.seq order by seq desc limit 1;
  if prev.event_id is null or (prev.payload->>'expires_at')::date+1 < (now() at time zone 'America/Argentina/Buenos_Aires')::date then
   perform omaha_private.revoke_client(c.id,'Baja Omaha por anulación de ingreso');
   action:='baja';
  else
   next_kind:=case when c.servicio<>prev.payload->>'plan' then 'cambio_plan' else 'renovacion' end;
   update public.clientes set servicio=prev.payload->>'plan',fecha_inicio=(prev.payload->>'starts_at')::date,fecha_vencimiento=(prev.payload->>'expires_at')::date,
    duracion_dias=case when prev.payload->>'plan'='omaha_gold' then 30 else 365 end,
    monto=(select monto from public.ingresos where id=prev.sale_id),vendedor=coalesce((select vendedor from public.ingresos where id=prev.sale_id),''),transferido=coalesce((select transferido from public.ingresos where id=prev.sale_id),true)
    where id=c.id returning * into c;
   correction:=gen_random_uuid();perform omaha_private.enqueue(c,next_kind,correction);action:='renovacion_revertida';
  end if;
 end if;
 update omaha_private.events set voided_at=now(),voided_sale=to_jsonb(i),sale_id=null,
  state=case when state='pending' then 'superseded' else state end,
  finished_at=case when state='pending' then now() else finished_at end
  where event_id=ev.event_id;
 delete from public.notas_cliente where detalle->>'ingreso_id'=p_income_id::text;
 delete from public.ingresos where id=p_income_id;
 actor:=coalesce(auth.jwt()->>'email','Omaha One');
 insert into public.historial_cambios(usuario_email,accion,entidad,entidad_id,detalle)
 values(actor,'eliminó ingreso Omaha','cliente',c.id,jsonb_build_object('ingreso_id',p_income_id,'servicio',i.servicio,'monto',i.monto,'evento_original',ev.event_id,'efecto',action));
 insert into public.notas_cliente(cliente_id,usuario_email,tipo,contenido,detalle)
 values(c.id,actor,'estado','Ingreso Omaha anulado · USD '||i.monto,jsonb_build_object('servicio',i.servicio,'ingreso_anulado_id',p_income_id,'efecto',action));
 return jsonb_build_object('duplicate',false,'effect',action);
end $function$;
revoke all on function public.omaha_delete_income(bigint) from public,anon;
grant execute on function public.omaha_delete_income(bigint) to authenticated;
