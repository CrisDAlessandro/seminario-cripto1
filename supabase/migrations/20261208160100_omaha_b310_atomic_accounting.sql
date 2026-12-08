-- Complete atomic accounting for the Omaha sale.
create function omaha_private.account_sale() returns trigger language plpgsql set search_path='' as $$
declare i public.ingresos; c public.clientes; who text; seller text; origin text; actor text;
begin
 if new.sale_id is null then return new; end if;
 select * into i from public.ingresos where id=new.sale_id;
 select * into c from public.clientes where id=new.customer_id;
 actor:=coalesce(auth.jwt()->>'email','Omaha One');
 seller:=coalesce(nullif(i.vendedor,''),'Cristian');
 origin:=new.payload->>'type';
 insert into public.historial_cambios(usuario_email,accion,entidad,entidad_id,detalle)
 values(actor,'venta Omaha · '||origin,'cliente',c.id,jsonb_build_object('servicio',c.servicio,'monto',i.monto,'ingreso_id',i.id,'event_id',new.event_id,'recibe',seller));
 insert into public.notas_cliente(cliente_id,usuario_email,tipo,contenido,detalle)
 values(c.id,actor,case when origin='alta' then 'alta' when origin='reactivacion' then 'reactivación' else 'renovación' end,
 'Omaha One · '||origin||' · USD '||i.monto,
 jsonb_build_object('servicio',c.servicio,'monto',i.monto,'recibe',seller,'ingreso_id',i.id,'event_id',new.event_id,'pendiente_transferencia',not i.transferido));
 if i.transferido and i.fecha_pago>=date '2026-07-11' then
  who:=case when seller='Bahiano' then 'Bahiano' else 'Cristian' end;
  delete from public.notas_cliente where tipo='caja' and detalle->>'concepto'='dia_eliminado' and detalle->>'fecha'=i.fecha_pago::text;
  insert into public.notas_cliente(cliente_id,usuario_email,tipo,contenido,detalle)
  values(null,actor,'caja','Caja diaria: '||who||' recibió USD '||i.monto||' · Venta: '||c.nombre,
  jsonb_build_object('concepto','movimiento','origen','Omaha '||origin,'fecha',i.fecha_pago,'recibe',who,'monto',i.monto,'nombre',c.nombre,'cliente_id',c.id,'ingreso_id',i.id));
 elsif not i.transferido then
  insert into public.notas_cliente(cliente_id,usuario_email,tipo,contenido,detalle)
  values(c.id,actor,'venta_pendiente','Venta Omaha pendiente de recepción · USD '||i.monto||' · Recibe: '||seller,
  jsonb_build_object('concepto','venta_pendiente','ingreso_id',i.id,'cliente_id',c.id,'nombre',c.nombre,'servicio',c.servicio,'monto',i.monto,'fecha_pago',i.fecha_pago,'vendedor',seller,'origen',origin,'pendiente_transferencia',true));
 end if;
 return new;
end $$;
revoke all on function omaha_private.account_sale() from public,anon,authenticated;
create trigger omaha_account_sale after insert on omaha_private.events for each row execute function omaha_private.account_sale();
-- Only allow authorized finance operators to see/modify Omaha notes/history.
create function public.omaha_protected_reference(p_client bigint,p_detail jsonb) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.clientes c where c.servicio in ('omaha_gold','omaha_platinum') and (c.id=p_client or c.id::text=p_detail->>'cliente_id'))
 or exists(select 1 from public.ingresos i where i.servicio in ('omaha_gold','omaha_platinum') and i.id::text=p_detail->>'ingreso_id')
 or coalesce(p_detail->>'servicio' in ('omaha_gold','omaha_platinum'),false)
$$;
revoke all on function public.omaha_protected_reference(bigint,jsonb) from public;
grant execute on function public.omaha_protected_reference(bigint,jsonb) to anon,authenticated;
create policy omaha_notes_protect on public.notas_cliente as restrictive for all to anon,authenticated
 using (public.omaha_operator() or not public.omaha_protected_reference(cliente_id,detalle))
 with check (public.omaha_operator() or not public.omaha_protected_reference(cliente_id,detalle));
create policy omaha_history_protect on public.historial_cambios as restrictive for all to anon,authenticated
 using (public.omaha_operator() or not public.omaha_protected_reference(case when entidad='cliente' then entidad_id else null end,detalle))
 with check (public.omaha_operator() or not public.omaha_protected_reference(case when entidad='cliente' then entidad_id else null end,detalle));
