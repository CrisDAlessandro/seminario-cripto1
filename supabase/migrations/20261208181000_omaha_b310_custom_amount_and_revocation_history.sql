CREATE OR REPLACE FUNCTION omaha_private.account_sale()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
 if i.monto>0 and i.transferido and i.fecha_pago>=date '2026-07-11' then
  who:=case when seller='Bahiano' then 'Bahiano' else 'Cristian' end;
  delete from public.notas_cliente where tipo='caja' and detalle->>'concepto'='dia_eliminado' and detalle->>'fecha'=i.fecha_pago::text;
  insert into public.notas_cliente(cliente_id,usuario_email,tipo,contenido,detalle)
  values(null,actor,'caja','Caja diaria: '||who||' recibió USD '||i.monto||' · Venta: '||c.nombre,
  jsonb_build_object('concepto','movimiento','origen','Omaha '||origin,'fecha',i.fecha_pago,'recibe',who,'monto',i.monto,'nombre',c.nombre,'cliente_id',c.id,'ingreso_id',i.id));
 elsif i.monto>0 and not i.transferido then
  insert into public.notas_cliente(cliente_id,usuario_email,tipo,contenido,detalle)
  values(c.id,actor,'venta_pendiente','Venta Omaha pendiente de recepción · USD '||i.monto||' · Recibe: '||seller,
  jsonb_build_object('concepto','venta_pendiente','ingreso_id',i.id,'cliente_id',c.id,'nombre',c.nombre,'servicio',c.servicio,'monto',i.monto,'fecha_pago',i.fecha_pago,'vendedor',seller,'origen',origin,'pendiente_transferencia',true));
 end if;
 return new;
end $function$;

CREATE OR REPLACE FUNCTION omaha_private.revoke_client(p_id bigint, p_reason text)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare c public.clientes; ev uuid:=gen_random_uuid();
begin
 select * into c from public.clientes where id=p_id and servicio in ('omaha_gold','omaha_platinum') for update;
 if not found then raise exception 'Membresía Omaha inexistente'; end if;
 if c.estado_manual='baja_operativa' then select event_id into ev from omaha_private.events where customer_id=p_id and payload->>'type'='baja' order by seq desc limit 1; return ev; end if;
 update public.clientes set estado_manual='baja_operativa', notas=concat_ws(' · ',nullif(notas,''),p_reason),acceso_drive=false where id=p_id returning * into c;
 perform omaha_private.enqueue(c,'baja',ev);
 insert into public.historial_cambios(usuario_email,accion,entidad,entidad_id,detalle) values(coalesce(auth.jwt()->>'email','Omaha One'),p_reason,'cliente',c.id,jsonb_build_object('servicio',c.servicio,'event_id',ev,'motivo',p_reason,'estado','baja_operativa'));
 insert into public.notas_cliente(cliente_id,usuario_email,tipo,contenido,detalle) values(c.id,coalesce(auth.jwt()->>'email','Omaha One'),'estado',p_reason,jsonb_build_object('servicio',c.servicio,'event_id',ev,'estado','baja_operativa'));
 return ev;
end $function$;