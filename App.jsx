import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const LOGO_SRC = "/logo.png";

// ─── Auth errors → español ────────────────────────────────────────────────────
function traducirError(msg) {
  if (!msg) return "Ocurrió un error inesperado";
  const m = msg.toLowerCase();
  if (m.includes("invalid login")||m.includes("invalid credentials")||m.includes("wrong password")) return "Email o contraseña incorrectos";
  if (m.includes("email not confirmed")) return "El email no fue confirmado. Revisá tu casilla";
  if (m.includes("too many requests")||m.includes("rate limit")) return "Demasiados intentos. Esperá unos minutos";
  if (m.includes("user not found")) return "No existe una cuenta con ese email";
  if (m.includes("network")||m.includes("fetch")) return "Error de conexión. Verificá tu internet";
  if (m.includes("password")) return "La contraseña no cumple los requisitos";
  if (m.includes("email")) return "El email ingresado no es válido";
  return msg;
}

// ─── CSS responsivo global ────────────────────────────────────────────────────
const MOBILE_CSS = `
  *{box-sizing:border-box;}
  html{scroll-behavior:smooth;}
  body{margin:0;background:#f6f8fb;color:#101828;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;}\n  body:has(.sc-dark){background:#05070b!important;}
  button,input,select,textarea{font-family:inherit;-webkit-appearance:none;appearance:none;}
  button{transition:transform .16s ease, box-shadow .16s ease, background .16s ease, border-color .16s ease, opacity .16s ease, color .16s ease;}
  button:not(:disabled):hover{transform:translateY(-1px);}
  button:disabled{cursor:not-allowed;opacity:.55;}
  button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:none;}
  input::placeholder,textarea::placeholder{color:#98a2b3;opacity:1;}
  input,select,textarea{transition:border-color .16s ease, box-shadow .16s ease, background .16s ease;}
  input:focus,select:focus,textarea:focus{box-shadow:0 0 0 4px rgba(31,78,121,.10)!important;border-color:#1f4e79!important;}
  .sc-dark input:focus,.sc-dark select:focus,.sc-dark textarea:focus{box-shadow:0 0 0 4px rgba(212,162,58,.18)!important;border-color:#d4a23a!important;}
  .sc-dark select{
    color-scheme:dark!important;
    background-color:#050a12!important;
    color:#f8fafc!important;
    border-color:#334155!important;
    transition:border-color .12s ease, box-shadow .12s ease!important;
  }
  .sc-dark select:focus{
    background-color:#050a12!important;
    border-color:#d4a23a!important;
    box-shadow:0 0 0 4px rgba(212,162,58,.18)!important;
  }
  .sc-dark select option,
  .sc-dark select optgroup,
  .sc-dark option{
    background-color:#050a12!important;
    color:#f8fafc!important;
  }
  .sc-dark select option:checked,
  .sc-dark select option:hover,
  .sc-dark option:checked{
    background:#d4a23a!important;
    background-color:#d4a23a!important;
    color:#0b0f17!important;
  }
  table tbody tr{transition:background .14s ease, box-shadow .14s ease;}
  table tbody tr:hover{background:rgba(31,78,121,.045)!important;}
  ::selection{background:rgba(31,78,121,.18);}
  ::-webkit-scrollbar{width:10px;height:10px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:rgba(100,116,139,.35);border-radius:999px;border:2px solid transparent;background-clip:content-box;}
  ::-webkit-scrollbar-thumb:hover{background:rgba(31,78,121,.52);border:2px solid transparent;background-clip:content-box;}

  .sc-app-shell{background:
    radial-gradient(circle at 14% 0%, rgba(31,78,121,.055), transparent 28%),
    radial-gradient(circle at 86% 8%, rgba(200,145,31,.055), transparent 24%),
    linear-gradient(180deg,#fbfcfe 0%,#f6f8fb 48%,#eef2f6 100%);}
  .sc-dark{background:linear-gradient(180deg,#05070b 0%,#090d14 50%,#05070b 100%);}

  .sc-topbar{position:relative;z-index:1;background:rgba(255,255,255,.98);border:1px solid rgba(226,232,240,.98);box-shadow:0 12px 34px rgba(16,24,40,.055);backdrop-filter:blur(10px);}
  .sc-dark .sc-topbar{background:rgba(13,18,27,.94);border-color:#273244;box-shadow:0 18px 46px rgba(0,0,0,.40);}

  .sc-card-premium{transition:transform .16s ease, box-shadow .16s ease, border-color .16s ease, background .16s ease;}
  .sc-card-premium:hover{box-shadow:0 16px 38px rgba(16,24,40,.085)!important;border-color:rgba(31,78,121,.22)!important;}
  .sc-dark .sc-card-premium:hover{box-shadow:0 18px 42px rgba(0,0,0,.34)!important;border-color:rgba(214,163,55,.34)!important;}
  .sc-soft-card{background:rgba(255,255,255,.96);border:1px solid rgba(224,229,236,.96);box-shadow:0 10px 30px rgba(16,24,40,.055);}
  .sc-dark .sc-soft-card{background:rgba(13,18,27,.94);border-color:#273244;box-shadow:0 18px 42px rgba(0,0,0,.34);}
  .sc-section-title{letter-spacing:-.035em;}
  .sc-action-icon{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;}

  .sc-header img{filter:drop-shadow(0 8px 16px rgba(178,124,24,.18));}
  .sc-nav button{min-height:42px;}
  .sc-table-wrap{border:1px solid rgba(226,232,240,.96);border-radius:18px;overflow:hidden!important;background:#fff;box-shadow:0 8px 24px rgba(16,24,40,.030);}
  .sc-dark .sc-table-wrap{background:#111827;border-color:#263754;}
  .sc-hist-table{border-collapse:separate!important;border-spacing:0!important;}
  .sc-hist-table th:first-child, .sc-hist-table td:first-child{padding-left:18px!important;}
  .sc-hist-table th:last-child, .sc-hist-table td:last-child{padding-right:18px!important;}
  .sc-tl-item{box-shadow:0 1px 0 rgba(16,24,40,.02);}

  .sc-dark .sc-search-input,
  .sc-dark .sc-search-input:focus{
    border-color:#d4a23a!important;
    box-shadow:0 0 0 4px rgba(212,162,58,.18), inset 0 0 0 1px rgba(212,162,58,.22)!important;
  }

  .sc-dark input[type="date"]{
    color-scheme:dark!important;
    -webkit-appearance:none!important;
    appearance:none!important;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='18' rx='2' ry='2'/%3E%3Cline x1='16' y1='2' x2='16' y2='6'/%3E%3Cline x1='8' y1='2' x2='8' y2='6'/%3E%3Cline x1='3' y1='10' x2='21' y2='10'/%3E%3C/svg%3E")!important;
    background-repeat:no-repeat!important;
    background-position:right 10px center!important;
    background-size:16px 16px!important;
    padding-right:36px!important;
  }
  .sc-dark input[type="date"]::-webkit-calendar-picker-indicator{
    filter:invert(1) brightness(3) contrast(1.25)!important;
    opacity:0!important;
    cursor:pointer!important;
    background:transparent!important;
    color:#fff!important;
  }

  @media(max-width:640px){
    .sc-header{flex-direction:column!important;align-items:flex-start!important;gap:12px!important;}
    .sc-nav{width:100%!important;display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px!important;}
    .sc-nav button,.sc-nav a{font-size:12px!important;padding:8px 6px!important;text-align:center!important;}
    .sc-pad{padding:16px!important;}
    .sc-criticos{grid-template-columns:1fr!important;}
    .sc-metrics{grid-template-columns:repeat(2,1fr)!important;}
    .sc-table-wrap{overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;}
    .sc-card-row{flex-direction:column!important;}
    .sc-hide-mobile{display:none!important;}
    .sc-filters{gap:6px!important;}
    .sc-filters button{font-size:11px!important;padding:5px 10px!important;}
    .sc-form-grid{grid-template-columns:1fr!important;}
    .sc-hist-table td,.sc-hist-table th{padding:8px!important;font-size:12px!important;}
    .sc-tl-item{flex-direction:column!important;gap:4px!important;}
  }
  @keyframes pulse{0%,100%{opacity:.7}50%{opacity:.3}}
`;

function injectCSS() {
  if (document.getElementById("sc-mobile-css")) return;
  const el = document.createElement("style");
  el.id = "sc-mobile-css";
  el.textContent = MOBILE_CSS;
  document.head.appendChild(el);
}
injectCSS();
function applyDateColorScheme(dark) {
  let el = document.getElementById("sc-date-scheme");
  if (!el) { el = document.createElement("style"); el.id = "sc-date-scheme"; document.head.appendChild(el); }
  el.textContent = dark
    ? `input[type="date"]{color-scheme:dark;}input[type="date"]::-webkit-calendar-picker-indicator{opacity:0!important;cursor:pointer!important;}`
    : `input[type="date"]{color-scheme:light;}`;
}

// ─── Utilidades de fecha ──────────────────────────────────────────────────────
function getToday() { return new Date(); }
function toISODate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function addDays(ds, days) {
  const d = new Date(`${ds}T12:00:00`); d.setDate(d.getDate()+Number(days||0)); return d;
}
function addCalendarMonths(ds, months){
  const base=parseISODate(ds);
  if(!base||Number.isNaN(base.getTime()))return null;
  const m=Math.max(0,Math.floor(Number(months)||0));
  const y=base.getFullYear();
  const month=base.getMonth()+m;
  const day=base.getDate();
  const first=new Date(y,month,1,12,0,0);
  const lastDay=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  return new Date(first.getFullYear(),first.getMonth(),Math.min(day,lastDay),12,0,0);
}
function mesesTraderPorMontoPagado(monto,tarifa=svcAmount("mensual")){
  return Math.max(0,Math.floor(safeNum(monto)/tarifa));
}
function dateOnly(ds){
  if(!ds)return null;
  return String(ds).slice(0,10);
}
function parseISODate(ds) {
  const d=dateOnly(ds);
  return d ? new Date(`${d}T12:00:00`) : null;
}
function formatDate(ds) {
  const d=dateOnly(ds);
  if (!d) return "-";
  return new Intl.DateTimeFormat("es-AR").format(new Date(`${d}T12:00:00`));
}
function formatDateTime(ts) {
  if (!ts) return "-";
  return new Intl.DateTimeFormat("es-AR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(ts));
}
function diffDays(a,b) {
  const da=new Date(a.getFullYear(),a.getMonth(),a.getDate());
  const db=new Date(b.getFullYear(),b.getMonth(),b.getDate());
  return Math.floor((db-da)/86400000);
}
function monthKey(ds) {
  const d=parseISODate(ds);
  if(!d||Number.isNaN(d.getTime()))return null;
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
}
function monthLabel(key) {
  const [y,m]=key.split("-");
  const raw=new Intl.DateTimeFormat("es-AR",{month:"long",year:"numeric"}).format(new Date(Number(y),Number(m)-1,1));
  return raw.charAt(0).toUpperCase()+raw.slice(1);
}
function isSameMonth(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth();}

function startOfWeekMonday(date){
  const d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12,0,0);
  const day=d.getDay();
  const diff=(day===0?-6:1-day);
  d.setDate(d.getDate()+diff);
  return d;
}
function endOfWeekMonday(date){
  const d=startOfWeekMonday(date);
  d.setDate(d.getDate()+6);
  return d;
}
function weekKeyFromDate(date){return toISODate(startOfWeekMonday(date));}
function weekLabelFromStart(startISO){
  const s=parseISODate(startISO);
  if(!s)return "-";
  const e=new Date(s);e.setDate(e.getDate()+6);
  return `${formatDate(toISODate(s))} al ${formatDate(toISODate(e))}`;
}
function weekDayLabel(ds){
  const d=parseISODate(ds);
  if(!d)return "-";
  const raw=new Intl.DateTimeFormat("es-AR",{weekday:"short",day:"2-digit",month:"2-digit"}).format(d);
  return raw.charAt(0).toUpperCase()+raw.slice(1);
}

// ─── Negocio ──────────────────────────────────────────────────────────────────
const GRACE_DAYS=3, WARN_DAYS=2;
const INICIO_INGRESOS_HISTORICOS="2026-03";
const PAGE={base:10,venc:10,deud:3,clases:3,ing:10,crit:3,hist:15,dorm:10,caja:10};

function safeNum(v){const n=Number(v);return Number.isFinite(n)?n:0;}
function money(v){return `USD ${safeNum(v)}`;}

function normCajaText(v){
  return String(v||"")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .trim()
    .toLowerCase();
}

function normalizeServicio(v){
  const raw=String(v||"").trim().toLowerCase();
  if(raw==="mensual"||raw==="plan trader"||raw==="trader")return "mensual";
  if(raw==="anual"||raw==="plan inversor"||raw==="inversor")return "anual";
  if(raw==="clases"||raw==="clase")return "clases";
  if(raw==="publicidad"||raw==="publicitario"||raw==="ads"||raw==="ad")return "publicidad";
  return raw||"mensual";
}
function isOmaha(v){return ["omaha_gold","omaha_platinum"].includes(normalizeServicio(v));}
function isCurso(v){return ["mensual","anual"].includes(normalizeServicio(v));}
function svcLabel(v){
  const s=normalizeServicio(v);
  if(s==="omaha_gold") return "Omaha Gold";
  if(s==="omaha_platinum") return "Omaha Platinum";
  if(s==="mensual") return "Plan trader";
  if(s==="anual")   return "Plan inversor";
  if(s==="publicidad") return "Publicidad";
  if(s==="qubits") return "Qubits";
  return "Clases";
}
function svcAmount(v){
  const s=normalizeServicio(v);
  if(s==="omaha_gold")return 19;
  if(s==="omaha_platinum")return 190;
  if(s==="mensual")return 40;
  if(s==="anual")return 400;
  if(s==="publicidad")return 150;
  if(s==="qubits")return 1000;
  return 0;
}
function svcDuration(v){const s=normalizeServicio(v);return ["mensual","omaha_gold"].includes(s)?30:["anual","omaha_platinum"].includes(s)?365:0;}
function isValidEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);}
function classRangeLabel(fi){
  if(!fi)return"-";
  const s=parseISODate(fi),e=addDays(fi,27);
  const fmt=d=>new Intl.DateTimeFormat("es-AR",{month:"long"}).format(d);
  return isSameMonth(s,e)?fmt(s):`${fmt(s)} / ${fmt(e)}`;
}
function resolveDueDate(c){
  if(c.fecha_vencimiento)return c.fecha_vencimiento;
  const dur=Number(c.duracion_dias||0);
  if(["clases","publicidad"].includes(normalizeServicio(c.servicio))||!c.fecha_inicio||dur<=0)return null;
  return toISODate(addDays(c.fecha_inicio,dur));
}
// Vencimiento de saldo pendiente, independiente del inicio de acceso al plan.
function cronogramaDeuda(c,ingresos,today=getToday()){
  const pagos=(ingresos||[]).filter(i=>{
    if(normalizeServicio(i.servicio)!==normalizeServicio(c.servicio))return false;
    if(i.cliente_id!=null)return String(i.cliente_id)===String(c.id);
    const email=String(c.email||"").trim().toLowerCase();
    return !!email&&email===String(i.email||"").trim().toLowerCase();
  }).filter(i=>i.fecha_pago).sort((a,b)=>String(b.fecha_pago).localeCompare(String(a.fecha_pago))||String(b.created_at||"").localeCompare(String(a.created_at||""))||safeNum(b.id)-safeNum(a.id));
  const base=parseISODate(pagos[0]?.fecha_pago||c.fecha_inicio);
  if(!base||Number.isNaN(base.getTime()))return {fecha:null,dias:null};
  const notas=String(c.notas||pagos[0]?.notas||"");
  // Una fecha expresamente pactada (p. ej. "Debe pagar 255 USD 26/12") prevalece.
  const m=notas.match(/(?:debe\s+pagar|pr[oó]ximo\s+pago|vence|vencimiento|cuota|saldo)[^·\n]*?\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}|\d{2}))?(?![\d/-])/i);
  let due=null;
  if(m){
    const day=Number(m[1]),month=Number(m[2]);
    let year=m[3]?Number(m[3]):base.getFullYear();
    if(year<100)year+=2000;
    const make=y=>new Date(y,month-1,day,12);
    let candidate=make(year);
    if(!m[3]&&diffDays(base,candidate)<0)candidate=make(year+1);
    if(candidate.getMonth()===month-1&&candidate.getDate()===day)due=candidate;
  }
  if(!due)due=addCalendarMonths(toISODate(base),1);
  if(!due)return {fecha:null,dias:null};
  return {fecha:toISODate(due),dias:diffDays(today,due)};
}

function etiquetaCronogramaDeuda(dias){
  return dias==null?"Sin fecha":dias>0?`En ${dias} días`:dias===0?"Vence hoy":`Vencido hace ${Math.abs(dias)} días`;
}

function computeClient(c){
  const today=getToday();
  const servicio=normalizeServicio(c.servicio);
  const cNorm={...c,servicio};
  const isClases=servicio==="clases";
  const isPublicidad=servicio==="publicidad";
  const vencimiento=resolveDueDate(c);
  let estadoSistema="activo",dias=null;
  if(cNorm.estado_manual==="baja_operativa"){estadoSistema="baja";}
  else if(isClases){estadoSistema=cNorm.estado_manual==="finalizado"?"finalizado":"clases";}
  else if(isPublicidad){estadoSistema="publicidad";}
  else if(cNorm.estado_manual==="sacar"){estadoSistema="sacar";}
  else if(vencimiento){
    const due=parseISODate(vencimiento);
    dias=diffDays(today,due);
    if(today>due){const ov=diffDays(due,today);estadoSistema=ov<=(isOmaha(servicio)?1:GRACE_DAYS)?"gracia":"vencido";}
  }
  return{...cNorm,isClases,isPublicidad,vencimiento,dias,duracion_dias:safeNum(cNorm.duracion_dias),estadoSistema,
    class_range_label:isClases?classRangeLabel(cNorm.fecha_inicio):null,
    class_end_date:isClases&&cNorm.fecha_inicio?toISODate(addDays(cNorm.fecha_inicio,27)):null};
}

// ─── Analytics ───────────────────────────────────────────────────────────────
function buildDailySeriesForMonth(ingresos,year,month){
  const end=new Date(year,month+1,0);
  const rows=Array.from({length:end.getDate()},(_,i)=>({day:i+1,label:String(i+1).padStart(2,"0"),total:0,mensual:0,anual:0,clases:0,publicidad:0,omaha_gold:0,omaha_platinum:0,qubits:0,ventas:0}));
  ingresos.forEach(i=>{
    if(!i.fecha_pago)return;
    const d=parseISODate(i.fecha_pago);
    if(!d||d.getFullYear()!==year||d.getMonth()!==month)return;
    const row=rows[d.getDate()-1];
    const m=safeNum(i.monto);
    row.total+=m;row.ventas+=1;
    const servicio=normalizeServicio(i.servicio);
    if(row[servicio]!==undefined)row[servicio]+=m;
  });
  return rows;
}
function buildBreakdown(arr){
  const b={mensual:0,anual:0,clases:0,publicidad:0,omaha_gold:0,omaha_platinum:0,qubits:0};
  arr.forEach(i=>{const servicio=normalizeServicio(i.servicio);if(b[servicio]!==undefined)b[servicio]+=safeNum(i.monto);});
  return b;
}
function metodoPagoDesdeIngreso(i){
  const directo=String(i?.metodo_pago||i?.metodoPago||"").trim();
  if(directo)return directo;
  const notas=String(i?.notas||"");
  const m=notas.match(/M[eé]todo de pago\s*:\s*([^·\n]+)/i);
  return (m?.[1]||"Sin especificar").trim();
}
function notasConMetodoPago(notas,metodo){
  const limpio=String(notas||"").replace(/\s*·?\s*M[eé]todo de pago\s*:\s*[^·\n]+/ig,"").trim();
  const metodoOk=String(metodo||"").trim();
  if(!metodoOk)return limpio;
  return limpio?`${limpio} · Método de pago: ${metodoOk}`:`Método de pago: ${metodoOk}`;
}
function buildMetodoPagoBreakdown(arr){
  const map=new Map();
  (arr||[]).forEach(i=>{
    const metodo=metodoPagoDesdeIngreso(i);
    if(!map.has(metodo))map.set(metodo,{key:metodo,label:metodo,total:0,count:0});
    const r=map.get(metodo);
    r.total+=safeNum(i.monto);
    r.count+=1;
  });
  return Array.from(map.values()).sort((a,b)=>b.total-a.total||a.label.localeCompare(b.label));
}
function ingresoPersonaKey(i){
  const persona=personaKeyFromData({nombre:i?.cliente_nombre,email:i?.email});
  if(persona)return persona;
  return i?.cliente_id?`id:${i.cliente_id}`:`ingreso:${i?.id||""}`;
}
function prevMonthKey(key){
  const [y,m]=String(key||"").split("-").map(Number);
  if(!y||!m)return null;
  return monthKey(toISODate(new Date(y,m-2,1)));
}
function renovablesPorMes(ingresos){
  const servicios=["mensual","anual","clases"];
  const map=new Map();
  (ingresos||[]).forEach(i=>{
    const servicio=normalizeServicio(i.servicio);
    if(!servicios.includes(servicio)||!i.fecha_pago)return;
    const mk=monthKey(i.fecha_pago);
    const persona=ingresoPersonaKey(i);
    if(!mk||!persona)return;
    if(!map.has(mk))map.set(mk,new Set());
    map.get(mk).add(persona);
  });
  return map;
}
function calcularTasaRenovacionMensual(ingresos,key){
  const mk=String(key||"");
  const prevKey=prevMonthKey(mk);
  if(!mk||!prevKey)return{tasa:null,renovaron:0,base:0};
  const personas=renovablesPorMes(ingresos);
  const prev=personas.get(prevKey)||new Set();
  const cur=personas.get(mk)||new Set();
  if(prev.size===0)return{tasa:null,renovaron:0,base:0};
  let renovaron=0;
  prev.forEach(p=>{if(cur.has(p))renovaron++;});
  return{tasa:(renovaron/prev.size)*100,renovaron,base:prev.size};
}
function ingresoListaItem(i,servicio,pKey){
  return{
    key:String(i?.id||`${pKey||"sin-key"}-${i?.fecha_pago||""}-${i?.created_at||""}-${safeNum(i?.monto)}`),
    clienteId:i?.cliente_id||null,
    personaKey:pKey,
    nombre:i?.cliente_nombre||i?.nombre||"Sin nombre",
    email:i?.email||"",
    fecha:i?.fecha_pago||i?.created_at||"",
    monto:safeNum(i?.monto),
    metodo:metodoPagoDesdeIngreso(i),
    servicio
  };
}
function uniqueItemsByPersona(items){
  const map=new Map();
  (items||[]).forEach(it=>{
    if(!it?.personaKey)return;
    if(!map.has(it.personaKey))map.set(it.personaKey,it);
  });
  return Array.from(map.values()).sort((a,b)=>String(a.nombre||"").localeCompare(String(b.nombre||""),"es"));
}
function buildAltasRenovacionesMensual(ingresos){
  const vistos=new Map();
  const rows=new Map();
  const emptyRow=key=>({
    key,
    mensualAlta:0,mensualRenovacion:0,
    anualAlta:0,anualRenovacion:0,
    clasesAlta:0,clasesRenovacion:0,
    omahaGoldAlta:0,omahaGoldRenovacion:0,omahaPlatinumAlta:0,omahaPlatinumRenovacion:0,
    total:0,renovaciones:0,tasaRenovacion:null,baseMesAnterior:0,renovaronMesAnterior:0,
    items:[],
    mensualAltaItems:[],mensualRenovacionItems:[],
    anualAltaItems:[],anualRenovacionItems:[],
    clasesAltaItems:[],clasesRenovacionItems:[],
    omahaGoldAltaItems:[],omahaGoldRenovacionItems:[],omahaPlatinumAltaItems:[],omahaPlatinumRenovacionItems:[],
    tasaRenovacionItems:[]
  });
  (ingresos||[])
    .filter(i=>(["mensual","anual","clases"].includes(normalizeServicio(i.servicio))||isOmaha(i.servicio))&&i.fecha_pago)
    .slice()
    .sort((a,b)=>String(a.fecha_pago||"").localeCompare(String(b.fecha_pago||""))||String(a.created_at||"").localeCompare(String(b.created_at||"")))
    .forEach(i=>{
      const mk=monthKey(i.fecha_pago);
      if(!rows.has(mk))rows.set(mk,emptyRow(mk));
      const r=rows.get(mk);
      const servicio=normalizeServicio(i.servicio);
      const pKey=isOmaha(servicio)?`omaha:${i.cliente_id||ingresoPersonaKey(i)}`:ingresoPersonaKey(i);
      const ya=vistos.has(pKey);
      const item=ingresoListaItem(i,servicio,pKey);
      r.items.push(item);
      if(servicio==="mensual"){
        if(ya){r.mensualRenovacion+=1;r.mensualRenovacionItems.push(item);}
        else {r.mensualAlta+=1;r.mensualAltaItems.push(item);}
      }else if(servicio==="anual"){
        if(ya){r.anualRenovacion+=1;r.anualRenovacionItems.push(item);}
        else {r.anualAlta+=1;r.anualAltaItems.push(item);}
      }else if(servicio==="clases"){
        if(ya){r.clasesRenovacion+=1;r.clasesRenovacionItems.push(item);}
        else {r.clasesAlta+=1;r.clasesAltaItems.push(item);}
      }else if(isOmaha(servicio)){
        const key=servicio==="omaha_gold"?"omahaGold":"omahaPlatinum";
        const field=key+(ya?"Renovacion":"Alta");r[field]++;r[field+"Items"].push(item);
      }
      r.total+=1;
      vistos.set(pKey,true);
    });
  const out=Array.from(rows.values()).sort((a,b)=>a.key.localeCompare(b.key));
  out.forEach(r=>{
    r.renovaciones=safeNum(r.mensualRenovacion)+safeNum(r.anualRenovacion)+safeNum(r.clasesRenovacion)+safeNum(r.omahaGoldRenovacion)+safeNum(r.omahaPlatinumRenovacion);
    const tasa=calcularTasaRenovacionMensual(ingresos,r.key);
    r.baseMesAnterior=tasa.base;
    r.tasaRenovacion=tasa.tasa;
    r.renovaronMesAnterior=tasa.renovaron;
    const prev=rows.get(prevMonthKey(r.key));
    const prevPersonas=new Set((prev?.items||[]).filter(it=>!isOmaha(it.servicio)).map(it=>it.personaKey).filter(Boolean));
    r.tasaRenovacionItems=uniqueItemsByPersona((r.items||[]).filter(it=>prevPersonas.has(it.personaKey)));
    ["items","mensualAltaItems","mensualRenovacionItems","anualAltaItems","anualRenovacionItems","clasesAltaItems","clasesRenovacionItems","omahaGoldAltaItems","omahaGoldRenovacionItems","omahaPlatinumAltaItems","omahaPlatinumRenovacionItems"].forEach(k=>{
      r[k]=(r[k]||[]).slice().sort((a,b)=>String(a.fecha||"").localeCompare(String(b.fecha||""))||String(a.nombre||"").localeCompare(String(b.nombre||""),"es"));
    });
  });
  return out;
}
function esIngresoHistorico(i){
  const key=monthKey(i?.fecha_pago);
  return !!key&&key>=INICIO_INGRESOS_HISTORICOS;
}
function totalIngresosHistoricosPorMes(ingresos){
  const meses=new Map();
  ingresos.forEach(i=>{
    if(!esIngresoHistorico(i))return;
    const key=monthKey(i.fecha_pago);
    meses.set(key,(meses.get(key)||0)+safeNum(i.monto));
  });
  return Array.from(meses.values()).reduce((a,v)=>a+v,0);
}

// ─── XLSX export ─────────────────────────────────────────────────────────────
function exportXLSX(rows,cols,filename){
  function prettyTitle(name){
    return String(name||"exportacion.xlsx")
      .replace(/\.xlsx$/i,"")
      .replace(/[_-]+/g," ")
      .replace(/\s+/g," ")
      .trim()
      .replace(/\b\w/g,m=>m.toUpperCase())||"Exportación";
  }
  function isNumericCol(key,label){
    const s=`${key||""} ${label||""}`.toLowerCase();
    return /(monto|total|deuda|resta|dias|días|pagado|cobrado|ingreso|cantidad|ventas|saldo)/.test(s);
  }
  function isDateCol(key,label){
    const s=`${key||""} ${label||""}`.toLowerCase();
    return /(fecha|vencimiento|inicio|mes)/.test(s);
  }
  function cleanValue(v,col){
    if(v==null)return "";
    const key=String(col.key||"").toLowerCase();
    const label=String(col.label||"").toLowerCase();
    if(isNumericCol(key,label)){
      const n=Number(String(v).replace(/[^\d.-]/g,""));
      if(Number.isFinite(n))return n;
    }
    return String(v);
  }
  function estimateWidth(col,values){
    const key=String(col.key||"").toLowerCase();
    const label=String(col.label||"").toLowerCase();
    const maxLen=Math.max(
      String(col.label||"").length,
      ...values.slice(0,250).map(v=>String(v??"").length)
    );
    if(label.includes("email")||key.includes("email"))return Math.min(Math.max(maxLen+4,34),46);
    if(label.includes("nota")||key.includes("nota")||label.includes("detalle")||key.includes("detalle"))return Math.min(Math.max(maxLen+4,38),64);
    if(label.includes("nombre")||key.includes("nombre")||label.includes("cliente"))return Math.min(Math.max(maxLen+4,24),38);
    if(isDateCol(key,label))return 16;
    if(isNumericCol(key,label))return 15;
    if(label.includes("servicio")||key.includes("servicio"))return 18;
    if(label.includes("estado")||key.includes("estado"))return 16;
    return Math.min(Math.max(maxLen+3,14),32);
  }
  function safeSheetName(name){
    return String(name||"Datos").replace(/[\\/?*[\]:]/g," ").slice(0,31)||"Datos";
  }
  function doExport(XLSX){
    const title=prettyTitle(filename);
    const now=new Date().toLocaleString("es-AR");
    const dataRows=(rows||[]).map(r=>(cols||[]).map(c=>cleanValue(r[c.key],c)));
    const headers=(cols||[]).map(c=>c.label);
    const wsData=[
      [title],
      [`Exportado: ${now} · Registros: ${(rows||[]).length}`],
      [],
      headers,
      ...dataRows
    ];
    const ws=XLSX.utils.aoa_to_sheet(wsData);
    const lastCol=Math.max(0,(cols||[]).length-1);
    const lastRow=wsData.length-1;
    const range=XLSX.utils.decode_range(ws["!ref"]||"A1:A1");
    range.e.c=lastCol; range.e.r=lastRow;
    ws["!ref"]=XLSX.utils.encode_range(range);
    ws["!merges"]=[
      {s:{r:0,c:0},e:{r:0,c:lastCol}},
      {s:{r:1,c:0},e:{r:1,c:lastCol}},
    ];
    ws["!cols"]=(cols||[]).map((c,idx)=>({wch:estimateWidth(c,dataRows.map(r=>r[idx]))}));
    ws["!rows"]=[
      {hpt:30},
      {hpt:22},
      {hpt:8},
      {hpt:24},
      ...dataRows.map(()=>({hpt:22}))
    ];
    ws["!autofilter"]={ref:XLSX.utils.encode_range({s:{r:3,c:0},e:{r:Math.max(3,lastRow),c:lastCol}})};
    ws["!freeze"]={xSplit:0,ySplit:4};

    const borderThin={style:"thin",color:{rgb:"E6EBF1"}};
    const borderDark={style:"thin",color:{rgb:"D0D5DD"}};
    const titleStyle={
      font:{bold:true,sz:18,color:{rgb:"F8FAFC"}},
      fill:{fgColor:{rgb:"0B0F17"}},
      alignment:{horizontal:"center",vertical:"center"},
      border:{top:borderDark,bottom:borderDark,left:borderDark,right:borderDark}
    };
    const subtitleStyle={
      font:{bold:true,sz:11,color:{rgb:"D4A23A"}},
      fill:{fgColor:{rgb:"111827"}},
      alignment:{horizontal:"center",vertical:"center"},
      border:{top:borderDark,bottom:borderDark,left:borderDark,right:borderDark}
    };
    const headerStyle={
      font:{bold:true,sz:11,color:{rgb:"0B0F17"}},
      fill:{fgColor:{rgb:"D4A23A"}},
      alignment:{horizontal:"center",vertical:"center",wrapText:true},
      border:{top:borderDark,bottom:borderDark,left:borderDark,right:borderDark}
    };
    const baseBodyStyle={
      font:{sz:10.5,color:{rgb:"101828"}},
      alignment:{vertical:"center",wrapText:true},
      border:{top:borderThin,bottom:borderThin,left:borderThin,right:borderThin}
    };
    const altFillA={fgColor:{rgb:"FFFFFF"}};
    const altFillB={fgColor:{rgb:"F8FAFC"}};

    for(let c=0;c<=lastCol;c++){
      const titleCell=XLSX.utils.encode_cell({r:0,c});
      const subCell=XLSX.utils.encode_cell({r:1,c});
      if(!ws[titleCell])ws[titleCell]={t:"s",v:""};
      if(!ws[subCell])ws[subCell]={t:"s",v:""};
      ws[titleCell].s=titleStyle;
      ws[subCell].s=subtitleStyle;
    }

    headers.forEach((_,c)=>{
      const cell=ws[XLSX.utils.encode_cell({r:3,c})];
      if(cell)cell.s=headerStyle;
    });

    dataRows.forEach((row,ri)=>{
      row.forEach((_,ci)=>{
        const addr=XLSX.utils.encode_cell({r:ri+4,c:ci});
        const cell=ws[addr];
        if(!cell)return;
        const col=cols[ci]||{};
        const key=String(col.key||"").toLowerCase();
        const label=String(col.label||"").toLowerCase();
        const numeric=isNumericCol(key,label);
        const dateLike=isDateCol(key,label);
        cell.s={
          ...baseBodyStyle,
          fill:(ri%2===0)?altFillA:altFillB,
          alignment:{
            ...baseBodyStyle.alignment,
            horizontal:numeric?"right":dateLike?"center":"left"
          },
          font:{
            ...baseBodyStyle.font,
            bold:key.includes("nombre")||label.includes("nombre")||label.includes("cliente"),
            color:{rgb:(label.includes("email")||key.includes("email"))?"163A5C":"101828"}
          }
        };
        if(numeric&&cell.t==="n"){
          const money=/(monto|total|deuda|resta|pagado|cobrado|ingreso|saldo)/.test(`${key} ${label}`);
          cell.z=money?'"USD" #,##0':'0';
        }
      });
    });

    const wb=XLSX.utils.book_new();
    wb.Props={Title:title,Subject:"Exportación Seminario Cripto",Author:"Seminario Cripto",CreatedDate:new Date()};
    XLSX.utils.book_append_sheet(wb,ws,safeSheetName("Datos"));
    XLSX.writeFile(wb,filename||"exportacion.xlsx");
  }

  function loadStyledExporter(){
    const existing=document.querySelector("script[data-xlsx-style='true']");
    if(existing){
      existing.addEventListener("load",()=>doExport(window.XLSX));
      if(window.XLSX)doExport(window.XLSX);
      return;
    }
    const s=document.createElement("script");
    s.dataset.xlsxStyle="true";
    s.src="https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js";
    s.onload=()=>doExport(window.XLSX);
    s.onerror=()=>{
      const fallback=document.createElement("script");
      fallback.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      fallback.onload=()=>doExport(window.XLSX);
      document.head.appendChild(fallback);
    };
    document.head.appendChild(s);
  }
  loadStyledExporter();
}

// ─── Historial ────────────────────────────────────────────────────────────────
async function logH(email,accion,entidad,eid,detalle){
  try{await supabase.from("historial_cambios").insert([{usuario_email:email,accion,entidad:entidad||null,entidad_id:eid||null,detalle:detalle||null}]);}catch(_){}
}
async function limpiarHistorial(){
  // Retención amplia: antes se limpiaba cada 24 hs y podía dejar el historial vacío.
  // Ahora conserva 10 días de cambios reales para auditoría operativa.
  try{
    const c=new Date(Date.now()-10*24*3600000).toISOString();
    await supabase.from("historial_cambios").delete().lt("created_at",c);
  }catch(_){}
}

// ─── notas_cliente helper ─────────────────────────────────────────────────────
async function logNC(clienteId, userEmail, tipo, contenido, detalle){
  try{
    const { data } = await supabase.from("notas_cliente").insert([{
      cliente_id: clienteId,
      usuario_email: userEmail||"—",
      tipo,
      contenido: contenido||"",
      detalle: detalle||null,
    }]).select().single();
    return data||null;
  }catch(_){return null;}
}

// ─── Drive helper blindado con validación, timeout, reintentos y resultado ─────
function normalizarEmailAcceso(email){
  return String(email||"")
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g,"")
    .replace(/\s+/g,"");
}
const EMAIL_DOMAIN_FIXES={
  "gmai.com":"gmail.com",
  "gmial.com":"gmail.com",
  "gamil.com":"gmail.com",
  "gmail.con":"gmail.com",
  "gmail.co":"gmail.com",
  "gmail.com.ar":"gmail.com",
  "hotmial.com":"hotmail.com",
  "hotmail.con":"hotmail.com",
  "outlok.com":"outlook.com",
  "outlook.con":"outlook.com",
  "yaho.com":"yahoo.com",
  "yahoo.con":"yahoo.com"
};
function validarEmailAcceso(email){
  const e=normalizarEmailAcceso(email);
  if(!e)return{ok:false,email:e,error:"Falta el email"};
  if(!isValidEmail(e))return{ok:false,email:e,error:"El email no es válido"};
  const [local,domainRaw]=e.split("@");
  const domain=String(domainRaw||"").toLowerCase();
  if(EMAIL_DOMAIN_FIXES[domain]){
    return{ok:false,email:e,error:`El dominio parece mal escrito: ${domain}. Revisá si corresponde ${local}@${EMAIL_DOMAIN_FIXES[domain]}`};
  }
  return{ok:true,email:e,error:null};
}
function normPersonaText(v){
  return String(v||"")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .trim()
    .toLowerCase()
    .replace(/\s+/g," ");
}
// Current memberships grouped by person; Seminario takes precedence.
function membershipPersonKey(c){
  const email=normalizarEmailAcceso(c.email);
  return email?`email:${email}`:`id:${c.id}`;
}
function isListedMembership(c){
  if(c.estado_manual==="baja_operativa")return false;
  if(isCurso(c.servicio))return ["activo","gracia","vencido","sacar"].includes(c.estadoSistema);
  return isOmaha(c.servicio)&&["activo","gracia"].includes(c.estadoSistema);
}
function buildMembershipGroups(rows){
  const seminario=new Set(),seminarioActivos=new Set(),omaha=new Set();
  for(const c of rows){
    if(!isListedMembership(c))continue;
    const key=membershipPersonKey(c);
    if(isCurso(c.servicio)){
      seminario.add(key);
      if(c.estadoSistema==="activo")seminarioActivos.add(key);
    }
    if(isOmaha(c.servicio))omaha.add(key);
  }
  const onlyOmaha=new Set([...omaha].filter(key=>!seminario.has(key)));
  return {seminario,seminarioActivos,onlyOmaha};
}
function personaKeyFromData(o){
  const email=normalizarEmailAcceso(o?.email||"");
  if(email)return`email:${email}`;
  const nombre=normPersonaText(o?.nombre||o?.cliente_nombre||"");
  return nombre?`nombre:${nombre}`:"";
}
function personaCoincide(a,b){
  const emailA=normalizarEmailAcceso(a?.email||"");
  const emailB=normalizarEmailAcceso(b?.email||"");
  if(emailA&&emailB&&emailA===emailB)return true;
  const nomA=normPersonaText(a?.nombre||a?.cliente_nombre||"");
  const nomB=normPersonaText(b?.nombre||b?.cliente_nombre||"");
  return !!nomA&&!!nomB&&nomA===nomB;
}
function hashPersonaId(txt){
  let h=2166136261;
  const s=String(txt||"");
  for(let i=0;i<s.length;i++){
    h^=s.charCodeAt(i);
    h=Math.imul(h,16777619);
  }
  return (h>>>0).toString(36).toUpperCase().padStart(7,"0").slice(-7);
}
function personaCanonicalKey(o,allClientes=[]){
  const email=normalizarEmailAcceso(o?.email||"");
  const nombre=normPersonaText(o?.nombre||o?.cliente_nombre||"");
  const relacionados=(allClientes||[]).filter(c=>{
    const ce=normalizarEmailAcceso(c?.email||"");
    const cn=normPersonaText(c?.nombre||c?.cliente_nombre||"");
    return (email&&ce&&ce===email)||(nombre&&cn&&cn===nombre);
  });
  const emails=[email,...relacionados.map(c=>normalizarEmailAcceso(c?.email||"")).filter(Boolean)]
    .filter(Boolean)
    .sort();
  if(emails.length)return`email:${emails[0]}`;
  if(nombre)return`nombre:${nombre}`;
  return personaKeyFromData(o)||`id:${o?.id||"sin-id"}`;
}
function clientePublicId(o,allClientes=[]){
  const key=personaCanonicalKey(o,allClientes);
  return `SC-${hashPersonaId(key)}`;
}
async function fetchConTimeout(url,options={},timeoutMs=10000){
  const controller=new AbortController();
  const id=setTimeout(()=>controller.abort(),timeoutMs);
  try{
    return await fetch(url,{...options,signal:controller.signal});
  }finally{
    clearTimeout(id);
  }
}
async function leerRespuestaJsonSegura(res){
  const txt=await res.text();
  try{return txt?JSON.parse(txt):{};}catch(_){return{ok:false,error:txt||`HTTP ${res.status}`};}
}
function driveErrorEsAccesoExistente(msg){
  const m=String(msg||"").toLowerCase();
  return /already|exists|existente|ya tiene|already has|permission already|duplicate|duplicado/.test(m);
}
function driveErrorEsNoGoogleUser(msg){
  const m=String(msg||"").toLowerCase();
  return /cannotinvitenongoogleuser|non.?google|do not have a google account|no tiene cuenta google|not have a google account/.test(m);
}
function limpiarErrorDrive(msg,email=""){
  const raw=String(msg||"").trim();
  const e=normalizarEmailAcceso(email);
  if(driveErrorEsNoGoogleUser(raw)){
    return `Google Drive rechazó el acceso: ${e||"este email"} no figura como cuenta Google. Revisá que el correo esté bien escrito o pedile al alumno un Gmail/cuenta Google válido.`;
  }
  if(!raw)return "Drive no respondió correctamente";
  try{
    const obj=JSON.parse(raw.replace(/^Error:\s*/i,""));
    const msg1=obj?.error?.message||obj?.message||obj?.errors?.[0]?.message;
    if(msg1)return limpiarErrorDrive(String(msg1),e);
  }catch(_){}
  return raw.length>220?`${raw.slice(0,220)}...`:raw;
}
function driveErrorEsPermanente(msg){
  return driveErrorEsNoGoogleUser(msg);
}
async function llamarDrive(accion, email) {
  const validacion=validarEmailAcceso(email);
  if(!validacion.ok)return{ok:false,accion,email:validacion.email,error:validacion.error};
  const emailFinal=validacion.email;
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if(!supabaseUrl)return{ok:false,accion,email:emailFinal,error:"Falta VITE_SUPABASE_URL"};
  const url = `${supabaseUrl}/functions/v1/drive-access`;
  let ultimoError="";

  for(let intento = 1; intento <= 4; intento++) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY;
      const res = await fetchConTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ accion, email:emailFinal }),
      }, 12000);
      const data = await leerRespuestaJsonSegura(res);
      if(res.ok&&data.ok) {
        console.log(`Drive ✓ ${accion}: ${emailFinal}`);
        return{ok:true,accion,email:emailFinal,data};
      }
      ultimoError=data.error||data.message||`HTTP ${res.status}`;
      if(accion==="compartir"&&driveErrorEsAccesoExistente(ultimoError)){
        console.log(`Drive ✓ ${accion}: ${emailFinal} ya tenía acceso`);
        return{ok:true,accion,email:emailFinal,data:{...data,already:true}};
      }
      if(accion==="compartir"&&driveErrorEsPermanente(ultimoError)){
        const errorLimpio=limpiarErrorDrive(ultimoError,emailFinal);
        console.warn(`Drive error permanente ${accion}:`, errorLimpio);
        return{ok:false,accion,email:emailFinal,error:errorLimpio,noRetry:true,permanent:true};
      }
      console.warn(`Drive intento ${intento} falló:`, ultimoError);
    } catch(err) {
      ultimoError=err?.name==="AbortError"?"Timeout al llamar Drive":(err?.message||String(err));
      console.warn(`Drive intento ${intento} error:`, err);
    }
    if(intento < 4) await new Promise(r => setTimeout(r, intento * 900));
  }
  console.warn(`Drive: falló después de 4 intentos para ${emailFinal}`);
  return{ok:false,accion,email:emailFinal,error:limpiarErrorDrive(ultimoError||"Drive no respondió correctamente",emailFinal),noRetry:driveErrorEsPermanente(ultimoError)};
}

// ─── usePagination ────────────────────────────────────────────────────────────
function usePagination(items,pageSize){
  const [page,setPage]=useState(1);
  const totalPages=Math.max(1,Math.ceil(items.length/pageSize));
  useEffect(()=>{setPage(p=>Math.min(p,Math.max(1,Math.ceil(items.length/pageSize))));},[items,pageSize]);
  const rows=useMemo(()=>{const s=(page-1)*pageSize;return items.slice(s,s+pageSize);},[items,page,pageSize]);
  return{page,setPage,totalPages,rows};
}

const VENDEDORES = ["Bahiano", "Luigi", "Jeremy"];
const vendedorPermitido = v => VENDEDORES.includes(v) ? v : "";
const METODOS_PAGO = ["Banco Europa","Banco México","Banco Perú","Banco USA","Binance","Mercado Pago","PayPal","Prex","Remitly","Western Union"];
const metodoPagoValido = v => METODOS_PAGO.includes(v) ? v : "";
const TEMAS_VIVOS = ["Líneas de tendencia","Smart Money","Wyckoff","Chartismo","Triángulos","Canales","Soportes y resistencias"];
const FORM_DEF={nombre:"",email:"",servicio:"mensual",fecha_inicio:toISODate(getToday()),monto:svcAmount("mensual"),duracion_dias:30,estado_manual:"activo",deuda_restante:0,notas:"",vendedor:"",transferido:true,metodo_pago:""};

// ─── Tema premium ─────────────────────────────────────────────────────────────
function getT(dark){
  return{
    bg:               dark?"#05070b":"#f6f8fb",
    surface:          dark?"#0b0f17":"#ffffff",
    cardBg:           dark?"#0d121b":"#ffffff",
    cardBorder:       dark?"#273244":"#e6ebf1",
    cardShadow:       dark?"0 20px 54px rgba(0,0,0,.42)":"0 12px 32px rgba(16,24,40,.055)",
    text:             dark?"#f8fafc":"#101828",
    textMuted:        dark?"#b7c2d3":"#667085",
    accent:           "#d4a23a",
    primary:          "#d4a23a",
    accentSoft:       dark?"rgba(212,162,58,.14)":"#f8f3ea",
    accentBorder:     dark?"rgba(212,162,58,.40)":"#e7d4aa",
    accentGrad:       "linear-gradient(180deg,#e0b64c 0%,#c8911f 100%)",
    navyGrad:         dark?"linear-gradient(180deg,#d4a23a 0%,#b67d17 100%)":"linear-gradient(180deg,#163a5c 0%,#102b45 100%)",
    inputBg:          dark?"#090d14":"#ffffff",
    inputBorder:      dark?"#2c394d":"#d8e0ea",
    inputText:        dark?"#f8fafc":"#101828",
    thBg:             dark?"#090d14":"#f8fafc",
    tdBorder:         dark?"#1e293b":"#eef2f6",
    btnDkBg:          dark?"#d4a23a":"#173b5c",
    btnDkTx:          dark?"#0b0f17":"#fff",
    btnLtBg:          dark?"#0b1018":"#ffffff",
    btnLtTx:          dark?"#e5ebf5":"#475467",
    navActBg:         dark?"#d4a23a":"#173b5c",
    navActTx:         dark?"#0b0f17":"#fff",
    navInBg:          dark?"#0d121b":"#ffffff",
    navInTx:          dark?"#e5ebf5":"#344054",
    navInBr:          dark?"#2c394d":"#dbe3eb",
    barBg:            dark?"#202938":"#edf2f7",
    success:          "#079455",
    danger:           "#d92d20",
    warning:          "#dc8a00",
    dark,
  };
}
function makeS(t){
  return{
    card: {
      background:t.cardBg,
      borderRadius:18,
      padding:24,
      boxShadow:t.cardShadow,
      border:`1px solid ${t.cardBorder}`,
      overflow:"hidden"
    },
    input:{
      width:"100%",
      padding:"11px 13px",
      borderRadius:12,
      border:`1px solid ${t.inputBorder}`,
      fontSize:14,
      outline:"none",
      boxSizing:"border-box",
      background:t.inputBg,
      backgroundColor:t.inputBg,
      backgroundClip:"padding-box",
      color:t.inputText,
      colorScheme:t.dark?"dark":"light",
      boxShadow:"0 1px 2px rgba(16,24,40,.025)"
    },
    select:{
      width:"100%",
      padding:"11px 38px 11px 13px",
      borderRadius:12,
      border:`1px solid ${t.inputBorder}`,
      fontSize:14,
      outline:"none",
      boxSizing:"border-box",
      background:t.inputBg,
      backgroundColor:t.inputBg,
      backgroundClip:"padding-box",
      color:t.inputText,
      colorScheme:t.dark?"dark":"light",
      boxShadow:"0 1px 2px rgba(16,24,40,.025)",
      appearance:"none",
      WebkitAppearance:"none",
      MozAppearance:"none",
      backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='${encodeURIComponent(t.inputText||"#ffffff")}' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
      backgroundRepeat:"no-repeat",
      backgroundPosition:"right 12px center",
      backgroundSize:"14px 14px"
    },
    label:{display:"block",fontSize:10.5,fontWeight:850,color:t.textMuted,marginBottom:7,letterSpacing:"0.075em",textTransform:"uppercase"},
    table:{width:"100%",borderCollapse:"separate",borderSpacing:0,fontSize:14,background:t.cardBg},
    td:   {padding:"13px 16px",borderBottom:`1px solid ${t.tdBorder}`,color:t.text,verticalAlign:"middle"},
    thRow:{background:t.thBg},
  };
}
function makeBtn(t){
  return function btn(active=false,gold=false){
    if(gold)return{padding:"11px 20px",borderRadius:12,border:`1px solid ${t.dark?"#725520":"#d8bc7c"}`,cursor:"pointer",fontWeight:850,fontSize:14,background:t.dark?"#d3a03a":"#d19a32",color:"#101828",boxShadow:t.dark?"0 8px 18px rgba(0,0,0,.24)":"0 8px 18px rgba(198,138,34,.18)",appearance:"none"};
    return{padding:"10px 16px",borderRadius:12,border:`1px solid ${active?"transparent":t.navInBr}`,cursor:"pointer",fontWeight:780,fontSize:14,background:active?t.navyGrad:t.btnLtBg,color:active?t.btnDkTx:t.btnLtTx,boxShadow:active?(t.dark?"0 8px 18px rgba(0,0,0,.24)":"0 8px 18px rgba(22,58,92,.12)"):"0 1px 2px rgba(16,24,40,.05)",appearance:"none"};
  };
}

function useSafeBackdropClose(onClose, enabled=true){
  const backdropMouseDown=useRef(null);
  const onBackdropMouseDown=useCallback((e)=>{
    if(!enabled||e.button!==0)return;
    backdropMouseDown.current=e.target===e.currentTarget?{x:e.clientX,y:e.clientY}:null;
  },[enabled]);
  const onBackdropMouseUp=useCallback((e)=>{
    const start=backdropMouseDown.current;
    const moved=start&&(Math.abs(e.clientX-start.x)>4||Math.abs(e.clientY-start.y)>4);
    const selected=typeof window!=="undefined"&&window.getSelection&&String(window.getSelection()||"").length>0;
    if(enabled&&e.target===e.currentTarget&&start&&!moved&&!selected)onClose?.();
    backdropMouseDown.current=null;
  },[enabled,onClose]);
  const cancelBackdrop=useCallback((e)=>{
    backdropMouseDown.current=null;
    e.stopPropagation();
  },[]);
  return {
    backdropProps:{onMouseDown:onBackdropMouseDown,onMouseUp:onBackdropMouseUp,onClick:e=>e.stopPropagation()},
    modalProps:{onMouseDown:cancelBackdrop,onMouseUp:e=>e.stopPropagation(),onClick:e=>e.stopPropagation()}
  };
}

function makeNavBtn(t){
  return function navBtn(active){
    return{padding:"10px 17px",borderRadius:12,cursor:"pointer",fontWeight:820,fontSize:14,
      border:active?"1px solid transparent":`1px solid ${t.navInBr}`,
      background:active?t.navyGrad:t.navInBg,color:active?t.navActTx:t.navInTx,
      boxShadow:active?(t.dark?"0 8px 18px rgba(0,0,0,.28)":"0 8px 18px rgba(22,58,92,.12)"):"0 1px 2px rgba(16,24,40,.05)",appearance:"none"};
  };
}
function badgeStyle(status){
  const b={display:"inline-flex",alignItems:"center",padding:"4px 10px",borderRadius:999,fontSize:10.5,fontWeight:850,letterSpacing:"0.055em",border:"1px solid transparent",textTransform:"uppercase"};
  if(status==="activo")  return{...b,background:"#ecfdf3",color:"#067647",borderColor:"#abefc6"};
  if(status==="gracia")  return{...b,background:"#fffaeb",color:"#b54708",borderColor:"#fedf89"};
  if(status==="vencido") return{...b,background:"#fef3f2",color:"#b42318",borderColor:"#fecdca"};
  if(status==="clases")  return{...b,background:"#f4f3ff",color:"#5925dc",borderColor:"#d9d6fe"};
  if(status==="publicidad")return{...b,background:"#fff7ed",color:"#9a3412",borderColor:"#fedf89"};
  if(status==="finalizado") return{...b,background:"#f2f4f7",color:"#344054",borderColor:"#d0d5dd"};
  if(status==="sacar")   return{...b,background:"#fef3f2",color:"#b42318",borderColor:"#fecdca"};
  if(status==="baja")    return{...b,background:"#f1f5f9",color:"#64748b",borderColor:"#cbd5e1"};
  return{...b,background:"#f8fafc",color:"#334155",borderColor:"#d0d5dd"};
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({rows=5,cols=5,t}){
  return(
    <div style={{padding:"8px 0"}}>
      <style>{`@keyframes pulse{0%,100%{opacity:.7}50%{opacity:.3}}`}</style>
      {Array.from({length:rows}).map((_,r)=>(
        <div key={r} style={{display:"grid",gridTemplateColumns:`repeat(${cols},1fr)`,gap:12,padding:"13px 14px",borderBottom:`1px solid ${t.tdBorder}`}}>
          {Array.from({length:cols}).map((_,c)=>(
            <div key={c} style={{height:13,borderRadius:6,background:t.dark?"#1a2540":"#ede9e4",animation:"pulse 1.5s ease-in-out infinite",width:c===0?"75%":"55%"}}/>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function ToastContainer({toasts,remove}){
  return(
    <div style={{position:"fixed",bottom:24,right:24,zIndex:9999,display:"flex",flexDirection:"column",gap:10,pointerEvents:"none"}}>
      {toasts.map(t=>(
        <div key={t.id} style={{
          pointerEvents:"all",
          background:t.type==="error"?"#2a0d0d":t.type==="success"?"#062612":"#101828",
          border:`1px solid ${t.type==="error"?"#991b1b":t.type==="success"?"#1f7a3c":"#334155"}`,
          borderLeft:`4px solid ${t.type==="error"?"#ef4444":t.type==="success"?"#22c55e":"#d19a32"}`,
          borderRadius:14,padding:"14px 18px",color:"#f8fafc",fontSize:14,fontWeight:700,
          minWidth:300,maxWidth:420,boxShadow:"0 18px 44px rgba(2,6,23,0.38)",
          display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,
        }}>
          <span style={{lineHeight:1.4}}>{t.msg}</span>
          <button onClick={()=>remove(t.id)} style={{background:"none",border:"none",color:"#d7dee8",cursor:"pointer",fontSize:18,lineHeight:1,padding:0}}>×</button>
        </div>
      ))}
    </div>
  );
}
function useToast(){
  const [toasts,setToasts]=useState([]);
  const add=useCallback((msg,type="info",duration=4200)=>{
    const id=Date.now()+Math.random();
    setToasts(ts=>[...ts,{id,msg,type}]);
    if(duration>0)setTimeout(()=>setToasts(ts=>ts.filter(t=>t.id!==id)),duration);
    return id;
  },[]);
  const remove=useCallback(id=>setToasts(ts=>ts.filter(t=>t.id!==id)),[]);
  return{toasts,remove,success:m=>add(m,"success"),error:m=>add(m,"error"),info:m=>add(m,"info")};
}

// ─── Confirm modal ────────────────────────────────────────────────────────────
function ConfirmModal({open,title,message,confirmLabel="Confirmar",danger=false,onConfirm,onCancel,t,children,closeOnBackdrop=true}){
  const backdropMouseDown=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const onKey=e=>{if(e.key==="Escape")onCancel?.();};
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[open,onCancel]);
  if(!open)return null;
  const btn=makeBtn(t);
  const startBackdrop=e=>{
    if(e.button!==0)return;
    backdropMouseDown.current=e.target===e.currentTarget?{x:e.clientX,y:e.clientY}:null;
  };
  const endBackdrop=e=>{
    const start=backdropMouseDown.current;
    const moved=start&&(Math.abs(e.clientX-start.x)>4||Math.abs(e.clientY-start.y)>4);
    const selected=typeof window!=="undefined"&&window.getSelection&&String(window.getSelection()||"").length>0;
    if(closeOnBackdrop&&e.target===e.currentTarget&&start&&!moved&&!selected)onCancel?.();
    backdropMouseDown.current=null;
  };
  const cancelBackdrop=e=>{backdropMouseDown.current=null;e.stopPropagation();};
  return(
    <div
      style={{position:"fixed",inset:0,background:"rgba(8,14,26,0.72)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",padding:24,zIndex:2000}}
      onMouseDown={startBackdrop}
      onMouseUp={endBackdrop}
      onClick={e=>e.stopPropagation()}
    >
      <div onMouseDown={cancelBackdrop} onMouseUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} style={{background:t.cardBg,borderRadius:18,padding:36,border:`1px solid ${t.cardBorder}`,maxWidth:440,width:"100%",boxShadow:"0 32px 80px rgba(0,0,0,0.6)"}}>
        <h3 style={{margin:"0 0 12px",color:t.text,fontSize:19,fontWeight:900}}>{title}</h3>
        <p style={{margin:"0 0 20px",color:t.textMuted,fontSize:14,lineHeight:1.65}}>{message}</p>
        {children}
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:20}}>
          <button style={btn(false)} onClick={onCancel}>Cancelar</button>
          <button style={danger?{padding:"10px 18px",borderRadius:10,border:"none",cursor:"pointer",fontWeight:700,fontSize:14,background:"#ef4444",color:"#fff"}:btn(false,true)} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Búsqueda rápida (antes Ctrl+K) ──────────────────────────────────────────
function BusquedaRapida({clientes,onSelect,onClose,t}){
  const S=makeS(t);
  const [q,setQ]=useState("");
  const ref=useRef(null);
  useEffect(()=>{ref.current?.focus();},[]);
  // Escape key closes the modal
  useEffect(()=>{
    function onKey(e){if(e.key==="Escape")onClose();}
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[onClose]);
  const results=useMemo(()=>{
    if(!q.trim())return[];
    const lo=q.toLowerCase();
    return clientes.filter(c=>`${c.nombre||""} ${c.email||""}`.toLowerCase().includes(lo)).slice(0,9);
  },[clientes,q]);
  const {backdropProps,modalProps}=useSafeBackdropClose(onClose);
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(8,14,26,0.72)",backdropFilter:"blur(4px)",display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"72px 24px",zIndex:3000}} {...backdropProps}>
      <div style={{background:t.cardBg,borderRadius:18,border:`1px solid ${t.cardBorder}`,width:"100%",maxWidth:560,boxShadow:"0 32px 80px rgba(0,0,0,0.6)",overflow:"hidden"}} {...modalProps}>
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${t.tdBorder}`,display:"flex",alignItems:"center",gap:12}}>
          <span style={{color:t.dark?t.accent:t.textMuted,fontSize:17}}>🔍</span>
          <input ref={ref} className="sc-search-input" value={q} onChange={e=>setQ(e.target.value)}
            placeholder="Nombre o email..."
            style={{flex:1,border:`2px solid ${t.dark?"#d4a23a":"#163a5c"}`,outline:"none",background:t.inputBg,color:t.text,fontSize:15,borderRadius:12,padding:"10px 12px",boxShadow:t.dark?"0 0 0 4px rgba(212,162,58,.18), inset 0 0 0 1px rgba(212,162,58,.22)":"0 0 0 3px rgba(22,58,92,.08)"}}/>
          {/* × button instead of Esc label */}
          <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:t.textMuted,fontSize:20,lineHeight:1,padding:"0 2px",display:"flex",alignItems:"center"}}>×</button>
        </div>
        {results.length>0?(
          <div style={{maxHeight:380,overflowY:"auto"}}>
            {results.map(c=>(
              <div key={c.id} onClick={()=>{onSelect(c);onClose();}}
                style={{padding:"14px 20px",cursor:"pointer",borderBottom:`1px solid ${t.tdBorder}`,display:"flex",justifyContent:"space-between",alignItems:"center",transition:"background 0.1s"}}
                onMouseEnter={e=>e.currentTarget.style.background=t.dark?"#1a2540":"#f8f6f3"}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <div>
                  <div style={{fontWeight:700,color:t.text,fontSize:14}}>{c.nombre}</div>
                  <div style={{color:t.textMuted,fontSize:12,marginTop:2}}>
                    {c.email||"Sin email"} · ID {clientePublicId(c,clientes)}
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={badgeStyle(c.estadoSistema)}>{c.estadoSistema?.toUpperCase()}</span>
                  {c.vencimiento&&<span style={{fontSize:11,color:t.textMuted}}>vence {formatDate(c.vencimiento)}</span>}
                </div>
              </div>
            ))}
          </div>
        ):q.trim()?(
          <div style={{padding:28,textAlign:"center",color:t.textMuted,fontSize:14}}>Sin resultados para <strong style={{color:t.text}}>"{q}"</strong></div>
        ):(
          <div style={{padding:28,textAlign:"center",color:t.textMuted,fontSize:13}}>Escribí para buscar entre tus clientes</div>
        )}
      </div>
    </div>
  );
}

// ─── Panel detalle cliente — historial unificado por nombre ───────────────────
const TL_PAGE = 5;
function ClienteDetailModal({cliente,ingresos,allClientes,userEmail,onClose,onAbrirRenovar,onEliminar,onNotaGuardada,onEditarDeuda,onSincronizarDrive,onIngresoNotasGuardadas,t}){
  if(!cliente)return null;
  const S=makeS(t);const btn=makeBtn(t);
  const {backdropProps,modalProps}=useSafeBackdropClose(onClose);
  const [nuevaNota,setNuevaNota]=useState("");
  const [sending,setSending]=useState(false);
  const [copiado,setCopiado]=useState(false);
  const [timeline,setTimeline]=useState([]);
  const [loadingTL,setLoadingTL]=useState(true);
  const [tlPage,setTlPage]=useState(1);
  const [savingEdit,setSavingEdit]=useState(false);
  const [ingresoNotasOverride,setIngresoNotasOverride]=useState({});
  function localMinutesBetweenDates(a,b){
    const da=a?new Date(a):null, db=b?new Date(b):null;
    if(!da||!db||Number.isNaN(da.getTime())||Number.isNaN(db.getTime()))return 999999;
    return Math.abs(da.getTime()-db.getTime())/60000;
  }
  useEffect(()=>{
    const onKey=e=>{if(e.key==="Escape")onClose?.();};
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[onClose]);
  useEffect(()=>{
    const prev=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return()=>{document.body.style.overflow=prev;};
  },[]);

  // ID lógico de persona: agrupa por email si existe, y también por nombre normalizado.
  // Si un registro no tiene email pero otro del mismo nombre sí lo tiene, ambos muestran el mismo ID.
  const personaBaseKey = useMemo(()=>personaKeyFromData(cliente),[cliente.id,cliente.nombre,cliente.email]);
  const mismoNombre = useMemo(()=>
    (allClientes||[]).filter(c=>personaKeyFromData(c)===personaBaseKey || personaCoincide(c,cliente))
  ,[allClientes,cliente.id,cliente.nombre,cliente.email,personaBaseKey]);

  const personaKey = useMemo(()=>personaCanonicalKey(cliente,mismoNombre),[cliente.id,cliente.nombre,cliente.email,mismoNombre]);
  const personaId = useMemo(()=>clientePublicId(cliente,mismoNombre),[cliente.id,cliente.nombre,cliente.email,mismoNombre]);
  const personaKeys = useMemo(()=>{
    const set=new Set([personaBaseKey,personaKey].filter(Boolean));
    mismoNombre.forEach(c=>{
      set.add(personaKeyFromData(c));
      set.add(personaCanonicalKey(c,mismoNombre));
    });
    return set;
  },[personaBaseKey,personaKey,mismoNombre]);

  const todosLosIds = useMemo(()=>mismoNombre.map(c=>c.id),[mismoNombre]);

  // Todos los pagos del perfil: por cliente_id, por email canónico y por nombre normalizado.
  const pagosTotales=useMemo(()=>
    ingresos.filter(i=>normalizeServicio(i.servicio)!=="qubits"&&(
      todosLosIds.map(String).includes(String(i.cliente_id)) ||
      personaKeys.has(personaKeyFromData({nombre:i.cliente_nombre,email:i.email})) ||
      personaKeys.has(personaCanonicalKey({nombre:i.cliente_nombre,email:i.email},mismoNombre)) ||
      personaCoincide({nombre:i.cliente_nombre,email:i.email},cliente)
    ))
      .sort((a,b)=>(b.fecha_pago||"").localeCompare(a.fecha_pago||""))
  ,[ingresos,todosLosIds,personaKeys,mismoNombre,cliente.nombre,cliente.email]);

  const pagosVisibles=useMemo(()=>pagosTotales.map(i=>(
    Object.prototype.hasOwnProperty.call(ingresoNotasOverride,String(i.id))
      ? {...i,notas:ingresoNotasOverride[String(i.id)]}
      : i
  )),[pagosTotales,ingresoNotasOverride]);
  const totalPagado=pagosTotales.reduce((a,i)=>a+safeNum(i.monto),0);
  const totalDeuda=mismoNombre.reduce((a,c)=>a+safeNum(c.deuda_restante),0);

  function clienteDeIngreso(i){
    return (allClientes||[]).find(c=>String(c.id)===String(i?.cliente_id))
      || mismoNombre.find(c=>c.email&&i?.email&&c.email.toLowerCase()===String(i.email).toLowerCase())
      || mismoNombre.find(c=>c.nombre?.trim().toLowerCase()===String(i?.cliente_nombre||"").trim().toLowerCase())
      || null;
  }
  function infoPago(i){
    const c=clienteDeIngreso(i);
    const notas=String(i?.notas||"");
    const cobroOriginal=(notas.match(/Cobró\s+(Cristian|Bahiano|Baiano|Luigi|Jeremy)/i)||[])[1]
      || (notas.match(/(?:recibe|recibió|recibio)\s*:?\s*(Cristian|Bahiano|Baiano|Luigi|Jeremy)/i)||[])[1]
      || i?.vendedor||i?.recibe||c?.vendedor||"Cristian";
    const recibe=cobroOriginal==="Baiano"?"Bahiano":cobroOriginal;
    const recibidoFinal=(notas.match(/Transferencia recibida por\s+(Cristian|Bahiano|Baiano)/i)||[])[1];
    const finalNormalizado=recibidoFinal==="Baiano"?"Bahiano":recibidoFinal;
    const directoRecibe=(()=>{const r=String(recibe||"").trim().toLowerCase(); if(!r||r==="cristian"||r==="christian")return "Cristian"; if(r==="bahiano"||r==="baiano"||r==="bahiana"||r==="baiana")return "Bahiano"; return null;})();
    const esPendiente=!!recibe&&!directoRecibe;
    const transferido=!!finalNormalizado || (!esPendiente && !!directoRecibe);
    const estadoTransferencia=esPendiente
      ? (finalNormalizado?`Transferencia recibida por ${finalNormalizado}`:"Pendiente de recepción")
      : `Cobrado por ${directoRecibe||recibe}`;
    return{vendedor:esPendiente?recibe:"",recibe,transferido,estadoTransferencia,recibeFinal:finalNormalizado||directoRecibe||recibe};
  }
  function receptorPago(i){
    const info=infoPago(i);
    return `Quién se quedó con la venta: ${info.recibe} · ${info.estadoTransferencia}`;
  }
  function notasPagoLegibles(notas){
    const txt=String(notas||"")
      .replace(/pendiente_transferencia\s*:\s*true/gi,"Pendiente de recepción")
      .replace(/pendiente_transferencia\s*:\s*false/gi,"Cobrado")
      .replace(/recibe\s*:\s*/gi,"Cobró ")
      .replace(/recibio\s*:\s*/gi,"Cobró ")
      .replace(/recibió\s*:\s*/gi,"Cobró ")
      .replace(/_/g," ")
      .replace(/\s*·\s*/g," · ")
      .trim();
    return txt||"—";
  }
  function notaPagoRaw(i){return Object.prototype.hasOwnProperty.call(ingresoNotasOverride,String(i.id))?ingresoNotasOverride[String(i.id)]:String(i.notas||"");}
  const actionMini=(danger=false)=>({...btn(false),padding:"5px 8px",fontSize:12,lineHeight:1,background:danger?"rgba(239,68,68,.10)":t.btnLtBg,color:danger?"#ef4444":t.btnLtTx});
  function notaSegmentoSistema(seg){
    const s=String(seg||"").trim();
    return /^(Cobró\s+|Cobrado$|Cobrado\b|Pendiente de recepción$|Pendiente de transferencia$|Transferencia recibida por\s+|M[eé]todo de pago\s*:|recibe\s*:|recibio\s*:|recibió\s*:|pendiente_transferencia\s*:)/i.test(s);
  }
  function partesNotaPago(i){
    const partes=notaPagoRaw(i).split(/\s*·\s*/).map(x=>x.trim()).filter(Boolean);
    const sistema=[],manual=[];
    partes.forEach(p=>(notaSegmentoSistema(p)?sistema:manual).push(p));
    const metodo=metodoPagoDesdeIngreso(i);
    const tieneMetodo=sistema.some(p=>/^M[eé]todo de pago\s*:/i.test(String(p||"")));
    if(metodo&&metodo!=="Sin especificar"&&!tieneMetodo){
      sistema.push(`Método de pago: ${metodo}`);
    }
    return{sistema,manual};
  }
  function tieneNotaManualPago(i){return partesNotaPago(i).manual.length>0;}
  function notasPagoVisibles(i){
    const {sistema,manual}=partesNotaPago(i);
    const visible=[...sistema,...manual].join(" · ");
    return notasPagoLegibles(visible);
  }
  async function eliminarTimelineNota(item){
    if(!item?.id)return;
    setSavingEdit(true);
    const {error}=await supabase.from("notas_cliente").delete().eq("id",item.id);
    setSavingEdit(false);
    if(error){toast.error("No se pudo eliminar la nota");return;}
    setTimeline(prev=>prev.filter(n=>String(n.id)!==String(item.id)));
    toast.success("Nota eliminada");
  }
  async function eliminarNotaPago(i){
    if(!i?.id)return;
    const {sistema,manual}=partesNotaPago(i);
    if(!manual.length){toast.error("Ese pago no tiene nota manual para eliminar");return;}
    setSavingEdit(true);
    const notas=sistema.join(" · ");
    const {error}=await supabase.from("ingresos").update({notas}).eq("id",i.id);
    setSavingEdit(false);
    if(error){toast.error("No se pudo eliminar la nota del pago");return;}
    setIngresoNotasOverride(prev=>({...prev,[String(i.id)]:notas}));
    onIngresoNotasGuardadas?.(i.id,notas);
    toast.success("Nota manual eliminada");
  }
  const timelineCompleto=useMemo(()=>{
    const notas=(timeline||[]).map(n=>({...n,__kind:"nota"}));
    const notasTransferencia=new Set(
      notas
        .filter(n=>String(n.contenido||"").toLowerCase().includes("cristian recibió transferencia"))
        .map(n=>`${n.detalle?.vendedor||""}|${n.detalle?.monto||""}`)
    );
    const pagos=(pagosVisibles||[]).flatMap(i=>{
      const info=infoPago(i);
      const base={
        id:`pago-${i.id}`,
        created_at:i.fecha_pago||i.created_at||new Date().toISOString(),
        usuario_email:i.usuario_email||"Sistema",
        tipo:"pago",
        contenido:`Pago registrado. Servicio: ${svcLabel(i.servicio)} · Monto: USD ${safeNum(i.monto)} · Quién se quedó con la venta: ${info.recibe} · ${info.estadoTransferencia}`,
        detalle:{
          ingreso_id:i.id,
          servicio:svcLabel(i.servicio),
          monto:safeNum(i.monto),
          recibio_venta:info.recibe,
          transferencia_a_cristian:info.estadoTransferencia
        },
        __kind:"pago"
      };
      const rows=[base];
      const key=`${info.vendedor||""}|${safeNum(i.monto)}`;
      if(info.vendedor&&info.transferido&&!notasTransferencia.has(key)){
        rows.push({
          id:`transferencia-${i.id}`,
          created_at:i.fecha_transferencia||i.updated_at||i.fecha_pago||i.created_at||new Date().toISOString(),
          usuario_email:i.usuario_email||"Sistema",
          tipo:"pago",
          contenido:`${info.recibeFinal||"Cristian"} recibió transferencia de ${info.vendedor}. Venta: ${i.cliente_nombre||cliente.nombre} · Monto: USD ${safeNum(i.monto)}`,
          detalle:{ingreso_id:i.id,vendedor:info.vendedor,recibe_final:info.recibeFinal||"Cristian",monto:safeNum(i.monto)},
          __kind:"transferencia"
        });
      }
      return rows;
    });
    const merged=[...notas,...pagos].sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")));
    const kept=[];
    merged.forEach(x=>{
      const contenido=String(x.contenido||"")
        .replace(/ingreso_id\s*:?\s*\d+/gi,"")
        .replace(/\s+/g," ")
        .trim()
        .toLowerCase();
      const d=x.detalle||{};
      const key=[
        x.tipo,
        contenido,
        String(d.servicio||"").toLowerCase(),
        String(safeNum(d.monto)),
        String(d.recibe||d.recibio_venta||"").toLowerCase(),
        String(d.pendiente_transferencia??"")
      ].join("|");
      const dup=kept.find(k=>{
        const kd=k.detalle||{};
        const kc=String(k.contenido||"")
          .replace(/ingreso_id\s*:?\s*\d+/gi,"")
          .replace(/\s+/g," ")
          .trim()
          .toLowerCase();
        const kk=[k.tipo,kc,String(kd.servicio||"").toLowerCase(),String(safeNum(kd.monto)),String(kd.recibe||kd.recibio_venta||"").toLowerCase(),String(kd.pendiente_transferencia??"")].join("|");
        return kk===key&&localMinutesBetweenDates(x.created_at,k.created_at)<=10;
      });
      if(!dup)kept.push(x);
    });
    return kept;
  },[timeline,pagosVisibles,allClientes,mismoNombre]);
  const tlTotal=Math.max(1,Math.ceil(timelineCompleto.length/TL_PAGE));
  const tlRows=useMemo(()=>{const s=(tlPage-1)*TL_PAGE;return timelineCompleto.slice(s,s+TL_PAGE);},[timelineCompleto,tlPage]);

  useEffect(()=>{
    // Cargar timeline de todos los IDs del mismo cliente
    if(todosLosIds.length===0){setLoadingTL(false);return;}
    supabase.from("notas_cliente").select("*")
      .in("cliente_id", todosLosIds)
      .order("created_at",{ascending:false})
      .then(({data})=>{setTimeline(data||[]);setLoadingTL(false);});
  },[todosLosIds.join(",")]);

  async function enviarNota(){
    if(!nuevaNota.trim())return;
    setSending(true);
    const{data,error}=await supabase.from("notas_cliente").insert([{
      cliente_id:cliente.id, usuario_email:userEmail||"—",
      tipo:"nota", contenido:nuevaNota.trim(), detalle:null,
    }]).select().single();
    if(!error){
      const nuevo=data||{id:Date.now(),created_at:new Date().toISOString(),usuario_email:userEmail||"—",tipo:"nota",contenido:nuevaNota.trim(),detalle:null};
      setTimeline(prev=>[nuevo,...prev]);
      setTlPage(1);setNuevaNota("");
      onNotaGuardada&&onNotaGuardada();
    }
    setSending(false);
  }

  function copiarEmail(){
    navigator.clipboard?.writeText(cliente.email).then(()=>{setCopiado(true);setTimeout(()=>setCopiado(false),2000);});
  }

  function tipoStyle(tipo){
    if(tipo==="nota")return{icon:"📝",color:"#5b8dee",bg:"rgba(91,141,238,0.1)"};
    if(tipo==="renovación"||tipo==="renovacion"||tipo==="alta")return{icon:"🔄",color:"#22c55e",bg:"rgba(34,197,94,0.1)"};
    if(tipo==="pago")return{icon:"💰",color:t.accent,bg:"rgba(200,151,42,0.1)"};
    if(tipo==="estado")return{icon:"🔖",color:"#a78bfa",bg:"rgba(167,139,250,0.1)"};
    return{icon:"📌",color:t.textMuted,bg:t.dark?"#1a2540":"#f1f5f9"};
  }
  function tipoLabel(tipo){
    if(tipo==="nota")return"Nota";
    if(tipo==="renovación"||tipo==="renovacion")return"Renovación";
    if(tipo==="alta")return"Alta de cliente";
    if(tipo==="pago")return"Pago registrado";
    if(tipo==="estado")return"Cambio de estado";
    return tipo;
  }

  return(
    <div
      style={{position:"fixed",inset:0,background:"rgba(8,14,26,0.74)",backdropFilter:"blur(4px)",zIndex:12000,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"24px 16px",overflow:"hidden",overscrollBehavior:"contain"}}
      onWheel={e=>e.preventDefault()}
      onTouchMove={e=>e.preventDefault()}
      {...backdropProps}
    >
      <div {...modalProps} style={{background:t.cardBg,borderRadius:20,border:`1px solid ${t.cardBorder}`,maxWidth:680,width:"100%",maxHeight:"calc(100vh - 48px)",boxShadow:"0 32px 80px rgba(0,0,0,0.6)",marginTop:8,marginBottom:24,display:"flex",flexDirection:"column",overflow:"hidden"}}>

        {/* Header */}
        <div style={{padding:"24px 28px 0",flexShrink:0}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
            <div>
              <h2 style={{margin:0,color:t.text,fontSize:21,fontWeight:900,letterSpacing:"-0.02em"}}>{cliente.nombre}</h2>
              <div style={{display:"flex",alignItems:"center",gap:8,marginTop:6,flexWrap:"wrap"}}>
                <span style={{color:t.textMuted,fontSize:13}}>{cliente.email||"Sin email"}</span>
                {cliente.email&&<button onClick={copiarEmail} style={{background:"none",border:"none",cursor:"pointer",color:copiado?"#22c55e":t.textMuted,fontSize:12,padding:"2px 8px",borderRadius:6,fontWeight:copiado?700:400}}>
                  {copiado?"✓ Copiado":"Copiar email"}
                </button>}
                <span style={{color:t.accent,fontSize:12,fontWeight:900,letterSpacing:"0.04em"}}>ID {personaId}</span>
              </div>
            </div>
            <button onClick={onClose} style={{...btn(false),padding:"8px 14px",flexShrink:0,marginLeft:12}}>Cerrar</button>
          </div>

          {/* KPIs unificados */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:20}}>
            {[["Pagos totales",pagosTotales.length],["Total cobrado",`USD ${totalPagado}`],["Deuda",totalDeuda>0?`USD ${totalDeuda}`:"—"]].map(([l,v])=>(
              <div key={l} style={{background:t.dark?"#0d1526":"#f8f6f3",borderRadius:12,padding:"12px 14px",border:`1px solid ${t.cardBorder}`}}>
                <div style={{fontSize:10,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:5}}>{l}</div>
                <div style={{fontSize:18,fontWeight:800,color:t.text}}>{v}</div>
              </div>
            ))}
          </div>

          {/* Servicios activos — solo planes con vencimiento: Plan trader / Plan inversor */}
          <div style={{marginBottom:20}}>
            <div style={{fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:8}}>Servicios activos</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {mismoNombre.filter(c=>isCurso(c.servicio)||isOmaha(c.servicio)).map(c=>(
                <div key={c.id} style={{padding:"8px 14px",borderRadius:10,background:t.dark?"#0d1526":"#f8f6f3",border:`1px solid ${t.cardBorder}`,fontSize:13}}>
                  <span style={{fontWeight:700,color:t.accent}}>{svcLabel(c.servicio)}</span>
                  <span style={{color:t.textMuted,marginLeft:8}}>{c.vencimiento?`vence ${formatDate(c.vencimiento)}`:""}</span>
                  {safeNum(c.deuda_restante)>0&&<span style={{color:"#ef4444",marginLeft:8,fontWeight:700}}>debe USD {c.deuda_restante}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contenido scrollable */}
        <div
          style={{padding:"0 28px 28px",flex:1,overflowY:"auto",overscrollBehavior:"contain"}}
          onWheel={e=>e.stopPropagation()}
          onTouchMove={e=>e.stopPropagation()}
        >

          {/* Nueva nota */}
          <div style={{borderTop:`1px solid ${t.tdBorder}`,paddingTop:18,marginBottom:18}}>
            <label style={{fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",display:"block",marginBottom:8}}>Agregar nota</label>
            <div style={{display:"flex",gap:10,alignItems:"flex-end"}}>
              <textarea value={nuevaNota} onChange={e=>setNuevaNota(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))enviarNota();}}
                placeholder="Escribí una observación o seguimiento..."
                rows={2}
                style={{flex:1,padding:"10px 14px",borderRadius:10,border:`1px solid ${t.inputBorder}`,fontSize:13,outline:"none",boxSizing:"border-box",background:t.inputBg,color:t.inputText,resize:"none",fontFamily:"inherit",lineHeight:1.5}}/>
              <button onClick={enviarNota} disabled={sending||!nuevaNota.trim()}
                style={{...btn(false,true),padding:"10px 16px",opacity:(!nuevaNota.trim()||sending)?0.5:1,flexShrink:0}}>
                {sending?"...":"Guardar"}
              </button>
            </div>
            <div style={{color:t.textMuted,fontSize:11,marginTop:4}}>Ctrl+Enter para guardar rápido</div>
          </div>

          {/* Timeline paginado */}
          <div style={{marginBottom:18}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <h4 style={{margin:0,color:t.text,fontSize:14,fontWeight:700}}>Historial completo</h4>
              {timelineCompleto.length>0&&<span style={{color:t.textMuted,fontSize:12}}>{timelineCompleto.length} registro{timelineCompleto.length!==1?"s":""}</span>}
            </div>
            {loadingTL?(
              <div style={{color:t.textMuted,fontSize:13}}>Cargando...</div>
            ):timelineCompleto.length===0?(
              <div style={{color:t.textMuted,fontSize:13}}>Sin registros todavía.</div>
            ):(
              <>
                <div style={{display:"grid",gap:8}}>
                  {tlRows.map(item=>{
                    const{icon,color,bg}=tipoStyle(item.tipo);
                    return(
                      <div key={item.id} className="sc-tl-item" style={{display:"flex",gap:10,padding:"10px 12px",borderRadius:10,background:bg,border:`1px solid ${t.cardBorder}`}}>
                        <div style={{fontSize:16,flexShrink:0,lineHeight:1.5}}>{icon}</div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                            <span style={{fontSize:12,fontWeight:700,color}}>{tipoLabel(item.tipo)}</span>
                            <span style={{fontSize:11,color:t.textMuted,whiteSpace:"nowrap"}}>{formatDateTime(item.created_at)}</span>
                          </div>
                          {item.contenido&&<div style={{fontSize:12,color:t.text,marginTop:3,lineHeight:1.5}}>{item.contenido}</div>}
                          {item.detalle&&<div style={{fontSize:11,color:t.textMuted,marginTop:2}}>{Object.entries(item.detalle).map(([k,v])=>`${k}: ${v}`).join(" · ")}</div>}
                          <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center",flexWrap:"wrap",marginTop:2}}>
                            <div style={{fontSize:11,color:t.textMuted}}>por {item.usuario_email}</div>
                            {item.__kind==="nota"&&String(item.tipo||"").toLowerCase()==="nota"&&(
                              <div style={{display:"flex",gap:6}}>
                                <button title="Eliminar nota manual" style={actionMini(true)} onClick={()=>eliminarTimelineNota(item)} disabled={savingEdit}>🗑</button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {tlTotal>1&&(
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10}}>
                    <span style={{fontSize:12,color:t.textMuted}}>Página {tlPage} de {tlTotal}</span>
                    <div style={{display:"flex",gap:6}}>
                      <button style={{...btn(false),padding:"5px 11px",fontSize:12}} onClick={()=>setTlPage(p=>Math.max(1,p-1))} disabled={tlPage===1}>Anterior</button>
                      {Array.from({length:tlTotal},(_,i)=>i+1).map(n=>(
                        <button key={n} style={{...btn(n===tlPage),padding:"5px 9px",fontSize:12}} onClick={()=>setTlPage(n)}>{n}</button>
                      ))}
                      <button style={{...btn(false),padding:"5px 11px",fontSize:12}} onClick={()=>setTlPage(p=>Math.min(tlTotal,p+1))} disabled={tlPage===tlTotal}>Siguiente</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Todos los pagos unificados */}
          {pagosTotales.length>0&&(
            <div style={{borderTop:`1px solid ${t.tdBorder}`,paddingTop:16,marginBottom:18}}>
              <h4 style={{margin:"0 0 10px",color:t.text,fontSize:14,fontWeight:700}}>Pagos registrados</h4>
              <div style={{borderRadius:10,border:`1px solid ${t.cardBorder}`,overflow:"hidden",maxHeight:200,overflowY:"auto"}}>
                <table style={S.table}>
                  <thead><tr style={S.thRow}>{["Fecha","Servicio","Monto","Recibe / Estado","Notas",""].map(h=>(
                    <th key={h} style={{...S.td,fontSize:10,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",color:t.textMuted}}>{h}</th>
                  ))}</tr></thead>
                  <tbody>{pagosVisibles.map(i=>(
                    <tr key={i.id}>
                      <td style={S.td}>{formatDate(i.fecha_pago)}</td>
                      <td style={S.td}>{svcLabel(i.servicio)}</td>
                      <td style={{...S.td,color:t.accent,fontWeight:700}}>{money(i.monto)}</td>
                      <td style={{...S.td,fontSize:12,color:t.textMuted}}>{receptorPago(i)}</td>
                      <td style={S.td}>{notasPagoVisibles(i)}</td>
                      <td style={S.td}>
                        {tieneNotaManualPago(i)&&(
                          <button title="Eliminar nota manual del pago" style={actionMini(true)} onClick={()=>eliminarNotaPago(i)} disabled={savingEdit}>🗑</button>
                        )}
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}

          {/* Acciones */}
          <div style={{display:"flex",gap:10,justifyContent:"flex-end",paddingTop:4,flexWrap:"wrap"}}>
            {["mensual","anual"].includes(normalizeServicio(cliente.servicio))&&cliente.email&&<button style={btn(false)} onClick={()=>onSincronizarDrive&&onSincronizarDrive(cliente)}>Reenviar acceso Drive</button>}
            {cliente.__requiereFixImpago&&<button style={btn(false,true)} onClick={()=>cliente.__fixImpago?.(cliente)}>Corregir crédito</button>}
            {normalizeServicio(cliente.servicio)==="anual"&&<button style={btn(false)} onClick={()=>onEditarDeuda&&onEditarDeuda(cliente)}>Editar deuda</button>}
            <button style={btn(false)} onClick={()=>{onClose();onAbrirRenovar(cliente);}}>Renovar</button>
            <button style={{...btn(false),background:"rgba(239,68,68,0.1)",color:"#ef4444"}} onClick={()=>onEliminar(cliente)}>Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
// ─── DeudaModal ───────────────────────────────────────────────────────────────
function DeudaModal({cliente,onClose,onConfirm,t}){
  const S=makeS(t);const btn=makeBtn(t);
  const [monto,setMonto]=useState(String(safeNum(cliente?.deuda_restante)||""));
  const montoN=Math.max(0,safeNum(monto));
  const backdropMouseDown=useRef(null);
  useEffect(()=>{
    if(!cliente)return;
    const onKey=e=>{if(e.key==="Escape")onClose?.();};
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[cliente,onClose]);
  if(!cliente)return null;
  const startBackdrop=e=>{if(e.button===0&&e.target===e.currentTarget)backdropMouseDown.current={x:e.clientX,y:e.clientY};else backdropMouseDown.current=null;};
  const endBackdrop=e=>{
    const start=backdropMouseDown.current;
    const moved=start&&(Math.abs(e.clientX-start.x)>4||Math.abs(e.clientY-start.y)>4);
    const selected=typeof window!=="undefined"&&window.getSelection&&String(window.getSelection()||"").length>0;
    if(e.target===e.currentTarget&&start&&!moved&&!selected)onClose?.();
    backdropMouseDown.current=null;
  };
  const cancelBackdrop=e=>{backdropMouseDown.current=null;e.stopPropagation();};
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(8,14,26,0.72)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",padding:24,zIndex:2100}} onMouseDown={startBackdrop} onMouseUp={endBackdrop} onClick={e=>e.stopPropagation()}>
      <div style={{background:t.cardBg,borderRadius:18,padding:32,border:`1px solid ${t.cardBorder}`,maxWidth:430,width:"100%",boxShadow:"0 32px 80px rgba(0,0,0,0.6)"}} onMouseDown={cancelBackdrop} onMouseUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
        <h3 style={{margin:"0 0 4px",color:t.text,fontSize:18,fontWeight:800}}>Editar deuda</h3>
        <p style={{margin:"0 0 20px",color:t.textMuted,fontSize:13}}>
          <strong style={{color:t.text}}>{cliente.nombre}</strong> · Esto no renueva, no crea ingreso y no cambia vencimiento.
        </p>
        <div style={{marginBottom:14}}>
          <label style={S.label}>Deuda pendiente (USD)</label>
          <input type="number" style={S.input} placeholder="0" min="0" value={monto}
            onChange={e=>setMonto(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&onConfirm(cliente,montoN)}
            autoFocus/>
        </div>
        <div style={{marginBottom:20,padding:"10px 14px",borderRadius:10,background:t.dark?"#0d1526":"#f8f6f3",fontSize:13,color:t.textMuted,lineHeight:1.45}}>
          Si ponés un monto mayor a cero, aparece en <strong style={{color:t.text}}>Deudores</strong> y en la ficha del cliente.
          Si ponés 0, sale de deudores.
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button style={btn(false)} onClick={onClose}>Cancelar</button>
          <button style={btn(false,true)} onClick={()=>onConfirm(cliente,montoN)}>Guardar deuda</button>
        </div>
      </div>
    </div>
  );
}

// ─── PagoModal ────────────────────────────────────────────────────────────────
function PagoModal({cliente,onClose,onConfirm,t}){
  const S=makeS(t);const btn=makeBtn(t);
  const [monto,setMonto]=useState("");
  const [recibe,setRecibe]=useState("Cristian");
  const backdropMouseDown=useRef(null);
  useEffect(()=>{
    if(!cliente)return;
    const onKey=e=>{if(e.key==="Escape")onClose?.();};
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[cliente,onClose]);
  if(!cliente)return null;
  const deuda=safeNum(cliente.deuda_restante);
  const montoN=Number(monto)||0;
  const restante=Math.max(0,deuda-montoN);
  const puedeGuardar=montoN>0&&montoN<=deuda&&!!recibe;
  const startBackdrop=e=>{if(e.button===0&&e.target===e.currentTarget)backdropMouseDown.current={x:e.clientX,y:e.clientY};else backdropMouseDown.current=null;};
  const endBackdrop=e=>{
    const start=backdropMouseDown.current;
    const moved=start&&(Math.abs(e.clientX-start.x)>4||Math.abs(e.clientY-start.y)>4);
    const selected=typeof window!=="undefined"&&window.getSelection&&String(window.getSelection()||"").length>0;
    if(e.target===e.currentTarget&&start&&!moved&&!selected)onClose?.();
    backdropMouseDown.current=null;
  };
  const cancelBackdrop=e=>{backdropMouseDown.current=null;e.stopPropagation();};
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(8,14,26,0.72)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",padding:24,zIndex:2000}} onMouseDown={startBackdrop} onMouseUp={endBackdrop} onClick={e=>e.stopPropagation()}>
      <div style={{background:t.cardBg,borderRadius:18,padding:32,border:`1px solid ${t.cardBorder}`,maxWidth:430,width:"100%",boxShadow:"0 32px 80px rgba(0,0,0,0.6)"}} onMouseDown={cancelBackdrop} onMouseUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
        <h3 style={{margin:"0 0 4px",color:t.text,fontSize:18,fontWeight:800}}>Registrar pago de deuda</h3>
        <p style={{margin:"0 0 20px",color:t.textMuted,fontSize:13}}>
          <strong style={{color:t.text}}>{cliente.nombre}</strong> · Deuda total: <strong style={{color:"#ef4444"}}>USD {deuda}</strong>
        </p>
        <div style={{marginBottom:12}}>
          <label style={S.label}>Monto a abonar hoy ({formatDate(toISODate(getToday()))}) (USD)</label>
          <input type="number" style={S.input} placeholder="0" min="1" max={deuda} value={monto}
            onChange={e=>setMonto(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&puedeGuardar&&onConfirm(cliente,montoN,recibe)} />
        </div>
        <div style={{marginBottom:12}}>
          <label style={S.label}>Recibe el pago</label>
          <select style={S.input} value={recibe} onChange={e=>setRecibe(e.target.value)}>
            <option value="Cristian">Cristian</option>
            <option value="Bahiano">Bahiano</option>
            <option value="Luigi">Luigi</option>
            <option value="Jeremy">Jeremy</option>
          </select>
        </div>
        {montoN>0&&montoN<=deuda&&(
          <div style={{marginBottom:20,padding:"10px 14px",borderRadius:10,background:t.dark?"#0d1526":"#f8f6f3",fontSize:13,color:t.textMuted,lineHeight:1.45}}>
            Deuda restante después del pago: <strong style={{color:restante===0?"#22c55e":"#ef4444"}}>USD {restante}</strong>
            {restante===0&&<span style={{color:"#22c55e",marginLeft:8,fontWeight:700}}>✓ Deuda cancelada</span>}
            <br/>
            {recibe==="Luigi"?"Queda pendiente de recepción hasta marcarlo recibido.":`Entra a Caja de ${recibe} al registrarlo.`}
          </div>
        )}
        {montoN>deuda&&deuda>0&&(
          <div style={{marginBottom:20,padding:"10px 14px",borderRadius:10,background:"rgba(239,68,68,0.1)",fontSize:13,color:"#ef4444"}}>
            El monto supera la deuda actual de USD {deuda}
          </div>
        )}
        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button style={btn(false)} onClick={onClose}>Cancelar</button>
          <button style={{...btn(false,true),opacity:!puedeGuardar?0.5:1}} disabled={!puedeGuardar}
            onClick={()=>onConfirm(cliente,montoN,recibe)}>
            Registrar pago
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function Pagination({page,totalPages,setPage,sectionRef,t,compact=false}){
  const btn=makeBtn(t);
  if(totalPages<=1)return null;
  function goTo(n){setPage(n);}
  function compactPages(){
    if(compact){
      // Paneles chicos: se muestra la mayor cantidad posible, pero siempre con
      // navegación estable y último número visible. Al avanzar, el bloque se mueve.
      const maxVisible=8;
      if(totalPages<=maxVisible+2)return Array.from({length:totalPages},(_,i)=>i+1);
      if(page<=maxVisible)return [...Array.from({length:maxVisible},(_,i)=>i+1),"ellipsis-right",totalPages];
      if(page>=totalPages-maxVisible+1)return [1,"ellipsis-left",...Array.from({length:maxVisible},(_,i)=>totalPages-maxVisible+1+i)];
      const start=Math.max(2,page-3);
      const end=Math.min(totalPages-1,page+3);
      return [1,"ellipsis-left",...Array.from({length:end-start+1},(_,i)=>start+i),"ellipsis-right",totalPages];
    }
    if(totalPages<=7)return Array.from({length:totalPages},(_,i)=>i+1);
    if(page<=4)return [1,2,3,4,5,"ellipsis-right",totalPages];
    if(page>=totalPages-3)return [1,"ellipsis-left",totalPages-4,totalPages-3,totalPages-2,totalPages-1,totalPages];
    return [1,"ellipsis-left",page-1,page,page+1,"ellipsis-right",totalPages];
  }
  const pages=compactPages();
  const wrapStyle=compact
    ? {marginTop:0,width:"100%",display:"flex",justifyContent:"flex-end",alignItems:"center",gap:5,flexWrap:"nowrap",overflow:"hidden",padding:"2px 0 0",minWidth:0}
    : {marginTop:18,display:"flex",justifyContent:"flex-end",alignItems:"center",gap:7,flexWrap:"wrap"};
  const navPad=compact?"6px 9px":"7px 13px";
  const pagePad=compact?"6px 9px":"7px 11px";
  const fs=compact?12:13;
  return(
    <div style={wrapStyle}>
      <button style={{...btn(false),padding:navPad,fontSize:fs,whiteSpace:"nowrap",flex:"0 0 auto",lineHeight:1.2}} onClick={()=>goTo(Math.max(1,page-1))} disabled={page===1}>Anterior</button>
      {pages.map((n,idx)=>typeof n==="string"?(
        <span key={`${n}-${idx}`} style={{color:t.textMuted,fontWeight:900,padding:"0 1px",lineHeight:"28px",flex:"0 0 auto"}}>…</span>
      ):(
        <button key={n} style={{...btn(n===page),padding:pagePad,fontSize:fs,whiteSpace:"nowrap",flex:"0 0 auto",lineHeight:1.2,minWidth:30}} onClick={()=>goTo(n)}>{n}</button>
      ))}
      <button style={{...btn(false),padding:navPad,fontSize:fs,whiteSpace:"nowrap",flex:"0 0 auto",lineHeight:1.2}} onClick={()=>goTo(Math.min(totalPages,page+1))} disabled={page===totalPages}>Siguiente</button>
    </div>
  );
}

function TableHeader({cols,t}){
  const S=makeS(t);
  return(
    <tr style={S.thRow}>
      {cols.map((h,idx)=>(<th key={h} style={{textAlign:"left",...S.td,color:t.textMuted,fontWeight:850,fontSize:10.5,letterSpacing:"0.085em",textTransform:"uppercase",borderTop:idx===0?`1px solid ${t.tdBorder}`:undefined,background:t.thBg}}>{h}</th>))}
    </tr>
  );
}

function MetricCard({title,value,sub,accent,trend,subValue,t}){
  const S=makeS(t);
  return(
    <div className="sc-card-premium" style={{...S.card,minHeight:118,padding:"20px 22px",display:"flex",flexDirection:"column",justifyContent:"space-between",borderTop:accent?`3px solid ${t.accent}`:`1px solid ${t.cardBorder}`,background:t.dark?"linear-gradient(180deg,#0d121b 0%,#090d14 100%)":"linear-gradient(180deg,#ffffff 0%,#fbfcfe 100%)"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,marginBottom:12}}>
        <div style={{fontSize:10.5,color:t.textMuted,fontWeight:850,letterSpacing:"0.085em",textTransform:"uppercase"}}>{title}</div>
        {trend!=null&&<span style={{fontSize:11,fontWeight:850,color:trend>0?t.success:trend<0?t.danger:t.textMuted,background:trend>0?"rgba(7,148,85,.09)":trend<0?"rgba(217,45,32,.09)":"rgba(100,116,139,.09)",padding:"3px 8px",borderRadius:999}}>{trend>0?"↑":trend<0?"↓":"→"} {Math.abs(trend)}%</span>}
      </div>
      <div style={{fontSize:30,fontWeight:900,color:accent?t.accent:t.text,letterSpacing:"-0.055em",lineHeight:1.02}}>{value}</div>
      {subValue!=null&&<div style={{marginTop:8,fontSize:13,color:t.textMuted,fontWeight:650}}>{subValue}</div>}
      {sub&&<div style={{marginTop:8,fontSize:12.5,color:t.textMuted,lineHeight:1.35}}>{sub}</div>}
    </div>
  );
}

function BarList({items,t}){
  const max=Math.max(...items.map(i=>i.value),1);
  return(
    <div style={{display:"grid",gap:14}}>
      {items.map(({label,value})=>{
        const pct=Math.max((value/max)*100,value>0?4:0);
        return(
          <div key={label}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:14,color:t.text}}>
              <span>{label}</span><strong style={{color:t.accent}}>{money(value)}</strong>
            </div>
            <div style={{height:8,background:t.barBg,borderRadius:999,overflow:"hidden"}}>
              <div style={{width:`${pct}%`,height:"100%",background:t.accentGrad,borderRadius:999}}/>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BreakdownCard({title,breakdown,t}){
  const S=makeS(t);
  const items=[{key:"mensual",label:"Plan trader"},{key:"anual",label:"Plan inversor"},{key:"omaha_gold",label:"Omaha Gold"},{key:"omaha_platinum",label:"Omaha Platinum"},{key:"clases",label:"Clases"},{key:"publicidad",label:"Publicidad"},{key:"qubits",label:"Qubits"}];
  return(
    <div style={S.card}>
      <h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:18}}>{title}</h3>
      <BarList items={items.map(({key,label})=>({label,value:safeNum(breakdown[key])}))} t={t}/>
    </div>
  );
}

// ─── Gráfico línea ────────────────────────────────────────────────────────────
function LineChart({ingresos,t,selectedMonth,onMonthChange}){
  const today=getToday();
  const availableMonths=useMemo(()=>{
    const keys=new Set();
    ingresos.forEach(i=>{if(i.fecha_pago)keys.add(monthKey(i.fecha_pago));});
    keys.add(monthKey(toISODate(today)));
    return Array.from(keys).sort().reverse();
  },[ingresos]);
  const sel=selectedMonth&&availableMonths.includes(selectedMonth)?selectedMonth:monthKey(toISODate(today));
  const[tip,setTip]=useState(null);
  const data=useMemo(()=>{const[y,m]=sel.split("-");return buildDailySeriesForMonth(ingresos,Number(y),Number(m)-1);},[ingresos,sel]);
  const S=makeS(t);
  const W=760,H=220,PL=50,PR=16,PT=16,PB=36,cW=W-PL-PR,cH=H-PT-PB;
  const maxVal=Math.max(...data.map(d=>d.total),1);
  const pts=data.map((d,i)=>({x:PL+(i/Math.max(data.length-1,1))*cW,y:PT+cH-(d.total/maxVal)*cH,d}));
  const pathD=pts.map((p,i)=>`${i===0?"M":"L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaD=`${pathD} L ${pts[pts.length-1].x.toFixed(1)} ${(PT+cH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(PT+cH).toFixed(1)} Z`;
  const yT=[0,.25,.5,.75,1].map(f=>({val:Math.round(maxVal*f),y:PT+cH-f*cH}));
  function handleChartMove(e){
    const rect=e.currentTarget.getBoundingClientRect();
    const xSvg=((e.clientX-rect.left)/Math.max(rect.width,1))*W;
    const clamped=Math.min(Math.max(xSvg,PL),W-PR);
    const idx=Math.round(((clamped-PL)/Math.max(cW,1))*Math.max(data.length-1,1));
    setTip(pts[Math.max(0,Math.min(pts.length-1,idx))]);
  }
  return(
    <div>
      <div style={{marginBottom:16}}>
        <select value={sel} onChange={e=>onMonthChange&&onMonthChange(e.target.value)} style={{...S.input,width:"auto",minWidth:200}}>
          {availableMonths.map(k=>(<option key={k} value={k}>{monthLabel(k)}</option>))}
        </select>
      </div>
      <div style={{position:"relative",width:"100%",overflowX:"auto"}}>
        <svg viewBox={`0 0 ${W} ${H}`} onMouseMove={handleChartMove} onMouseLeave={()=>setTip(null)} style={{width:"100%",display:"block",cursor:"crosshair"}}>
          <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={t.accent} stopOpacity=".22"/><stop offset="100%" stopColor={t.accent} stopOpacity=".01"/></linearGradient></defs>
          {yT.map(tk=>(<g key={tk.val}><line x1={PL} y1={tk.y} x2={W-PR} y2={tk.y} stroke={t.tdBorder} strokeWidth="1"/><text x={PL-6} y={tk.y+4} textAnchor="end" fontSize="11" fill={t.textMuted}>{tk.val}</text></g>))}
          {pts.filter((_,i)=>i%5===0||i===pts.length-1).map(p=>(<text key={p.d.day} x={p.x} y={H-6} textAnchor="middle" fontSize="11" fill={t.textMuted}>{p.d.label}</text>))}
          <path d={areaD} fill="url(#ag)"/>
          <path d={pathD} fill="none" stroke={t.accent} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>
          <rect x={PL} y={PT} width={cW} height={cH} fill="transparent" pointerEvents="all"/>
          {tip&&<circle cx={tip.x} cy={tip.y} r="5" fill={t.accent} stroke={t.cardBg} strokeWidth="2"/>}
        </svg>
        {tip&&(
          <div style={{position:"absolute",top:Math.max(0,tip.y-8),left:Math.min(tip.x+10,W-145),background:t.cardBg,border:`1px solid ${t.cardBorder}`,borderRadius:12,padding:"10px 14px",pointerEvents:"none",zIndex:10,fontSize:13,boxShadow:t.cardShadow,minWidth:130}}>
            <div style={{fontWeight:700,color:t.text,marginBottom:4}}>Día {tip.d.day}</div>
            <div style={{color:t.accent,fontWeight:800,fontSize:15}}>USD {tip.d.total}</div>
            <div style={{color:t.textMuted,fontSize:12,marginTop:4}}>{tip.d.ventas} venta{tip.d.ventas!==1?"s":""}</div>
            {tip.d.mensual>0&&<div style={{color:t.textMuted,fontSize:12}}>Mensual: USD {tip.d.mensual}</div>}
            {tip.d.anual>0&&<div style={{color:t.textMuted,fontSize:12}}>Anual: USD {tip.d.anual}</div>}
            {tip.d.clases>0&&<div style={{color:t.textMuted,fontSize:12}}>Clases: USD {tip.d.clases}</div>}
            {tip.d.publicidad>0&&<div style={{color:t.textMuted,fontSize:12}}>Publicidad: USD {tip.d.publicidad}</div>}
            {tip.d.omaha_gold>0&&<div style={{color:t.textMuted,fontSize:12}}>Omaha Gold: USD {tip.d.omaha_gold}</div>}
            {tip.d.omaha_platinum>0&&<div style={{color:t.textMuted,fontSize:12}}>Omaha Platinum: USD {tip.d.omaha_platinum}</div>}
            {tip.d.qubits>0&&<div style={{color:t.textMuted,fontSize:12}}>Qubits: USD {tip.d.qubits}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Torta ────────────────────────────────────────────────────────────────────
function PieChart({breakdown,title,t}){
  const S=makeS(t);
  const[hov,setHov]=useState(null);
  const slices=[{key:"mensual",label:"Plan trader",color:t.accent},{key:"anual",label:"Plan inversor",color:"#5b8dee"},{key:"omaha_gold",label:"Omaha Gold",color:"#c6a14b"},{key:"omaha_platinum",label:"Omaha Platinum",color:"#94a3b8"},{key:"clases",label:"Clases",color:"#34d399"},{key:"publicidad",label:"Publicidad",color:"#f97316"},{key:"qubits",label:"Qubits",color:"#a78bfa"}];
  const total=slices.reduce((a,s)=>a+safeNum(breakdown[s.key]),0);
  if(total===0)return(<div style={S.card}><h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:12}}>{title}</h3><div style={{color:t.textMuted}}>Sin datos disponibles.</div></div>);
  const CX=90,CY=90,R=72,RI=40;let angle=-Math.PI/2;
  const paths=slices.map(s=>{
    const val=safeNum(breakdown[s.key]);
    const sw=(val/total)*2*Math.PI;
    const x1=CX+R*Math.cos(angle),y1=CY+R*Math.sin(angle);
    const x2=CX+R*Math.cos(angle+sw),y2=CY+R*Math.sin(angle+sw);
    const xi1=CX+RI*Math.cos(angle),yi1=CY+RI*Math.sin(angle);
    const xi2=CX+RI*Math.cos(angle+sw),yi2=CY+RI*Math.sin(angle+sw);
    const lg=sw>Math.PI?1:0;
    const d=`M ${xi1} ${yi1} L ${x1} ${y1} A ${R} ${R} 0 ${lg} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${RI} ${RI} 0 ${lg} 0 ${xi1} ${yi1} Z`;
    angle+=sw;
    return{...s,val,pct:Math.round((val/total)*100),d};
  }).filter(s=>s.val>0);
  return(
    <div style={S.card}>
      <h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:16}}>{title}</h3>
      <div style={{display:"flex",alignItems:"center",gap:24,flexWrap:"wrap"}}>
        <svg viewBox="0 0 180 180" style={{width:170,flexShrink:0}}>
          {paths.length===1?<circle cx={CX} cy={CY} r={(R+RI)/2} fill="none" stroke={paths[0].color} strokeWidth={R-RI}/>:paths.map(p=>(<path key={p.key} d={p.d} fill={p.color} opacity={hov&&hov!==p.key?.35:1} style={{cursor:"pointer",transition:"opacity 0.15s"}} onMouseEnter={()=>setHov(p.key)} onMouseLeave={()=>setHov(null)}/>))}
          <text x={CX} y={CY-7} textAnchor="middle" fontSize="12" fontWeight="700" fill={t.textMuted}>TOTAL</text>
          <text x={CX} y={CY+10} textAnchor="middle" fontSize="14" fontWeight="800" fill={t.accent}>{total}</text>
        </svg>
        <div style={{display:"grid",gap:10}}>
          {paths.map(p=>(<div key={p.key} style={{display:"flex",alignItems:"center",gap:10,opacity:hov&&hov!==p.key?.35:1,transition:"opacity 0.15s"}} onMouseEnter={()=>setHov(p.key)} onMouseLeave={()=>setHov(null)}><div style={{width:11,height:11,borderRadius:3,background:p.color,flexShrink:0}}/><div><div style={{fontSize:13,fontWeight:600,color:t.text}}>{p.label}</div><div style={{fontSize:12,color:t.textMuted}}>USD {p.val} · {p.pct}%</div></div></div>))}
        </div>
      </div>
    </div>
  );
}

function AltasRenovacionesCard({rows,t,allClientes=[],onClienteClick}){
  const S=makeS(t);
  const [detalle,setDetalle]=useState(null);
  const [clientePendiente,setClientePendiente]=useState(null);
  const ultimos=(rows||[]).slice(-8);
  const max=Math.max(...ultimos.map(r=>r.total),1);
  const btnBase={all:"unset",cursor:"pointer",fontWeight:500,textDecoration:"underline",textUnderlineOffset:3,textDecorationColor:t.accent};
  const openDetalle=(r,titulo,items)=>setDetalle({titulo,mes:monthLabel(r.key),items:items||[]});
  const abrirCliente=(it)=>{
    if(!it)return;
    const byId=it.clienteId?allClientes.find(c=>String(c.id)===String(it.clienteId)):null;
    const pk=it.personaKey||personaKeyFromData({nombre:it.nombre,email:it.email});
    const byPersona=pk?allClientes.find(c=>personaKeyFromData(c)===pk):null;
    const byEmail=it.email?allClientes.find(c=>String(c.email||"").toLowerCase().trim()===String(it.email||"").toLowerCase().trim()):null;
    const byName=it.nombre?allClientes.find(c=>normPersonaText(c.nombre)===normPersonaText(it.nombre)):null;
    const found=byId||byPersona||byEmail||byName||{
      id:`listado-${it.key}`,
      nombre:it.nombre||"Sin nombre",
      email:it.email||"",
      servicio:it.servicio||"",
      monto:it.monto||0,
      fecha_inicio:it.fecha||null,
      vencimiento:null,
      estado:"historial",
      estadoSistema:"historial",
      __desdeListado:true
    };
    setClientePendiente(found);
    setDetalle(null);
  };
  const planLine=(r,plan,altaKey,renKey,altaItemsKey,renItemsKey)=>(
    <div>
      <span style={{color:t.textMuted,fontWeight:500}}>{plan}:</span>{" "}
      <button type="button" style={{...btnBase,color:t.text}} onClick={()=>openDetalle(r,`${plan} · Altas`,r[altaItemsKey])}>{r[altaKey]} altas</button>
      <span> · </span>
      <button type="button" style={{...btnBase,color:t.text}} onClick={()=>openDetalle(r,`${plan} · Renovaciones`,r[renItemsKey])}>{r[renKey]} renov.</button>
    </div>
  );
  const detalleItems=detalle?.items||[];
  useEffect(()=>{
    if(detalle||!clientePendiente)return;
    const c=clientePendiente;
    const timer=setTimeout(()=>{
      setClientePendiente(null);
      onClienteClick?.(c);
    },80);
    return()=>clearTimeout(timer);
  },[detalle,clientePendiente,onClienteClick]);
  useEffect(()=>{
    if(!detalle)return;
    const prev=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return()=>{document.body.style.overflow=prev;};
  },[detalle]);
  return(
    <div style={S.card}>
      <h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:8}}>Altas vs renovaciones por plan</h3>
      <div style={{fontSize:12,color:t.textMuted,marginBottom:16}}>Mes a mes: quién entra por primera vez, quién vuelve a pagar y tasa de renovación. Tocá cualquier número para ver el listado.</div>
      {!ultimos.length?<div style={{color:t.textMuted}}>Sin datos disponibles.</div>:(
        <div style={{display:"grid",gap:13}}>
          {ultimos.map(r=>{
            const pct=Math.max((r.total/max)*100,4);
            const tasaTxt=r.tasaRenovacion==null?"—":`${r.tasaRenovacion.toFixed(1).replace(".0","")}%`;
            return(
              <div key={r.key}>
                <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",fontSize:13,marginBottom:6,color:t.text}}>
                  <span style={{fontWeight:500,color:t.text}}>{monthLabel(r.key)}</span>
                  <button type="button" style={{...btnBase,color:t.textMuted,fontWeight:500}} onClick={()=>openDetalle(r,"Total de pagos",r.items)}>{r.total} pago{r.total!==1?"s":""}</button>
                </div>
                <div style={{height:8,background:t.barBg,borderRadius:999,overflow:"hidden",marginBottom:6}}>
                  <div style={{width:`${pct}%`,height:"100%",background:t.accentGrad,borderRadius:999}}/>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:6,fontSize:12,color:t.textMuted}}>
                  {planLine(r,"Trader","mensualAlta","mensualRenovacion","mensualAltaItems","mensualRenovacionItems")}
                  {planLine(r,"Inversor","anualAlta","anualRenovacion","anualAltaItems","anualRenovacionItems")}
                  {planLine(r,"Clases","clasesAlta","clasesRenovacion","clasesAltaItems","clasesRenovacionItems")}
                  {planLine(r,"Omaha Gold","omahaGoldAlta","omahaGoldRenovacion","omahaGoldAltaItems","omahaGoldRenovacionItems")}
                  {planLine(r,"Omaha Platinum","omahaPlatinumAlta","omahaPlatinumRenovacion","omahaPlatinumAltaItems","omahaPlatinumRenovacionItems")}
                  {r.tasaRenovacion!=null&&(
                    <button type="button" style={{...btnBase,color:t.textMuted,textAlign:"left",fontWeight:500}} onClick={()=>openDetalle(r,"Tasa de renovación de cursos · Clientes retenidos",r.tasaRenovacionItems)}>
                      <span style={{color:t.accent,fontWeight:600}}>Tasa de renovación de cursos:</span> {tasaTxt}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {detalle&&(
        <div
          style={{position:"fixed",inset:0,background:"rgba(0,0,0,.78)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:22,backdropFilter:"blur(6px)",overscrollBehavior:"contain"}}
          onClick={()=>setDetalle(null)}
          onWheel={e=>e.preventDefault()}
          onTouchMove={e=>e.preventDefault()}
        >
          <div style={{width:"min(760px,calc(100vw - 32px))",maxHeight:"84vh",overflow:"hidden",background:"#070d17",border:`1px solid ${t.border}`,borderRadius:20,boxShadow:"0 28px 90px rgba(0,0,0,.72)"}} onClick={e=>e.stopPropagation()}>
            <div style={{display:"flex",justifyContent:"space-between",gap:14,alignItems:"flex-start",padding:"20px 22px 14px",borderBottom:`1px solid ${t.border}`,background:"linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,0))"}}>
              <div style={{minWidth:0}}>
                <div style={{color:t.accent,fontSize:12,fontWeight:900,letterSpacing:.35,textTransform:"uppercase"}}>{detalle.mes}</div>
                <h3 style={{margin:"5px 0 0",color:t.text,fontSize:20,lineHeight:1.15}}>{detalle.titulo}</h3>
                <div style={{marginTop:5,color:t.textMuted,fontSize:12}}>{detalleItems.length} registro{detalleItems.length!==1?"s":""} · Tocá un cliente para abrir su historial</div>
              </div>
              <button type="button" onClick={()=>setDetalle(null)} style={{border:`1px solid ${t.border}`,background:"#111827",color:t.text,borderRadius:999,padding:"8px 15px",fontWeight:900,cursor:"pointer",boxShadow:"0 8px 24px rgba(0,0,0,.25)"}}>Cerrar</button>
            </div>
            <div
              style={{padding:18,maxHeight:"64vh",overflow:"auto",background:"#070d17",overscrollBehavior:"contain"}}
              onWheel={e=>e.stopPropagation()}
              onTouchMove={e=>e.stopPropagation()}
            >
              {!detalleItems.length?(
                <div style={{color:t.textMuted,fontSize:13}}>No hay registros para este filtro.</div>
              ):(
                <div style={{minWidth:620}}>
                  <div style={{display:"grid",gridTemplateColumns:"minmax(230px,1.6fr) 110px 105px 130px",gap:12,padding:"0 12px 8px",fontSize:11,color:t.textMuted,fontWeight:900,textTransform:"uppercase",letterSpacing:.3}}>
                    <div>Cliente</div>
                    <div>Fecha</div>
                    <div>Monto</div>
                    <div>Método</div>
                  </div>
                  <div style={{display:"grid",gap:8}}>
                    {detalleItems.map((it,idx)=>(
                      <div
                        key={`${it.key}-${idx}`}
                        style={{display:"grid",gridTemplateColumns:"minmax(230px,1.6fr) 110px 105px 130px",gap:12,alignItems:"center",padding:"11px 12px",border:`1px solid ${t.border}`,borderRadius:14,background:"#0c1422",fontSize:12}}
                      >
                        <div style={{minWidth:0}}>
                          <button
                            type="button"
                            onClick={(e)=>{e.stopPropagation();abrirCliente(it);}}
                            title="Abrir historial del cliente"
                            style={{all:"unset",cursor:"pointer",display:"block",maxWidth:"100%"}}
                          >
                            <div style={{color:t.text,fontWeight:800,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",textDecoration:"underline",textUnderlineOffset:3,textDecorationThickness:1.5,textDecorationColor:t.accent}}>
                              {it.nombre||"Sin nombre"}
                            </div>
                            <div style={{color:t.textMuted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginTop:2}}>{it.email||"Sin email"}</div>
                          </button>
                        </div>
                        <div style={{color:t.textMuted,whiteSpace:"nowrap"}}>{formatDate(it.fecha)}</div>
                        <div style={{color:t.accent,fontWeight:900,whiteSpace:"nowrap"}}>{money(it.monto)}</div>
                        <div style={{color:t.textMuted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{it.metodo||"Sin método"}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function MetodoPagoCard({items,title,t}){
  const S=makeS(t);
  const max=Math.max(...(items||[]).map(i=>i.total),1);
  return(
    <div style={S.card}>
      <h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:8}}>{title}</h3>
      <div style={{fontSize:12,color:t.textMuted,marginBottom:16}}>Desglose por método de pago registrado en el ingreso.</div>
      {!items?.length?<div style={{color:t.textMuted}}>Sin datos disponibles.</div>:(
        <div style={{display:"grid",gap:12}}>
          {items.map(i=>{
            const pct=Math.max((i.total/max)*100,4);
            return(
              <div key={i.key}>
                <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",fontSize:13,marginBottom:5}}>
                  <strong style={{color:t.text}}>{i.label}</strong>
                  <span style={{color:t.accent,fontWeight:900}}>USD {i.total}</span>
                </div>
                <div style={{height:8,background:t.barBg,borderRadius:999,overflow:"hidden"}}>
                  <div style={{width:`${pct}%`,height:"100%",background:t.accentGrad,borderRadius:999}}/>
                </div>
                <div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{i.count} ingreso{i.count!==1?"s":""}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── ClienteCard (paneles críticos) ──────────────────────────────────────────
// nameColor: color fijo para el nombre — oscuro sobre fondos claros (gracia/vencidos), claro sobre oscuros (por vencer dark mode)
function ClienteCard({cliente,accentBorder,accentBg,accentText,nameColor,dateLabel,onRenovarRapido,onAbrirRenovar,onEliminar,onVerDetalle,t}){
  const btn=makeBtn(t);
  return(
    <div style={{border:`1px solid ${t.cardBorder}`,borderLeft:`4px solid ${accentBorder}`,background:t.dark?"#101827":accentBg,borderRadius:14,padding:"9px 12px",height:60,boxSizing:"border-box",display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,transition:"box-shadow 0.15s, transform 0.15s",overflow:"hidden"}}
      onMouseEnter={e=>e.currentTarget.style.boxShadow=`0 10px 22px rgba(16,24,40,0.08)`}
      onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
      <div style={{cursor:"pointer",flex:"1 1 auto",minWidth:0}} onClick={()=>onVerDetalle(cliente)}>
        <div style={{fontWeight:700,color:nameColor||t.text,fontSize:14,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:"100%"}}>{cliente.nombre}</div>
        <div style={{fontSize:12,color:accentText,marginTop:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{svcLabel(cliente.servicio)} · {dateLabel} {formatDate(cliente.vencimiento)}</div>
      </div>
      <div style={{display:"flex",gap:5,flex:"0 0 auto",alignItems:"center"}}>
        <button style={{...btn(true),padding:"7px 10px",fontSize:13,lineHeight:1}} title="Renovar" onClick={()=>onRenovarRapido(cliente)}>✔</button>
        <button style={{...btn(false),padding:"7px 10px",fontSize:13,lineHeight:1}} title="Editar" onClick={()=>onAbrirRenovar(cliente)}>✏️</button>
        <button style={{...btn(false),padding:"7px 10px",fontSize:13,lineHeight:1}} title="Eliminar" onClick={()=>onEliminar(cliente)}>🗑</button>
      </div>
    </div>
  );
}

function CriticosPanel({titulo,badgeBg,badgeColor,clientes,rows,page,totalPages,setPage,accentBorder,accentBg,accentText,nameColor,dateLabel,onRenovarRapido,onAbrirRenovar,onEliminar,onVerDetalle,sectionRef,t}){
  const S=makeS(t);
  const visibleRows=rows||[];
  const rowSlots=[
    ...visibleRows,
    ...Array.from({length:Math.max(0,3-visibleRows.length)},(_,i)=>({__empty:true,id:`empty-${titulo}-${i}`}))
  ];
  return(
    <div style={{...S.card,display:"flex",flexDirection:"column",height:"auto",minHeight:374,borderTop:`3px solid ${accentBorder}`,overflow:"hidden"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,flex:"0 0 auto"}}>
        <div style={{fontSize:15,fontWeight:800,color:t.text}}>{titulo}</div>
        <div style={{minWidth:30,height:30,borderRadius:999,display:"flex",alignItems:"center",justifyContent:"center",background:badgeBg,color:badgeColor,fontWeight:800,fontSize:13}}>{clientes.length}</div>
      </div>
      <div style={{height:196,minHeight:196,maxHeight:196,flex:"0 0 196px",overflow:"hidden"}}>
        {clientes.length?(
          <div style={{display:"grid",gridTemplateRows:"repeat(3,60px)",gap:8,height:196,alignContent:"start"}}>
            {rowSlots.slice(0,3).map(c=>c.__empty?(
              <div key={c.id} style={{height:60,visibility:"hidden",pointerEvents:"none"}}/>
            ):(
              <ClienteCard key={c.id} cliente={c} accentBorder={accentBorder} accentBg={accentBg} accentText={accentText} nameColor={nameColor} dateLabel={dateLabel} onRenovarRapido={onRenovarRapido} onAbrirRenovar={onAbrirRenovar} onEliminar={onEliminar} onVerDetalle={onVerDetalle} t={t}/>
            ))}
          </div>
        ):(
          <div style={{color:t.textMuted,fontSize:13}}>Sin clientes en esta categoría.</div>
        )}
      </div>
      <div style={{minHeight:48,flex:"0 0 auto",display:"flex",alignItems:"flex-end",justifyContent:"center",paddingTop:18,marginTop:"auto",overflow:"hidden"}}>
        <Pagination page={page} totalPages={totalPages} setPage={setPage} sectionRef={sectionRef} t={t} compact/>
      </div>
    </div>
  );
}

// ─── ClienteForm ─────────────────────────────────────────────────────────────
function ClienteForm({title,subtitle,form,setForm,onGuardar,onCancelar,guardando,isModal=false,omahaEnabled=false,originalServicio=null,t}){
  const S=makeS(t);const btn=makeBtn(t);
  const {backdropProps,modalProps}=useSafeBackdropClose(onCancelar,isModal);
  const isClases=normalizeServicio(form.servicio)==="clases";
  const isPublicidad=normalizeServicio(form.servicio)==="publicidad";
  const isAnual=normalizeServicio(form.servicio)==="anual";
  const isQubits=normalizeServicio(form.servicio)==="qubits";
  useEffect(()=>{
    if(!isModal)return;
    const onKey=e=>{if(e.key==="Escape")onCancelar?.();};
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[isModal,onCancelar]);
  const inner=(
    <div className="sc-card-premium" style={{width:"100%",maxWidth:isModal?860:undefined,maxHeight:isModal?"calc(100vh - 48px)":undefined,overflowY:isModal?"auto":undefined,background:t.cardBg,borderRadius:18,padding:30,boxShadow:isModal?(t.dark?"0 34px 90px rgba(0,0,0,.52)":"0 30px 76px rgba(15,23,42,.20)"):t.cardShadow,border:`1px solid ${t.cardBorder}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12,marginBottom:24,paddingBottom:isModal?16:0,borderBottom:isModal?`1px solid ${t.tdBorder}`:undefined}}>
        <div style={{flex:"1 1 260px",minWidth:0,paddingRight:isModal?8:0}}>
          <h3 style={{margin:0,color:t.text,fontSize:20,fontWeight:900,letterSpacing:"-0.03em",lineHeight:1.15}}>{title}</h3>
          {subtitle&&<div style={{color:t.textMuted,fontSize:13,marginTop:6,lineHeight:1.45,wordBreak:"break-word"}}>{subtitle}</div>}
        </div>
        {isModal&&<button onClick={onCancelar} style={{...btn(false),flex:"0 0 auto",alignSelf:"flex-start",whiteSpace:"nowrap"}}>Cerrar</button>}
      </div>
      <div className="sc-form-grid" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16}}>
        {/* Nombre siempre primero */}
        <Field label={isPublicidad?"Empresa":"Nombre y apellido"} t={t}>
          <input autoFocus style={S.input} placeholder={isPublicidad?"Ej: Empresa ABC":"Ej: Luis Pérez"} value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})}/>
        </Field>
        {/* Servicio al lado del nombre — así el usuario elige clases antes de ver el campo email */}
        <Field label="Servicio" t={t}>
          <select style={S.input} value={form.servicio} onChange={e=>{const s=e.target.value;const sinEmail=["clases","publicidad","qubits"].includes(normalizeServicio(s));setForm({...form,servicio:s,monto:svcAmount(s),duracion_dias:svcDuration(s),email:sinEmail?"":form.email,deuda_restante:normalizeServicio(s)==="anual"?form.deuda_restante:0});}}>
            {!isOmaha(originalServicio)&&<><option value="mensual">Plan trader</option><option value="anual">Plan inversor</option><option value="clases">Clases</option><option value="publicidad">Publicidad</option></>}
            {(!isModal||isOmaha(originalServicio))&&<><option value="omaha_gold">Omaha Gold</option><option value="omaha_platinum">Omaha Platinum</option></>}
            {!isModal&&<option value="qubits">Qubits — pago único de por vida</option>}
          </select>
        </Field>
        {/* Email solo para planes — clases no lo necesita */}
        {!isClases&&!isPublicidad&&!isQubits&&(
          <Field label="Email" t={t}>
            <input style={S.input} placeholder="correo@ejemplo.com" readOnly={isModal&&isOmaha(originalServicio)} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
          </Field>
        )}
        <Field label={isPublicidad||isQubits?"Fecha de pago":isModal?"Fecha de renovación":"Fecha de inicio"} t={t}>
          <input type="date" style={{...S.input,colorScheme:t.dark?"dark":"light",WebkitAppearance:t.dark?"none":undefined,appearance:t.dark?"none":undefined}} value={form.fecha_inicio} onChange={e=>setForm({...form,fecha_inicio:e.target.value})}/>
        </Field>
        <Field label="Monto (USD)" t={t}>
          <input type="number" style={S.input} placeholder="0" min={isOmaha(form.servicio)?0:undefined} step={isOmaha(form.servicio)?0.01:undefined} readOnly={isQubits} value={form.monto} onChange={e=>setForm({...form,monto:e.target.value})}/>
        </Field>
        <Field label="Método de pago" t={t}>
          <select style={S.input} value={metodoPagoValido(form.metodo_pago)} onChange={e=>setForm({...form,metodo_pago:e.target.value})}>
            <option value="">Seleccionar método</option>
            {METODOS_PAGO.map(m=><option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        {!isClases&&!isPublicidad&&!isQubits&&(
          <Field label="Duración (días)" t={t}>
            <input type="number" style={S.input} placeholder="30" readOnly={isOmaha(form.servicio)} value={form.duracion_dias} onChange={e=>setForm({...form,duracion_dias:e.target.value})}/>
          </Field>
        )}
        <Field label="Recibe la venta" t={t}>
          <select style={S.input} value={vendedorPermitido(form.vendedor)} onChange={e=>setForm({...form,vendedor:e.target.value,transferido:e.target.value===""})}>
            <option value="">Cristian</option>
            <option value="Bahiano">Bahiano</option>
            <option value="Luigi">Luigi</option>
            <option value="Jeremy">Jeremy</option>
          </select>
        </Field>
        {isAnual&&(
          <Field label="Deuda restante (USD)" t={t}>
            <input type="number" style={S.input} placeholder="0" value={form.deuda_restante} onChange={e=>setForm({...form,deuda_restante:e.target.value})}/>
          </Field>
        )}
        <Field label="Notas" spanAll t={t}>
          <input style={S.input} placeholder="Observaciones opcionales" value={form.notas} onChange={e=>setForm({...form,notas:e.target.value})}/>
        </Field>
      </div>
      {isQubits&&<div style={{marginTop:16,color:t.textMuted,fontSize:13}}>Pago único de USD 1.000, sin vencimiento ni renovación. Solo registra el ingreso; los accesos se gestionan manualmente.</div>}
      {isOmaha(form.servicio)&&!omahaEnabled&&<div role="status" style={{marginTop:16,color:t.textMuted,fontSize:13}}>Omaha One: integración pendiente de activación. Podés consultar el plan, pero todavía no registrar ventas.</div>}
      <div style={{marginTop:24,display:"flex",justifyContent:"flex-end",gap:10,paddingTop:18,borderTop:`1px solid ${t.tdBorder}`}}>
        {isModal&&<button onClick={onCancelar} style={btn(false)}>Cancelar</button>}
        <button disabled={guardando||(isOmaha(form.servicio)&&!omahaEnabled)} style={{...btn(false,true),opacity:guardando||(isOmaha(form.servicio)&&!omahaEnabled)?0.55:1}} onClick={onGuardar}>{guardando?"Guardando...":isModal?"Confirmar renovación":isQubits?"Registrar venta":"Guardar cliente"}</button>
      </div>
    </div>
  );
  if(!isModal)return inner;
  return(
    <div
      style={{position:"fixed",inset:0,background:"rgba(8,14,26,0.72)",backdropFilter:"blur(4px)",display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"24px 16px",overflowY:"auto",zIndex:1000}}
      {...backdropProps}
    >
      <div style={{width:"100%",maxWidth:860,margin:"auto 0"}} {...modalProps}>{inner}</div>
    </div>
  );
}
function Field({label,children,spanAll=false,t}){
  const S=makeS(t);
  return(<div style={{gridColumn:spanAll?"1 / -1":"auto"}}><label style={S.label}>{label}</label>{children}</div>);
}

// ─── Vista Vivos ──────────────────────────────────────────────────────────────
function VivosView({t,userEmail,askConfirm}){
  const S=makeS(t);const btn=makeBtn(t);
  const[rows,setRows]=useState([]);
  const[loading,setLoading]=useState(true);
  const[saving,setSaving]=useState(false);
  const[editSaving,setEditSaving]=useState(false);
  const[error,setError]=useState("");
  const initialForm={fecha:toISODate(getToday()),tema:TEMAS_VIVOS[0],entraron:"",promedio:"",hablaron:"",compraron:""};
  const[form,setForm]=useState(initialForm);
  const[editingId,setEditingId]=useState(null);
  const[editForm,setEditForm]=useState(initialForm);
  const ref=useRef(null);
  const evoRef=useRef(null);
  const pag=usePagination(rows,PAGE.hist);
  function resetForm(){setForm({...initialForm});}
  function resetEdit(){setEditingId(null);setEditForm({...initialForm});}

  async function fetchVivos(){
    setLoading(true);setError("");
    const{data,error:e}=await supabase
      .from("vivos_metricas")
      .select("*")
      .order("fecha",{ascending:false})
      .order("created_at",{ascending:false});
    if(e){
      setRows([]);
      setError("Falta crear la tabla vivos_metricas en Supabase o revisar permisos.");
      setLoading(false);
      return;
    }
    setRows(data||[]);
    setLoading(false);
  }

  useEffect(()=>{fetchVivos();},[]);

  function n(v){return Math.max(0,Math.round(safeNum(v)));}
  function formDesdeRegistro(r){
    return{
      fecha:dateOnly(r.fecha)||toISODate(getToday()),
      tema:r.tema||TEMAS_VIVOS[0],
      entraron:String(n(r.entraron)),
      promedio:String(n(r.promedio)),
      hablaron:String(n(r.hablaron)),
      compraron:String(n(r.compraron))
    };
  }
  function payloadDesdeForm(f){
    return{
      fecha:f.fecha,
      tema:f.tema,
      entraron:n(f.entraron),
      promedio:n(f.promedio),
      hablaron:n(f.hablaron),
      compraron:n(f.compraron),
      creado_por:userEmail||"Sistema"
    };
  }
  function detalleVivo(payload,id=null,extra={}){
    return{nombre:"Vivos",vivo_id:id,fecha:payload.fecha,tema:payload.tema,entraron:payload.entraron,promedio:payload.promedio,hablaron:payload.hablaron,compraron:payload.compraron,...extra};
  }
  async function registrarHistorialVivo(accion,payload,id=null,extra={}){
    const detalle=detalleVivo(payload,id,{accion,...extra});
    const base={usuario_email:userEmail||"Sistema",accion,entidad:"Vivos",entidad_id:id||null,detalle};
    const [hRes,nRes]=await Promise.allSettled([
      supabase.from("historial_cambios").insert([base]),
      supabase.from("notas_cliente").insert([{cliente_id:null,usuario_email:userEmail||"Sistema",tipo:"vivo",contenido:accion,detalle}])
    ]);
    const histOk=hRes.status==="fulfilled"&&!hRes.value?.error;
    const notaOk=nRes.status==="fulfilled"&&!nRes.value?.error;
    if(!histOk&&!notaOk)console.warn("No se pudo guardar historial de vivo",hRes,nRes);
    return histOk||notaOk;
  }
  function editarRegistro(r){
    setError("");
    setEditingId(r.id);
    setEditForm(formDesdeRegistro(r));
  }
  async function eliminarRegistro(id){
    const actual=rows.find(r=>String(r.id)===String(id));
    setError("");
    const{error:e}=await supabase.from("vivos_metricas").delete().eq("id",id);
    if(e){setError("No se pudo eliminar el vivo.");return;}
    setRows(prev=>prev.filter(r=>String(r.id)!==String(id)));
    if(editingId===id)resetEdit();
    if(actual){
      await registrarHistorialVivo("eliminó vivo",{fecha:actual.fecha,tema:actual.tema,entraron:n(actual.entraron),promedio:n(actual.promedio),hablaron:n(actual.hablaron),compraron:n(actual.compraron)},id);
    }
  }
  function confirmarEliminarRegistro(r){
    const msg=`¿Eliminar el vivo de ${formatDate(r.fecha)} sobre ${r.tema}? Esta acción no se puede deshacer.`;
    if(askConfirm)askConfirm("Eliminar vivo",msg,()=>eliminarRegistro(r.id),{danger:true,label:"Eliminar"});
    else if(window.confirm(msg))eliminarRegistro(r.id);
  }
  const actionBtn=(danger=false)=>({
    ...btn(false),
    padding:"6px 10px",
    fontSize:12,
    lineHeight:1,
    minWidth:36,
    background:danger?"rgba(239,68,68,0.10)":t.btnLtBg,
    color:danger?"#ef4444":t.btnLtTx
  });
  const miniInput={...S.input,padding:"8px 10px",fontSize:12,borderRadius:10};
  const miniSelect={...S.select,padding:"8px 32px 8px 10px",fontSize:12,borderRadius:10,backgroundPosition:"right 10px center"};

  async function guardarVivo(){
    if(!form.fecha){setError("Cargá la fecha del vivo.");return;}
    if(!TEMAS_VIVOS.includes(form.tema)){setError("Elegí un tema válido.");return;}
    const payload=payloadDesdeForm(form);
    setSaving(true);setError("");
    const{data,error:e}=await supabase.from("vivos_metricas").insert([payload]).select().single();
    setSaving(false);
    if(e){setError("No se pudo guardar. Revisá que la tabla vivos_metricas exista y tenga permisos.");return;}
    const row=data||{...payload,id:`tmp-${Date.now()}`,created_at:new Date().toISOString()};
    setRows(prev=>[row,...prev]);
    await registrarHistorialVivo("registró vivo",payload,row.id||null);
    resetForm();
  }
  async function guardarEdicion(id){
    if(!editForm.fecha){setError("Cargá la fecha del vivo.");return;}
    if(!TEMAS_VIVOS.includes(editForm.tema)){setError("Elegí un tema válido.");return;}
    const anterior=rows.find(r=>String(r.id)===String(id));
    const payload=payloadDesdeForm(editForm);
    setEditSaving(true);setError("");
    const{data,error:e}=await supabase.from("vivos_metricas").update(payload).eq("id",id).select().single();
    setEditSaving(false);
    if(e){setError("No se pudo actualizar el vivo.");return;}
    const row=data||{...(anterior||{}),...payload,id};
    setRows(prev=>prev.map(r=>String(r.id)===String(id)?row:r));
    await registrarHistorialVivo("editó vivo",payload,id,{anterior:anterior?{fecha:anterior.fecha,tema:anterior.tema,entraron:n(anterior.entraron),promedio:n(anterior.promedio),hablaron:n(anterior.hablaron),compraron:n(anterior.compraron)}:null});
    resetEdit();
  }

  const stats=useMemo(()=>{
    const ordered=(rows||[]).slice().sort((a,b)=>String(a.fecha||"").localeCompare(String(b.fecha||""))||String(a.created_at||"").localeCompare(String(b.created_at||"")));
    const total=ordered.length;
    const sum=(key)=>ordered.reduce((a,r)=>a+n(r[key]),0);
    const entraron=sum("entraron"), promedioSum=sum("promedio"), hablaron=sum("hablaron"), compraron=sum("compraron");
    const avg=(val)=>total?Math.round((val/total)*10)/10:0;
    const byTema=TEMAS_VIVOS.map(tema=>{
      const rs=ordered.filter(r=>r.tema===tema);
      const vivos=rs.length;
      const entraronTotal=rs.reduce((a,r)=>a+n(r.entraron),0);
      const promedioTotal=rs.reduce((a,r)=>a+n(r.promedio),0);
      const hablaronTotal=rs.reduce((a,r)=>a+n(r.hablaron),0);
      const compraronTotal=rs.reduce((a,r)=>a+n(r.compraron),0);
      return{
        tema,vivos,entraronTotal,promedioTotal,hablaronTotal,compraronTotal,
        entraronAvg:vivos?Math.round((entraronTotal/vivos)*10)/10:0,
        promedioAvg:vivos?Math.round((promedioTotal/vivos)*10)/10:0,
        hablaronAvg:vivos?Math.round((hablaronTotal/vivos)*10)/10:0,
        compraronAvg:vivos?Math.round((compraronTotal/vivos)*10)/10:0,
        conversionEntrada:entraronTotal?Math.round((compraronTotal/entraronTotal)*1000)/10:0,
        conversionCharla:hablaronTotal?Math.round((compraronTotal/hablaronTotal)*1000)/10:0
      };
    }).filter(x=>x.vivos>0);
    const best=(key)=>byTema.length?byTema.slice().sort((a,b)=>safeNum(b[key])-safeNum(a[key]))[0]:null;
    return{
      ordered,total,entraron,promedioAvg:avg(promedioSum),hablaron,compraron,
      conversionEntrada:entraron?Math.round((compraron/entraron)*1000)/10:0,
      conversionCharla:hablaron?Math.round((compraron/hablaron)*1000)/10:0,
      byTema,
      bestEntraron:best("entraronAvg"),
      bestPromedio:best("promedioAvg"),
      bestHablaron:best("hablaronAvg"),
      bestCompraron:best("compraronTotal")
    };
  },[rows]);

  const vivosEvolucion=useMemo(()=>(
    (stats.ordered||[]).slice().sort((a,b)=>
      String(b.fecha||"").localeCompare(String(a.fecha||""))||
      String(b.created_at||"").localeCompare(String(a.created_at||""))
    )
  ),[stats.ordered]);
  const pagEvo=usePagination(vivosEvolucion,10);
  const pctConversionConsultas=(compraron,hablaron)=>{
    const h=n(hablaron),c=n(compraron);
    if(!h||!c)return "0%";
    const pct=(c/h)*100;
    return `${pct<1?pct.toFixed(2):pct.toFixed(1)}%`;
  };
  const maxEvo=Math.max(...(stats.ordered||[]).flatMap(r=>[n(r.entraron),n(r.promedio),n(r.hablaron),n(r.compraron)]),1);
  const maxTema=Math.max(...(stats.byTema||[]).flatMap(r=>[n(r.entraronAvg),n(r.promedioAvg),n(r.hablaronAvg),n(r.compraronTotal)]),1);
  const miniBar=(value,color=t.accent)=>(
    <div style={{height:7,background:t.barBg,borderRadius:999,overflow:"hidden",marginTop:5}}>
      <div style={{width:`${Math.max((safeNum(value)/maxEvo)*100,value>0?4:0)}%`,height:"100%",borderRadius:999,background:color}}/>
    </div>
  );
  const temaBar=(value,color=t.accent)=>(
    <div style={{height:7,background:t.barBg,borderRadius:999,overflow:"hidden",marginTop:5}}>
      <div style={{width:`${Math.max((safeNum(value)/maxTema)*100,value>0?4:0)}%`,height:"100%",borderRadius:999,background:color}}/>
    </div>
  );
  const editPanel=(r)=>editingId===r.id?(
    <div style={{marginTop:12,padding:12,border:`1px solid ${t.accent}`,borderRadius:14,background:t.dark?"rgba(212,162,58,.08)":"rgba(209,154,50,.08)"}}>
      <div style={{fontSize:11,color:t.accent,fontWeight:900,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10}}>Editando este vivo</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10}}>
        <input type="date" style={miniInput} value={editForm.fecha} onChange={e=>setEditForm({...editForm,fecha:e.target.value})}/>
        <select style={miniSelect} value={editForm.tema} onChange={e=>setEditForm({...editForm,tema:e.target.value})}>
          {TEMAS_VIVOS.map(x=><option key={x} value={x}>{x}</option>)}
        </select>
        <input type="number" min="0" style={miniInput} value={editForm.entraron} onChange={e=>setEditForm({...editForm,entraron:e.target.value})} placeholder="Entraron"/>
        <input type="number" min="0" style={miniInput} value={editForm.promedio} onChange={e=>setEditForm({...editForm,promedio:e.target.value})} placeholder="Media"/>
        <input type="number" min="0" style={miniInput} value={editForm.hablaron} onChange={e=>setEditForm({...editForm,hablaron:e.target.value})} placeholder="Hablaron"/>
        <input type="number" min="0" style={miniInput} value={editForm.compraron} onChange={e=>setEditForm({...editForm,compraron:e.target.value})} placeholder="Compraron"/>
      </div>
      <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:10,flexWrap:"wrap"}}>
        <button style={{...btn(false),padding:"7px 11px",fontSize:12}} onClick={resetEdit} disabled={editSaving}>Cancelar</button>
        <button style={{...btn(false,true),padding:"7px 12px",fontSize:12}} onClick={()=>guardarEdicion(r.id)} disabled={editSaving}>{editSaving?"Guardando...":"Guardar cambios"}</button>
      </div>
    </div>
  ):null;

  return(
    <div ref={ref} style={{display:"grid",gap:24}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
        <MetricCard title="Vivos cargados" value={stats.total} accent t={t}/>
        <MetricCard title="Entraron" value={stats.entraron} sub="total de asistentes únicos" t={t}/>
        <MetricCard title="Media promedio" value={stats.promedioAvg} sub="promedio por vivo" t={t}/>
        <MetricCard title="Hablaron" value={stats.hablaron} sub="personas que consultaron" t={t}/>
        <MetricCard title="Compraron" value={stats.compraron} sub={`Conversión ${stats.conversionCharla}%`} t={t}/>
        <MetricCard title="Conversión" value={`${stats.conversionCharla}%`} sub="compras ÷ consultas" t={t}/>
      </div>

      <div style={S.card}>
        <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:6}}>Registrar vivo</h3>
        {error&&<div style={{marginBottom:12,padding:"10px 12px",borderRadius:12,border:`1px solid ${t.danger}`,background:"rgba(239,68,68,.08)",color:t.danger,fontSize:13,fontWeight:700}}>{error}</div>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>
          <Field label="Fecha del vivo" t={t}><input type="date" style={S.input} value={form.fecha} onChange={e=>setForm({...form,fecha:e.target.value})}/></Field>
          <Field label="Tema" t={t}>
            <select style={S.select} value={form.tema} onChange={e=>setForm({...form,tema:e.target.value})}>
              {TEMAS_VIVOS.map(x=><option key={x} value={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="Cantidad que entró" t={t}><input type="number" min="0" style={S.input} value={form.entraron} onChange={e=>setForm({...form,entraron:e.target.value})} placeholder="Ej. 120"/></Field>
          <Field label="Media del vivo" t={t}><input type="number" min="0" style={S.input} value={form.promedio} onChange={e=>setForm({...form,promedio:e.target.value})} placeholder="Ej. 65"/></Field>
          <Field label="Personas que hablaron" t={t}><input type="number" min="0" style={S.input} value={form.hablaron} onChange={e=>setForm({...form,hablaron:e.target.value})} placeholder="Ej. 18"/></Field>
          <Field label="Compraron ese día" t={t}><input type="number" min="0" style={S.input} value={form.compraron} onChange={e=>setForm({...form,compraron:e.target.value})} placeholder="Ej. 5"/></Field>
        </div>
        <div style={{marginTop:16,display:"flex",justifyContent:"flex-end",gap:10,flexWrap:"wrap"}}>
          <button style={btn(false)} onClick={fetchVivos} disabled={loading||saving}>Actualizar</button>
          <button style={btn(false,true)} onClick={guardarVivo} disabled={saving}>{saving?"Guardando...":"Guardar vivo"}</button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:14}}>
        <div style={S.card}><div style={{fontSize:11,color:t.textMuted,fontWeight:900,textTransform:"uppercase"}}>Más visitas</div><div style={{fontSize:20,fontWeight:900,color:t.text,marginTop:6}}>{stats.bestEntraron?.tema||"—"}</div><div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{stats.bestEntraron?`${stats.bestEntraron.entraronAvg} entraron promedio`:"Sin datos"}</div></div>
        <div style={S.card}><div style={{fontSize:11,color:t.textMuted,fontWeight:900,textTransform:"uppercase"}}>Mayor media</div><div style={{fontSize:20,fontWeight:900,color:t.text,marginTop:6}}>{stats.bestPromedio?.tema||"—"}</div><div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{stats.bestPromedio?`${stats.bestPromedio.promedioAvg} media promedio`:"Sin datos"}</div></div>
        <div style={S.card}><div style={{fontSize:11,color:t.textMuted,fontWeight:900,textTransform:"uppercase"}}>Más consultas</div><div style={{fontSize:20,fontWeight:900,color:t.text,marginTop:6}}>{stats.bestHablaron?.tema||"—"}</div><div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{stats.bestHablaron?`${stats.bestHablaron.hablaronAvg} hablan promedio`:"Sin datos"}</div></div>
        <div style={S.card}><div style={{fontSize:11,color:t.textMuted,fontWeight:900,textTransform:"uppercase"}}>Más compras</div><div style={{fontSize:20,fontWeight:900,color:t.text,marginTop:6}}>{stats.bestCompraron?.tema||"—"}</div><div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{stats.bestCompraron?`${stats.bestCompraron.compraronTotal} compras totales`:"Sin datos"}</div></div>
      </div>

      <div ref={evoRef} style={S.card}>
        <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:16}}>Evolución vivo a vivo</h3>
        {loading?<Skeleton rows={5} cols={4} t={t}/>:!vivosEvolucion.length?<div style={{color:t.textMuted}}>Sin vivos cargados todavía.</div>:(
          <>
            <div style={{display:"grid",gap:12}}>
              {pagEvo.rows.map(r=>(
                <div key={r.id} style={{padding:"12px 14px",border:`1px solid ${editingId===r.id?t.accent:t.cardBorder}`,borderRadius:14,background:t.dark?"#0b111d":"#fbfcfe"}}>
                  <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",marginBottom:10}}>
                    <div>
                      <div style={{fontWeight:900,color:t.text}}>{formatDate(r.fecha)} · {r.tema}</div>
                      <div style={{fontSize:12,color:t.textMuted}}>Conversión: {pctConversionConsultas(r.compraron,r.hablaron)} <span style={{opacity:.75}}>(compras ÷ consultas)</span></div>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                      <strong style={{color:t.accent}}>{n(r.compraron)} compra{n(r.compraron)!==1?"s":""}</strong>
                      <button title="Editar vivo" style={actionBtn(false)} onClick={()=>editarRegistro(r)}>✏️</button>
                      <button title="Eliminar vivo" style={actionBtn(true)} onClick={()=>confirmarEliminarRegistro(r)}>🗑</button>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))",gap:10,fontSize:12,color:t.textMuted}}>
                    <div><b style={{color:t.text}}>Entraron:</b> {n(r.entraron)}{miniBar(n(r.entraron))}</div>
                    <div><b style={{color:t.text}}>Media:</b> {n(r.promedio)}{miniBar(n(r.promedio),"#60a5fa")}</div>
                    <div><b style={{color:t.text}}>Hablaron:</b> {n(r.hablaron)}{miniBar(n(r.hablaron),"#f59e0b")}</div>
                    <div><b style={{color:t.text}}>Compraron:</b> {n(r.compraron)}{miniBar(n(r.compraron),"#22c55e")}</div>
                  </div>
                  {editPanel(r)}
                </div>
              ))}
            </div>
            <Pagination page={pagEvo.page} totalPages={pagEvo.totalPages} setPage={pagEvo.setPage} sectionRef={evoRef} t={t} compact/>
          </>
        )}
      </div>

      <div style={S.card}>
        <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:16}}>Rendimiento por tema</h3>
        {!stats.byTema.length?<div style={{color:t.textMuted}}>Sin datos por tema todavía.</div>:(
          <div style={{display:"grid",gap:12}}>
            {stats.byTema.map(r=>(
              <div key={r.tema} style={{padding:"12px 14px",border:`1px solid ${t.cardBorder}`,borderRadius:14,background:t.dark?"#0b111d":"#fbfcfe"}}>
                <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",marginBottom:10}}>
                  <strong style={{color:t.text}}>{r.tema}</strong>
                  <span style={{color:t.textMuted,fontSize:12}}>{r.vivos} vivo{r.vivos!==1?"s":""}</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",gap:10,fontSize:12,color:t.textMuted}}>
                  <div><b style={{color:t.text}}>Entraron prom.:</b> {r.entraronAvg}{temaBar(r.entraronAvg)}</div>
                  <div><b style={{color:t.text}}>Media prom.:</b> {r.promedioAvg}{temaBar(r.promedioAvg,"#60a5fa")}</div>
                  <div><b style={{color:t.text}}>Hablaron prom.:</b> {r.hablaronAvg}{temaBar(r.hablaronAvg,"#f59e0b")}</div>
                  <div><b style={{color:t.text}}>Compras totales:</b> {r.compraronTotal}{temaBar(r.compraronTotal,"#22c55e")}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

// ─── Vista Historial ──────────────────────────────────────────────────────────
function HistorialView({t}){
  const S=makeS(t);
  const[hist,setHist]=useState([]);
  const[loading,setLoading]=useState(true);
  const ref=useRef(null);
  const pag=usePagination(hist,PAGE.hist);

  function recibeDesdeIngreso(i){
    const txt=String(i?.notas||"");
    const m=txt.match(/Cobró\s+(Cristian|Bahiano|Baiano|Luigi|Jeremy)/i)
      || txt.match(/(?:recibe|recibió|recibio)\s*:?\s*(Cristian|Bahiano|Baiano|Luigi|Jeremy)/i);
    const r=String(m?.[1]||"").trim();
    if(!r)return "";
    return r==="Baiano"?"Bahiano":r;
  }
  function estadoDesdeIngreso(i,recibe){
    const txt=String(i?.notas||"");
    if(/Pendiente de recepción|Pendiente de transferencia|pendiente_transferencia\s*:?\s*true/i.test(txt))return "Pendiente de recepción";
    if(recibe==="Luigi"||recibe==="Jeremy"){
      if(/Transferencia recibida por/i.test(txt))return "Recibido";
      return "Pendiente de recepción";
    }
    return "Cobrado";
  }
  function ingresoComoHistorial(i){
    const recibe=recibeDesdeIngreso(i)||"Cristian";
    const estado=estadoDesdeIngreso(i,recibe);
    return{
      id:`ingreso-${i.id}`,
      created_at:i.created_at||i.fecha_pago||new Date().toISOString(),
      usuario_email:i.usuario_email||"Sistema",
      accion:"ingreso registrado",
      entidad:"cliente",
      entidad_id:i.cliente_id||null,
      detalle:{
        nombre:i.cliente_nombre||i.nombre||"Ingreso",
        email:i.email||"",
        monto:safeNum(i.monto),
        recibe,
        servicio:normalizeServicio(i.servicio),
        ingreso_id:i.id,
        estado
      }
    };
  }
  function vivoNum(v){return Math.max(0,Math.round(safeNum(v)));}
  function vivoComoHistorial(v){
    return{
      id:`vivo-${v.id}`,
      created_at:v.created_at||v.fecha||new Date().toISOString(),
      usuario_email:v.creado_por||"Sistema",
      accion:"registró vivo",
      entidad:"Vivos",
      entidad_id:v.id||null,
      detalle:{
        nombre:"Vivos",
        vivo_id:v.id||null,
        fecha:v.fecha,
        tema:v.tema,
        entraron:vivoNum(v.entraron),
        promedio:vivoNum(v.promedio),
        hablaron:vivoNum(v.hablaron),
        compraron:vivoNum(v.compraron)
      }
    };
  }

  function notaComoHistorial(n,clienteMap={}){
    const d=n.detalle||{};
    const c=n.cliente_id?clienteMap[String(n.cliente_id)]:null;
    const tipo=String(n.tipo||"nota").toLowerCase();
    const contenido=String(n.contenido||"").trim();
    let accion="nota de cliente";
    if(tipo.includes("renov"))accion="renovación de cliente";
    else if(tipo==="alta")accion="guardó nuevo cliente";
    else if(tipo==="estado")accion="cambio de estado";
    else if(tipo==="pago"||contenido.toLowerCase().includes("transferencia"))accion="pago / transferencia";
    else if(tipo==="drive_pending")accion="Drive pendiente";
    else if(tipo==="caja")accion="registró caja";
    else if(tipo==="vivo")accion=d.accion||contenido||"vivo";
    else if(tipo&&tipo!=="nota")accion=tipo;
    return{
      id:`nota-${n.id}`,
      created_at:n.created_at||new Date().toISOString(),
      usuario_email:n.usuario_email||"Sistema",
      accion,
      entidad:accion.toLowerCase().includes("drive")?"Drive":(accion.toLowerCase().includes("caja")?"Caja diaria":"cliente"),
      entidad_id:n.cliente_id||null,
      detalle:{
        nombre:c?.nombre||d.nombre||d.cliente||d.venta||d.email||contenido||"Cliente",
        email:c?.email||d.email||"",
        nota:contenido,
        ...d
      }
    };
  }

  function dedupeHistorial(rows){
    const vistos=new Set();
    const out=[];
    function cat(h){
      const a=String(h.accion||"").toLowerCase();
      if(a.includes("drive"))return "drive";
      if(a.includes("vivo"))return "vivo";
      if(a.includes("caja"))return "caja";
      if(a.includes("renov"))return "renovacion";
      if(a.includes("nuevo")||a.includes("alta"))return "alta";
      if(a.includes("pago")||a.includes("transferencia"))return "pago";
      if(a.includes("ingreso"))return "ingreso";
      if(a.includes("estado")||a.includes("baja"))return "estado";
      return a||"otro";
    }
    (rows||[])
      .filter(Boolean)
      .sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")))
      .forEach(h=>{
        const d=h.detalle||{};
        const c=cat(h);
        const ingresoId=String(d.ingreso_id||"").trim();
        const vivoId=String(d.vivo_id||h.entidad_id||"").trim();
        const fecha=String(d.fecha||String(h.created_at||"").slice(0,10));
        let key="";
        if(ingresoId&&(c==="renovacion"||c==="alta"||c==="pago"||c==="ingreso")){
          key=`ingreso:${ingresoId}:${c}`;
        }else if(c==="caja"){
          key=`caja:${fecha}:${String(d.monto??"")}:${String(d.recibe||d.recibio_venta||"").toLowerCase()}:${String(d.ingreso_id||"")}`;
        }else if(c==="vivo"&&vivoId){
          key=`vivo:${vivoId}:${c}:${String(h.accion||"").toLowerCase()}`;
        }else{
          const bucket=String(h.created_at||"").slice(0,16);
          key=[
            c,bucket,
            String(h.entidad||"").toLowerCase(),
            String(h.entidad_id||""),
            String(d.nombre||"").toLowerCase(),
            String(d.email||"").toLowerCase(),
            String(d.monto??""),
            String(d.nota||d.contenido||"").slice(0,80).toLowerCase()
          ].join("|");
        }
        if(vistos.has(key))return;
        vistos.add(key);
        out.push(h);
      });
    return out.slice(0,300);
  }

  useEffect(()=>{
    let alive=true;
    async function load(){
      setLoading(true);
      try{
        const [hRes,nRes,iRes,vRes,cRes]=await Promise.all([
          supabase.from("historial_cambios").select("*").order("created_at",{ascending:false}).limit(500),
          supabase.from("notas_cliente").select("*").order("created_at",{ascending:false}).limit(500),
          supabase.from("ingresos").select("*").order("created_at",{ascending:false}).limit(500),
          supabase.from("vivos_metricas").select("*").order("created_at",{ascending:false}).limit(500),
          supabase.from("clientes").select("id,nombre,email").limit(2000)
        ]);
        const clientesMap={};
        (cRes?.data||[]).forEach(c=>{clientesMap[String(c.id)]=c;});
        const histBase=hRes?.error?[]:(hRes?.data||[]);
        const notasExtra=(nRes?.error?[]:(nRes?.data||[]))
          .filter(n=>String(n.tipo||"").toLowerCase()!=="drive_pending" || String(n.detalle?.last_error||n.detalle?.error||"").trim())
          .map(n=>notaComoHistorial(n,clientesMap));
        const existentesIngreso=new Set(
          [...histBase,...notasExtra]
            .map(h=>String(h.detalle?.ingreso_id||""))
            .filter(Boolean)
        );
        const ingresosExtra=(iRes?.error?[]:(iRes?.data||[]))
          .filter(i=>i.id&&!existentesIngreso.has(String(i.id)))
          .map(ingresoComoHistorial);
        const vivosExtra=(vRes?.error?[]:(vRes?.data||[])).map(vivoComoHistorial);
        const combinado=dedupeHistorial([...histBase,...notasExtra,...vivosExtra,...ingresosExtra]);
        if(alive)setHist(combinado);
      }catch(err){
        console.warn("No se pudo cargar historial",err);
        if(alive)setHist([]);
      }finally{
        if(alive)setLoading(false);
      }
    }
    load();
    return()=>{alive=false;};
  },[]);

  function badge(accion){
    const b={display:"inline-block",padding:"3px 9px",borderRadius:999,fontSize:11,fontWeight:700,border:"1px solid transparent"};
    if(accion?.includes("eliminó"))return{...b,background:"#fee2e2",color:"#991b1b",borderColor:"#fca5a5"};
    if(accion?.includes("caja"))return{...b,background:"#ecfeff",color:"#155e75",borderColor:"#67e8f9"};
    if(accion?.includes("renovó")||accion?.includes("renovación"))return{...b,background:"#ede9fe",color:"#5b21b6",borderColor:"#c4b5fd"};
    if(accion?.includes("ingreso"))return{...b,background:"#dcfce7",color:"#166534",borderColor:"#86efac"};
    if(accion?.includes("guardó")||accion?.includes("nuevo"))return{...b,background:"#d1fae5",color:"#065f46",borderColor:"#6ee7b7"};
    if(accion?.includes("pago"))return{...b,background:"#fff7ed",color:"#9a3412",borderColor:"#fdba74"};
    return{...b,background:"#f1f5f9",color:"#334155",borderColor:"#cbd5e1"};
  }
  function histEntidad(h){
    if(String(h.entidad||"").toLowerCase()==="caja"||String(h.entidad||"").toLowerCase()==="caja diaria"||String(h.accion||"").toLowerCase().includes("caja"))return "Caja diaria";
    return h.detalle?.nombre||h.entidad||"-";
  }
  function histDetalle(h){
    const d=h.detalle||null;
    if(!d)return "—";
    if(histEntidad(h)==="Caja diaria"){
      const partes=[];
      if(d.fecha)partes.push(`Fecha: ${formatDate(d.fecha)}`);
      if(d.recibe)partes.push(`Recibió: ${d.recibe}`);
      if(d.monto!=null)partes.push(`Monto: USD ${d.monto}`);
      if(d.saldo_cancelado!=null)partes.push(`Saldo neteado: USD ${Math.abs(Number(d.saldo_cancelado||0))}`);
      if(d.cantidad!=null)partes.push(`Registros afectados: ${d.cantidad}`);
      if(d.total!=null)partes.push(`Total eliminado: USD ${d.total}`);
      if(d.concepto){
        const conceptoHumano=String(d.concepto).replace(/_/g," ").replace(/^./,c=>c.toUpperCase());
        partes.push(`Concepto: ${conceptoHumano}`);
      }
      return partes.length?partes.join(" · "):"—";
    }
    const labels={
      email:"Email",servicio:"Servicio",monto:"Monto",recibe:"Cobró",recibio_venta:"Cobró",recibe_final:"Recibió finalmente",vendedor:"Vendedor",
      pendiente_transferencia:"Estado",estado:"Estado",ingreso_id:"Ingreso",fecha_recepcion:"Fecha de recepción",caja_id:"Caja",pendiente_id:"Pendiente",
      nota:"Nota",contenido:"Contenido",cliente:"Cliente",rollback:"Reversión",caja_eliminada:"Caja eliminada",origen:"Origen",venta:"Venta"
    };
    return Object.entries(d).filter(([k])=>k!=="nombre"&&k!=="accion").map(([k,v])=>{
      let valor=v;
      if(k==="pendiente_transferencia")valor=v?"Pendiente de recepción":"Cobrado";
      if(k==="fecha_recepcion")valor=formatDate(v);
      if(k==="servicio")valor=svcLabel(v);
      if(typeof valor==="object"&&valor!==null)valor=Object.entries(valor).map(([kk,vv])=>`${labels[kk]||kk}: ${vv}`).join(", ");
      return `${labels[k]||k.replace(/_/g," ")}: ${valor}`;
    }).join(" · ")||"—";
  }
  return(
    <div ref={ref} style={S.card}>
      <div style={{marginBottom:20}}>
        <h3 style={{margin:0,color:t.text,fontWeight:800,fontSize:20}}>Historial de cambios</h3>
      </div>
      {loading?<Skeleton rows={6} cols={5} t={t}/>:hist.length===0?(
        <div style={{color:t.textMuted,padding:24,textAlign:"center"}}>Sin registros recientes.</div>
      ):(
        <>
          <div className="sc-table-wrap" style={{overflowX:"auto"}}>
            <table className="sc-hist-table" style={S.table}>
              <thead><TableHeader cols={["Fecha y hora","Usuario","Acción","Cliente / sección","Detalle"]} t={t}/></thead>
              <tbody>
                {pag.rows.map(h=>(
                  <tr key={h.id}>
                    <td style={{...S.td,whiteSpace:"nowrap",fontSize:13}}>{formatDateTime(h.created_at)}</td>
                    <td style={{...S.td,fontSize:13}}>{h.usuario_email||"-"}</td>
                    <td style={S.td}><span style={badge(h.accion)}>{h.accion||"-"}</span></td>
                    <td style={{...S.td,fontWeight:600}}>{histEntidad(h)}</td>
                    <td style={{...S.td,color:t.textMuted,fontSize:12,maxWidth:320,wordBreak:"break-word",whiteSpace:"normal",lineHeight:1.5}}>
                      {histDetalle(h)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={pag.page} totalPages={pag.totalPages} setPage={pag.setPage} sectionRef={ref} t={t}/>
        </>
      )}
    </div>
  );
}


// ─── Componente principal ─────────────────────────────────────────────────────
export default function App(){
  const[user,setUser]=useState(null);
  const[omahaStatus,setOmahaStatus]=useState({enabled:false,memberships:[]});
  useEffect(()=>{if(!user){setOmahaStatus({enabled:false,memberships:[]});return;}let live=true;const load=async()=>{const{data,error}=await supabase.rpc("omaha_status");if(live&&!error&&data)setOmahaStatus(data);};load();const timer=setInterval(load,15000);return()=>{live=false;clearInterval(timer);};},[user?.id]);
  const[emailLogin,setEmailLogin]=useState("");
  const[password,setPassword]=useState("");
  const[showPwd,setShowPwd]=useState(false);
  const[clientes,setClientes]=useState([]);
  const[ingresos,setIngresos]=useState([]);
  const[loading,setLoading]=useState(true);
  const[activeView,setActiveView]=useState("operativa");
  const[showForm,setShowForm]=useState(false);
  const[showRenovar,setShowRenovar]=useState(false);
  const[guardando,setGuardando]=useState(false);
  const[renovando,setRenovando]=useState(false);
  const[busqueda,setBusqueda]=useState("");
  const[filtro,setFiltro]=useState("todos");
  const[grupoMembresia,setGrupoMembresia]=useState("todos");
  const[form,setForm]=useState(FORM_DEF);
  const[renovarForm,setRenovarForm]=useState({...FORM_DEF,id:null});
  const[dark,setDark]=useState(true);
  const[clienteDetalle,setClienteDetalle]=useState(null);
  const[pagoCliente,setPagoCliente]=useState(null);
  const[deudaCliente,setDeudaCliente]=useState(null);
  const[confirm,setConfirm]=useState(null);
  const[busquedaRapida,setBusquedaRapida]=useState(false);
  const[ingDesde,setIngDesde]=useState("");
  const[ingHasta,setIngHasta]=useState("");
  const[emailSaved,setEmailSaved]=useState(null);
  const[vendedorRenovacion,setVendedorRenovacion]=useState("");
  const[editIngreso,setEditIngreso]=useState(null);
  const[transferenciasRecibidas,setTransferenciasRecibidas]=useState([]);
  const[ventasPendientesNotas,setVentasPendientesNotas]=useState([]);
  // Selección por venta pendiente (no por cliente): permite saldar varias juntas.
  const[pendientesSeleccionados,setPendientesSeleccionados]=useState([]);
  const[procesandoPendientesLote,setProcesandoPendientesLote]=useState(false);
  const[cajaMovimientos,setCajaMovimientos]=useState([]);
  const[cajaForm,setCajaForm]=useState({fecha:toISODate(getToday()),recibe:"Cristian",monto:""});
  const[cajaEliminarFecha,setCajaEliminarFecha]=useState(toISODate(getToday()));

  const toast=useToast();

  const baseRef=useRef(null);const vencRef=useRef(null);
  const deudRef=useRef(null);const clasesRef=useRef(null);
  const ingRef=useRef(null);const critRef=useRef(null);const pendRef=useRef(null);const semanaActualRef=useRef(null);const cajaRef=useRef(null);
  const actionLocks=useRef(new Set());
  const recepcionLoteLock=useRef(false);
  const impagoRepairLocks=useRef(new Set());

  useEffect(()=>{applyDateColorScheme(dark);},[dark]);

  const t=getT(dark);const S=makeS(t);const btn=makeBtn(t);const navBtn=makeNavBtn(t);
  const topNavBtn=(active=false)=>({...navBtn(active),padding:"8px 11px",fontSize:12.5,minHeight:39,whiteSpace:"nowrap"});
  const topMiniBtn={padding:"8px 10px",borderRadius:10,border:`1px solid ${t.navInBr}`,background:t.navInBg,cursor:"pointer",color:t.text,fontSize:12.5,fontWeight:700,minHeight:39,whiteSpace:"nowrap"};

  // Ctrl+K
  useEffect(()=>{
    function onKey(e){if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();setBusquedaRapida(true);}}
    window.addEventListener("keydown",onKey);
    return()=>window.removeEventListener("keydown",onKey);
  },[]);

  function askConfirm(title,message,onConfirm,{danger=false,label="Confirmar",showVendedor=false,showRecibeFinal=false,showFecha=false,montoDefault=null,fechaDefault=null,metodoDefault="",onConfirmFn=null}={}){
    setConfirm({title,message,onConfirm,danger,label,showVendedor,showRecibeFinal,showFecha,montoDefault,montoRenovacion:montoDefault,fechaRenovacion:fechaDefault||toISODate(getToday()),metodoPago:metodoDefault||"",recibeFinal:showRecibeFinal?"":"Cristian",onConfirmFn});
  }

  function pagosRelacionadosACliente(cliente){
    if(!cliente)return[];
    const personaBase=personaKeyFromData(cliente);
    // No filtrar por fecha_inicio: si una conversión anterior pisó la fecha,
    // se perdería el pago original. Para calcular crédito anual impago necesitamos
    // todos los pagos de la misma persona/cliente.
    return (ingresos||[]).filter(i=>{
      const mismoId=String(i.cliente_id||"")===String(cliente.id||"");
      const mismaPersona=personaBase&&(
        personaKeyFromData({nombre:i.cliente_nombre,email:i.email})===personaBase ||
        personaCoincide({nombre:i.cliente_nombre,email:i.email},cliente)
      );
      return !!(mismoId||mismaPersona);
    });
  }
  function pagosCreditoAnualImpago(cliente){
    const pagos=pagosRelacionadosACliente(cliente);
    const anuales=pagos.filter(i=>normalizeServicio(i.servicio)==="anual");
    const fechasAnuales=anuales.map(i=>dateOnly(i.fecha_pago||i.created_at)).filter(Boolean).sort();
    const fechaBase=fechasAnuales[0]||dateOnly(cliente?.fecha_inicio)||dateOnly(cliente?.created_at)||null;
    const mensualesPosteriores=fechaBase?pagos.filter(i=>{
      if(normalizeServicio(i.servicio)!=="mensual")return false;
      const fp=dateOnly(i.fecha_pago||i.created_at);
      return fp&&fp>=fechaBase;
    }):[];
    // Para convertir un Plan inversor impago a Plan trader:
    // - no se suman pagos mensuales anteriores al Plan inversor;
    // - sí se suman los pagos mensuales posteriores, porque ya pertenecen a la etapa Plan trader.
    return anuales.length?[...anuales,...mensualesPosteriores]:pagos;
  }
  function montoPagadoCliente(cliente){
    const total=pagosCreditoAnualImpago(cliente).reduce((a,i)=>a+safeNum(i.monto),0);
    return total>0?total:safeNum(cliente?.monto);
  }
  function calcularCreditoMensualPorImpago(cliente){
    const pagos=pagosCreditoAnualImpago(cliente);
    const anuales=pagos.filter(i=>normalizeServicio(i.servicio)==="anual");
    const mensualesPosteriores=pagos.filter(i=>normalizeServicio(i.servicio)==="mensual");
    const pagado=pagos.reduce((a,i)=>a+safeNum(i.monto),0)||safeNum(cliente?.monto);
    const pagadoAnual=anuales.reduce((a,i)=>a+safeNum(i.monto),0);
    const pagadoMensualPosterior=mensualesPosteriores.reduce((a,i)=>a+safeNum(i.monto),0);
    const tarifa=esConversionImpagoAnual(cliente)
      ? (Number(String(cliente.notas||"").match(/mes\(es\) completos a USD\s*(\d+(?:\.\d+)?)/i)?.[1])||safeNum(cliente.monto)||svcAmount("mensual"))
      : svcAmount("mensual");
    const meses=mesesTraderPorMontoPagado(pagado,tarifa);
    const fechasAnuales=anuales.map(i=>dateOnly(i.fecha_pago||i.created_at)).filter(Boolean).sort();
    const fechasPagos=pagos.map(i=>dateOnly(i.fecha_pago||i.created_at)).filter(Boolean).sort();
    const fechaInicio=fechasAnuales[0]||fechasPagos[0]||dateOnly(cliente?.fecha_inicio)||dateOnly(cliente?.created_at)||toISODate(getToday());
    const vencDate=addCalendarMonths(fechaInicio,meses)||parseISODate(fechaInicio);
    const fechaVencimiento=toISODate(vencDate);
    const dias=Math.max(0,diffDays(parseISODate(fechaInicio),parseISODate(fechaVencimiento)));
    return{pagado,pagadoAnual,pagadoMensualPosterior,meses,fechaInicio,fechaVencimiento,dias,tarifa,pagos_credito:pagos.length};
  }
  function esConversionImpagoAnual(cliente){
    const txt=String(cliente?.notas||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    return normalizeServicio(cliente?.servicio)==="mensual"&&(
      txt.includes("saldo anual impago")||
      txt.includes("credito anual impago")||
      txt.includes("se paso a plan trader")||
      txt.includes("se pasa a plan trader")
    );
  }
  function creditoImpagoEstaMal(cliente,credito){
    const vencActual=dateOnly(cliente?.fecha_vencimiento||cliente?.vencimiento||resolveDueDate(cliente));
    const inicioActual=dateOnly(cliente?.fecha_inicio);
    const durActual=safeNum(cliente?.duracion_dias);
    return (
      vencActual!==credito.fechaVencimiento ||
      inicioActual!==credito.fechaInicio ||
      durActual!==credito.dias ||
      normalizeServicio(cliente?.servicio)!=="mensual" ||
      safeNum(cliente?.deuda_restante)!==0 ||
      safeNum(cliente?.monto)!==credito.tarifa
    );
  }
  async function repararCreditoImpagoConvertido(cliente,{auto=false}={}){
    const credito=calcularCreditoMensualPorImpago(cliente);
    const mensual=credito.tarifa;
    if(!cliente?.id||credito.meses<=0)return false;
    const notasBase=String(cliente.notas||"").trim();
    const notaFix=`Corrección crédito anual impago: pagó USD ${credito.pagado}; ${credito.pagado}/${mensual} = ${credito.meses} mes(es) completos. Acceso desde ${formatDate(credito.fechaInicio)} hasta ${formatDate(credito.fechaVencimiento)}.`;
    const payload={
      servicio:"mensual",
      monto:mensual,
      duracion_dias:credito.dias,
      deuda_restante:0,
      estado_manual:"activo",
      fecha_inicio:credito.fechaInicio,
      fecha_vencimiento:credito.fechaVencimiento,
      notas:notasBase.includes(notaFix)?notasBase:(notasBase?`${notasBase} · ${notaFix}`:notaFix)
    };
    const localPayload={...payload,vencimiento:credito.fechaVencimiento};
    const{error}=await supabase.from("clientes").update(payload).eq("id",cliente.id);
    if(error){
      if(!auto)toast.error("No se pudo corregir el crédito del impago anual");
      return false;
    }
    setClientes(prev=>prev.map(c=>String(c.id)===String(cliente.id)?{...c,...localPayload}:c));
    setClienteDetalle(prev=>prev&&String(prev.id)===String(cliente.id)?{...prev,...localPayload}:prev);
    await logH(user?.email||"Sistema","corrigió crédito anual impago","cliente",cliente.id,{
      nombre:cliente.nombre,
      email:cliente.email,
      pagado:credito.pagado,
      pagado_anual:credito.pagadoAnual,
      pagado_mensual_posterior:credito.pagadoMensualPosterior,
      mensual,
      meses_credito:credito.meses,
      dias_credito:credito.dias,
      pagos_credito:credito.pagos_credito,
      fecha_inicio:credito.fechaInicio,
      fecha_vencimiento:credito.fechaVencimiento,
      vencimiento_anterior:cliente.fecha_vencimiento||cliente.vencimiento||null,
      nuevo_servicio:"mensual"
    });
    await logNC(cliente.id,user?.email||"Sistema","estado",
      `Corrección crédito anual impago: pagó USD ${credito.pagado}; corresponde Plan trader por ${credito.meses} mes(es), desde ${formatDate(credito.fechaInicio)} hasta ${formatDate(credito.fechaVencimiento)}.`,
      {pagado:credito.pagado,pagado_anual:credito.pagadoAnual,pagado_mensual_posterior:credito.pagadoMensualPosterior,mensual,meses_credito:credito.meses,dias_credito:credito.dias,pagos_credito:credito.pagos_credito,fecha_inicio:credito.fechaInicio,fecha_vencimiento:credito.fechaVencimiento}
    );
    if(!auto)toast.success(`${cliente.nombre} corregido hasta ${formatDate(credito.fechaVencimiento)}`);
    return true;
  }

  function driveQueueKey(accion,email){
    return `${accion}:${normalizarEmailAcceso(email)}`;
  }
  async function limpiarPendienteDrive(accion,email){
    const validacion=validarEmailAcceso(email);
    if(!validacion.ok)return;
    const key=driveQueueKey(accion,validacion.email);
    try{
      const{data}=await supabase.from("notas_cliente").select("id").eq("tipo","drive_pending").eq("detalle->>key",key);
      const ids=(data||[]).map(x=>x.id).filter(Boolean);
      if(ids.length)await supabase.from("notas_cliente").delete().in("id",ids);
    }catch(err){console.warn("No se pudo limpiar cola Drive",err);}
  }
  async function encolarPendienteDrive(accion,email,ctx={},error=""){
    if(accion!=="compartir")return false; // solo se reintenta automáticamente dar acceso; revocar no se reintenta para evitar revocaciones tardías peligrosas.
    if(driveErrorEsPermanente(error))return false; // no repetir errores definitivos: mail sin cuenta Google/no invitable.
    const validacion=validarEmailAcceso(email);
    if(!validacion.ok)return false;
    const key=driveQueueKey(accion,validacion.email);
    try{
      const{data:existente}=await supabase.from("notas_cliente").select("id").eq("tipo","drive_pending").eq("detalle->>key",key).limit(1);
      if(existente?.length)return true;
      const nowIso=new Date().toISOString();
      await supabase.from("notas_cliente").insert([{
        cliente_id:null,
        usuario_email:user?.email||"Sistema",
        tipo:"drive_pending",
        contenido:`Acceso Drive pendiente: ${validacion.email}`,
        detalle:{key,accion,email:validacion.email,ctx,attempts:0,next_at:nowIso,last_error:error||"",created_by:user?.email||"Sistema"}
      }]);
      await logH(user?.email,"Drive pendiente","Drive",null,{...ctx,email:validacion.email,accion_drive:accion,error:error||null});
      return true;
    }catch(err){
      console.warn("No se pudo encolar Drive pendiente",err);
      return false;
    }
  }
  async function procesarPendientesDrive(silencioso=true){
    try{
      const ahora=new Date();
      const{data,error}=await supabase.from("notas_cliente").select("*").eq("tipo","drive_pending").order("created_at",{ascending:true}).limit(25);
      if(error)return;
      const pendientes=(data||[]).filter(p=>{
        const next=p.detalle?.next_at?new Date(p.detalle.next_at):new Date(0);
        return next<=ahora;
      });
      for(const item of pendientes){
        const d=item.detalle||{};
        const accion=d.accion||"compartir";
        const email=d.email||"";
        const key=d.key||driveQueueKey(accion,email);
        const lock=`drive-pending:${key}`;
        if(actionLocks.current.has(lock))continue;
        actionLocks.current.add(lock);
        try{
          const res=await llamarDrive(accion,email);
          if(res.ok){
            const{data:iguales}=await supabase.from("notas_cliente").select("id").eq("tipo","drive_pending").eq("detalle->>key",key);
            const ids=(iguales||[]).map(x=>x.id).filter(Boolean);
            if(ids.length)await supabase.from("notas_cliente").delete().in("id",ids);
            await logH(user?.email,"Drive pendiente OK","Drive",null,{...(d.ctx||{}),email:res.email||email,accion_drive:accion,pendiente_id:item.id});
            if(!silencioso)toast.success(`Acceso Drive enviado a ${res.email||email}`);
          }else{
            if(res.noRetry||driveErrorEsPermanente(res.error)){
              await supabase.from("notas_cliente").delete().eq("id",item.id);
              await logH(user?.email,"Drive rechazó email","Drive",null,{...(d.ctx||{}),email:res.email||email,accion_drive:accion,error:limpiarErrorDrive(res.error,res.email||email),motivo:"no_reintentar"});
              continue;
            }
            const attempts=Number(d.attempts||0)+1;
            const delayMin=Math.min(10,Math.max(1,attempts)); // reintentos progresivos hasta cada 10 min
            const nextAt=new Date(Date.now()+delayMin*60000).toISOString();
            await supabase.from("notas_cliente").update({
              detalle:{...d,attempts,next_at:nextAt,last_error:limpiarErrorDrive(res.error||"Drive no respondió",email),last_try:new Date().toISOString()}
            }).eq("id",item.id);
          }
        }finally{
          actionLocks.current.delete(lock);
        }
      }
    }catch(err){
      console.warn("Proceso de pendientes Drive falló",err);
    }
  }
  async function sincronizarAccesoDrive(accion,email,ctx={},opts={}){
    const servicio=ctx.servicio||(clientes||[]).find(c=>String(c.id)===String(ctx.cliente_id))?.servicio;
    if(servicio&& !isCurso(servicio))return true;
    const res=await llamarDrive(accion,email);
    const errorLimpio=res.error?limpiarErrorDrive(res.error,res.email||email):null;
    const accionHist=res.ok
      ? `Drive ${accion} OK`
      : (res.noRetry||driveErrorEsPermanente(errorLimpio) ? "Drive rechazó email" : `falló Drive ${accion}`);
    await logH(user?.email,accionHist,"Drive",null,{...ctx,email:res.email||normalizarEmailAcceso(email),accion_drive:accion,error:errorLimpio});
    if(!res.ok){
      const encolado=res.noRetry?false:await encolarPendienteDrive(accion,email,ctx,errorLimpio||"");
      toast.error(`${errorLimpio}${encolado?" · Quedó en cola automática":""}`);
      return false;
    }
    await limpiarPendienteDrive(accion,email);
    if(opts.showOk)toast.success(accion==="compartir"?"Acceso a cursos sincronizado":"Acceso Drive revocado");
    return true;
  }

  // ── Auth ──────────────────────────────────────────────────────────────────
  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null));
    const{data:listener}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null));
    return()=>listener.subscription.unsubscribe();
  },[]);
  async function login(){
    const{error}=await supabase.auth.signInWithPassword({email:emailLogin,password});
    if(error)toast.error(traducirError(error.message));
  }
  async function logout(){await supabase.auth.signOut();}

  // ── Fetch ──────────────────────────────────────────────────────────────────
  async function fetchClientes(){
    setLoading(true);
    const{data,error}=await supabase.from("clientes").select("*").order("id",{ascending:false});
    if(error){toast.error("No se pudieron cargar los clientes");setLoading(false);return;}
    setClientes(data||[]);setLoading(false);
  }
  async function fetchIngresos(){
    const{data,error}=await supabase.from("ingresos").select("*").order("fecha_pago",{ascending:false}).order("created_at",{ascending:false});
    if(error){toast.error("No se pudieron cargar los ingresos");return;}
    setIngresos(dedupeIngresosDuplicados(data||[]));
  }
  async function fetchTransferenciasRecibidas(){
    const{data,error}=await supabase.from("notas_cliente").select("*").eq("tipo","pago").order("created_at",{ascending:false});
    if(error){setTransferenciasRecibidas([]);return;}
    setTransferenciasRecibidas((data||[]).filter(n=>String(n.contenido||"").toLowerCase().includes("recibió transferencia")));
  }
  async function fetchVentasPendientesNotas(){
    const{data,error}=await supabase.from("notas_cliente").select("*").eq("tipo","venta_pendiente").order("created_at",{ascending:false});
    if(error){setVentasPendientesNotas([]);return;}
    setVentasPendientesNotas(data||[]);
  }
  async function fetchCajaMovimientos(){
    const{data,error}=await supabase.from("notas_cliente").select("*").eq("tipo","caja").order("created_at",{ascending:false});
    if(error){setCajaMovimientos([]);return;}
    setCajaMovimientos(dedupeCajaMovimientosDuplicados(data||[]));
  }
  async function refetch(){await Promise.all([fetchClientes(),fetchIngresos(),fetchTransferenciasRecibidas(),fetchVentasPendientesNotas(),fetchCajaMovimientos()]);}
  useEffect(()=>{if(!user)return;refetch();limpiarHistorial();},[user?.id]);
  useEffect(()=>{if(!user||!omahaStatus.enabled)return;const timer=setInterval(()=>{void refetch();},60000);return()=>clearInterval(timer);},[user?.id,omahaStatus.enabled]);
  useEffect(()=>{
    if(!clientes.length||!ingresos.length)return;
    clientes.forEach(c=>{
      if(!esConversionImpagoAnual(c))return;
      const credito=calcularCreditoMensualPorImpago(c);
      if(credito.meses<=0||!credito.fechaInicio||!credito.fechaVencimiento)return;
      if(!creditoImpagoEstaMal(c,credito))return;
      const key=`${c.id}:${credito.fechaInicio}:${credito.fechaVencimiento}:${credito.dias}`;
      if(impagoRepairLocks.current.has(key))return;
      impagoRepairLocks.current.add(key);
      repararCreditoImpagoConvertido(c,{auto:true});
    });
  },[clientes,ingresos]);
  useEffect(()=>{
    if(!user)return;
    procesarPendientesDrive(true);
    const id=setInterval(()=>procesarPendientesDrive(true),60000);
    return()=>clearInterval(id);
  },[user?.email]);

  // ── CRUD ──────────────────────────────────────────────────────────────────
  function validateForm(f){
    const servicio=normalizeServicio(f.servicio);
    const nombre=f.nombre.trim();const emailVal=normalizarEmailAcceso(f.email);
    if(!nombre){toast.error(servicio==="publicidad"?"Falta la empresa":"Falta el nombre y apellido");return null;}
    // Email solo requerido para planes — clases/publicidad no lo necesitan
    if(!["clases","publicidad","qubits"].includes(servicio)){
      const emailCheck=validarEmailAcceso(emailVal);
      if(!emailCheck.ok){toast.error(emailCheck.error);return null;}
    }
    if(!["clases","publicidad","qubits"].includes(servicio)&&Number(f.duracion_dias||0)<=0){toast.error("Falta la duración en días");return null;}
    if(!metodoPagoValido(f.metodo_pago)){toast.error("Falta el método de pago");return null;}
    return{nombre,email:emailVal};
  }
  function buildPayload(f,nombre,emailVal){
    const servicio=normalizeServicio(f.servicio);
    const dur=["clases","publicidad"].includes(servicio)?0:Number(f.duracion_dias||svcDuration(servicio));
    const vendedor=f.vendedor||"";
    const {metodo_pago, ...fCliente}=f;
    return{...fCliente,servicio,nombre,email:emailVal,estado_manual:"activo",monto:Number(f.monto||0),duracion_dias:dur,deuda_restante:servicio==="anual"?Number(f.deuda_restante||0):0,
      vendedor,transferido:!ventaPendienteTransferencia(vendedor),
      fecha_vencimiento:["clases","publicidad"].includes(servicio)||dur<=0?null:toISODate(addDays(f.fecha_inicio,dur))};
  }
  function limpiarTextoRecepcion(txt){
    return String(txt||"")
      .replace(/pendiente_transferencia\s*:\s*true/gi,"Pendiente de recepción")
      .replace(/pendiente_transferencia\s*:\s*false/gi,"Cobrado")
      .replace(/recibe\s*:\s*/gi,"Cobró ")
      .replace(/recibio\s*:\s*/gi,"Cobró ")
      .replace(/recibió\s*:\s*/gi,"Cobró ")
      .replace(/_/g," ")
      .replace(/\s*·\s*/g," · ")
      .trim();
  }

  function minutesBetweenDates(a,b){
    const da=a?new Date(a):null, db=b?new Date(b):null;
    if(!da||!db||Number.isNaN(da.getTime())||Number.isNaN(db.getTime()))return 999999;
    return Math.abs(da.getTime()-db.getTime())/60000;
  }
  function ingresoDupKey(i){
    return [
      String(i?.cliente_id||i?.cliente_nombre||"").trim().toLowerCase(),
      dateOnly(i?.fecha_pago)||"",
      normalizeServicio(i?.servicio),
      String(safeNum(i?.monto)),
      limpiarTextoRecepcion(i?.notas||"").toLowerCase()
    ].join("|");
  }
  function dedupeIngresosDuplicados(arr=[]){
    const kept=[];
    (arr||[]).forEach(i=>{
      if(isOmaha(i.servicio)||normalizeServicio(i.servicio)==="qubits"){if(!kept.some(k=>String(k.id)===String(i.id)))kept.push(i);return;}
      const key=ingresoDupKey(i);
      const creado=i?.created_at||i?.updated_at||i?.fecha_pago;
      const dup=kept.find(k=>ingresoDupKey(k)===key&&minutesBetweenDates(creado,k?.created_at||k?.updated_at||k?.fecha_pago)<=10);
      if(!dup)kept.push(i);
    });
    return kept;
  }
  function cajaDupKey(m){
    const d=m?.detalle||{};
    return [
      dateOnly(d.fecha)||"",
      String(d.recibe||"").trim().toLowerCase(),
      String(safeNum(d.monto)),
      String(d.cliente_id||d.nombre||"").trim().toLowerCase(),
      String(d.origen||"").trim().toLowerCase()
    ].join("|");
  }
  function dedupeCajaMovimientosDuplicados(arr=[]){
    const kept=[];
    (arr||[]).forEach(m=>{
      const d=m?.detalle||{};
      if(m?.tipo!=="caja"||d?.concepto!=="movimiento"){kept.push(m);return;}
      const key=cajaDupKey(m);
      const creado=m?.created_at||d?.fecha;
      const dup=kept.find(k=>{
        const kd=k?.detalle||{};
        if(d.ingreso_id&&kd.ingreso_id&&!d.cliente_id&&!kd.cliente_id&&String(d.ingreso_id)!==String(kd.ingreso_id))return false;
        return k?.tipo==="caja"&&kd?.concepto==="movimiento"&&cajaDupKey(k)===key&&minutesBetweenDates(creado,k?.created_at||kd?.fecha)<=10;
      });
      if(!dup)kept.push(m);
    });
    return kept;
  }
  async function buscarIngresoDuplicadoServidor({clienteId,servicio,monto,fecha,notas}){
    const f=dateOnly(fecha)||toISODate(getToday());
    const m=Number(monto||0);
    const local=(ingresos||[]).find(i=>
      String(i.cliente_id||"")===String(clienteId||"")&&
      dateOnly(i.fecha_pago)===f&&
      normalizeServicio(i.servicio)===normalizeServicio(servicio)&&
      safeNum(i.monto)===safeNum(m)&&
      limpiarTextoRecepcion(i.notas||"").toLowerCase()===limpiarTextoRecepcion(notas||"").toLowerCase()
    );
    if(local)return local;
    const{data,error}=await supabase.from("ingresos")
      .select("*")
      .eq("cliente_id",clienteId)
      .eq("fecha_pago",f)
      .eq("servicio",normalizeServicio(servicio))
      .eq("monto",m)
      .order("created_at",{ascending:false})
      .limit(5);
    if(error)return null;
    return (data||[]).find(i=>limpiarTextoRecepcion(i.notas||"").toLowerCase()===limpiarTextoRecepcion(notas||"").toLowerCase())||null;
  }
  function notaConRecepcion(notas, recibe, pendiente){
    const base=limpiarTextoRecepcion(notas).trim();
    const r=String(recibe||"Cristian").trim()||"Cristian";
    const meta=pendiente?`Cobró ${r} · Pendiente de recepción`:`Cobró ${r} · Cobrado`;
    // La recepción propia de ESTE ingreso va primero.
    // Si el cliente tenía una nota vieja tipo "Cobró Luigi · Pendiente", no debe pisar
    // la caja de una renovación nueva cobrada por Cristian/Bahiano.
    return base ? `${meta} · ${base}` : meta;
  }
  function normalizarReceptorCaja(v){
    const r=String(v||"").trim();
    if(!r)return "";
    const low=r.toLowerCase();
    if(low==="cristian"||low==="christian")return "Cristian";
    if(low==="bahiano"||low==="baiano"||low==="bahiana"||low==="baiana")return "Bahiano";
    if(low==="luigi")return "Luigi";
    if(low==="jeremy")return "Jeremy";
    return r;
  }
  function recepcionActualDesdeIngreso(i){
    // IMPORTANTE: la Caja se decide por ESTE ingreso, nunca por el estado actual del cliente.
    // Un cliente puede tener una venta vieja pendiente con Luigi y renovaciones nuevas cobradas
    // por Cristian/Bahiano el mismo día. Cada ingreso debe leerse separado por su propio id/nota.
    const notas=limpiarTextoRecepcion(i?.notas||"");
    const directo=normalizarReceptorCaja(i?.recibe||i?.recibio_venta||i?.recibe_venta||i?.vendedor||i?.recibe_final||i?.recibio||"");
    if(directo){
      return {recibe:directo,pendiente:ventaPendienteTransferencia(directo)&&!/Transferencia recibida por/i.test(notas)};
    }

    const cobro=notas.match(/Cobró\s+(Cristian|Bahiano|Baiano|Luigi|Jeremy)\s*·\s*(Cobrado|Pendiente de recepción|Pendiente de transferencia)/i);
    if(cobro){
      const recibe=normalizarReceptorCaja(cobro[1]);
      const estado=String(cobro[2]||"").toLowerCase();
      const pendiente=estado.includes("pendiente")&&!/Transferencia recibida por/i.test(notas);
      return {recibe,pendiente};
    }

    const legacy=notas.match(/(?:recibe|recibió|recibio|quien recibio|quién recibió)\s*:?\s*(Cristian|Bahiano|Baiano|Luigi|Jeremy)/i);
    if(legacy){
      const recibe=normalizarReceptorCaja(legacy[1]);
      const pendiente=(/pendiente_transferencia\s*:?\s*true/i.test(notas)||/Pendiente de recepción|Pendiente de transferencia/i.test(notas))&&!/Transferencia recibida por/i.test(notas);
      return {recibe,pendiente};
    }

    return {recibe:"",pendiente:false};
  }
  function formatearNotasIngreso(notas){
    const txt=limpiarTextoRecepcion(notas);
    if(!txt)return "-";
    return txt;
  }
  function buildIng(cid,nombre,emailVal,servicio,monto,fecha,notas,recepcion={},metodoPago=""){
    const notasBase=recepcion&&recepcion.recibe
      ? notaConRecepcion(notas, recepcion.recibe, !!recepcion.pendiente)
      : limpiarTextoRecepcion(notas||"");
    const notasFinal=notasConMetodoPago(notasBase,metodoPago);
    return{cliente_id:cid,cliente_nombre:nombre,email:emailVal,servicio:normalizeServicio(servicio),monto:Number(monto||0),fecha_pago:fecha,notas:notasFinal};
  }
  const CAJA_AUTO_DESDE = "2026-07-11";
  const cajaFechaHabilitada = fecha => (dateOnly(fecha)||toISODate(getToday())) >= CAJA_AUTO_DESDE;
  const fechaIngresoDesdeFormulario = f => dateOnly(f?.fecha_inicio)||toISODate(getToday());
  const cajaRecibeDirecto = v => {
    const r=String(v||"").trim().toLowerCase();
    // Valor vacío = Cristian. También aceptamos variantes con h/acentos por si vienen de datos viejos.
    if(!r||r==="cristian"||r==="christian")return "Cristian";
    if(r==="bahiano"||r==="baiano"||r==="bahiana"||r==="baiana")return "Bahiano";
    // Luigi/otros no entran a Caja hasta que se marque recibido.
    return null;
  };
  const ventaPendienteTransferencia = v => {
    const r=String(v||"").trim();
    return !!r && !cajaRecibeDirecto(r);
  };
  const receptorExplicitoIngreso = i => recepcionActualDesdeIngreso(i).recibe;
  function parseFechaRecepcionTexto(txt){
    const t=String(txt||"");
    const m=t.match(/(?:Transferencia recibida por|recib[ií]o transferencia).*?(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
    if(!m)return null;
    return `${m[3]}-${String(m[2]).padStart(2,"0")}-${String(m[1]).padStart(2,"0")}`;
  }
  function infoCajaDesdeIngreso(i, transferenciasPorIngreso=new Map()){
    const notas=String(i?.notas||"");
    const ingresoId=String(i?.id||"");
    const tr=ingresoId?transferenciasPorIngreso.get(ingresoId):null;
    if(tr){
      const recibe=cajaRecibeDirecto(tr.recibe);
      const fecha=dateOnly(tr.fecha)||dateOnly(i?.fecha_pago)||dateOnly(i?.created_at)||toISODate(getToday());
      if(recibe)return {recibe,fecha,origen:"transferencia recibida",nombre:tr.nombre||i?.cliente_nombre||""};
    }
    const mTransfer=notas.match(/Transferencia recibida por\s+(Cristian|Bahiano|Baiano)/i);
    if(mTransfer){
      const recibe=cajaRecibeDirecto(mTransfer[1]);
      const fecha=parseFechaRecepcionTexto(notas)||dateOnly(i?.fecha_pago)||dateOnly(i?.created_at)||toISODate(getToday());
      if(recibe)return {recibe,fecha,origen:"transferencia recibida",nombre:i?.cliente_nombre||""};
    }
    const recActual=recepcionActualDesdeIngreso(i);
    const recibe=cajaRecibeDirecto(recActual.recibe);
    if(recibe&&!recActual.pendiente){
      return {recibe,fecha:dateOnly(i?.fecha_pago)||dateOnly(i?.created_at)||toISODate(getToday()),origen:"ingreso automático",nombre:i?.cliente_nombre||""};
    }
    return null;
  }

  async function registrarCajaDesdeVenta({fecha,monto,recibe,nombre,clienteId,origen,ingresoId}){
    const montoNum=Number(monto||0);
    const f=dateOnly(fecha)||toISODate(getToday());
    if(!cajaFechaHabilitada(f))return null;
    const quien=cajaRecibeDirecto(recibe);
    if(!quien||montoNum<=0)return null;
    const yaExiste=ingresoId&&(cajaMovimientos||[]).some(m=>{
      const d=m?.detalle||{};
      if(m?.tipo!=="caja"||d?.concepto!=="movimiento")return false;
      return String(d.ingreso_id||"")===String(ingresoId);
    });
    if(yaExiste)return null;
    const dupLocal=(cajaMovimientos||[]).some(m=>{
      const d=m?.detalle||{};
      if(m?.tipo!=="caja"||d?.concepto!=="movimiento")return false;
      if(ingresoId&&d.ingreso_id&&origen==="venta Qubits")return String(ingresoId)===String(d.ingreso_id);
      return cajaDupKey({detalle:{fecha:f,recibe:quien,monto:montoNum,cliente_id:clienteId||null,nombre:nombre||"",origen:origen||"venta"}})===cajaDupKey(m)&&minutesBetweenDates(new Date().toISOString(),m?.created_at||d?.fecha)<=10;
    });
    if(dupLocal)return null;
    if(ingresoId){
      const{data:cx}=await supabase.from("notas_cliente").select("*").eq("tipo","caja").eq("detalle->>concepto","movimiento").eq("detalle->>ingreso_id",String(ingresoId)).limit(1);
      if(cx?.length)return cx[0];
    }
    const eliminadosFecha=(cajaMovimientos||[]).filter(m=>
      m?.tipo==="caja"&&
      dateOnly(m?.detalle?.fecha)===f&&
      m?.detalle?.concepto==="dia_eliminado"
    );
    if(eliminadosFecha.length){
      const ids=eliminadosFecha.map(m=>m.id).filter(Boolean);
      const reales=ids.filter(id=>!String(id).startsWith("tmp-"));
      if(reales.length)await supabase.from("notas_cliente").delete().in("id",reales);
    }
    const payload={
      cliente_id:null,
      usuario_email:user?.email||"—",
      tipo:"caja",
      contenido:`Caja diaria: ${quien} recibió USD ${montoNum}${nombre?` · Venta: ${nombre}`:""}`,
      detalle:{concepto:"movimiento",origen:origen||"venta",fecha:f,recibe:quien,monto:montoNum,nombre:nombre||"",cliente_id:clienteId||null,ingreso_id:ingresoId||null}
    };
    const{data,error}=await supabase.from("notas_cliente").insert([payload]).select().single();
    if(error){toast.error("La venta se registró, pero no se pudo sumar a Caja");return null;}
    setCajaMovimientos(prev=>[data||{...payload,id:`tmp-caja-${Date.now()}`,created_at:new Date().toISOString()},...prev.filter(m=>!eliminadosFecha.some(x=>x.id===m.id))]);
    void logH(user?.email,"registró caja automática por venta","Caja diaria",data?.id||null,{nombre:"Caja diaria",fecha:f,recibe:quien,monto:montoNum,venta:nombre||"",origen:origen||"venta"});
    return data;
  }

  async function registrarVentaPendiente({clienteId,ingresoId,nombre,servicio,monto,fecha,vendedor,origen}){
    const vend=String(vendedor||"").trim();
    if(!ventaPendienteTransferencia(vend))return null;
    const payloadDetalle={concepto:"venta_pendiente",ingreso_id:ingresoId||null,cliente_id:clienteId||null,nombre:nombre||"",servicio:normalizeServicio(servicio),monto:safeNum(monto),fecha_pago:dateOnly(fecha)||toISODate(getToday()),vendedor:vend,origen:origen||"venta",pendiente_transferencia:true};
    const nota=await logNC(clienteId,user?.email,"venta_pendiente",`Venta pendiente de recepción. Servicio: ${svcLabel(servicio)} · Monto: USD ${safeNum(monto)} · Recibe: ${vend} · Pendiente de transferencia`,payloadDetalle);
    if(nota)setVentasPendientesNotas(prev=>[nota,...prev.filter(n=>String(n.id)!==String(nota.id))]);
    return nota;
  }

  function buscarClienteExistenteParaAlta(nombre,email,servicio){
    const objetivo={nombre,email};
    const matches=(clientes||[]).filter(c=>personaCoincide(c,objetivo));
    const servicioNorm=normalizeServicio(servicio);
    // Reusar solo el registro del mismo servicio. Si la misma persona compra otro servicio,
    // se conserva como servicio activo separado, pero cae en el mismo perfil por ID lógico.
    return matches.find(c=>normalizeServicio(c.servicio)===servicioNorm) || null;
  }

  async function guardarVentaOmaha(f,clientId=null,fecha=null){
    if(!omahaStatus.enabled){toast.error("Integración Omaha aún no habilitada");return false;}
    const v=validateForm(f);if(!v)return false;
    const plan=normalizeServicio(f.servicio);const amount=Number(f.monto);
    if(!isOmaha(plan)||f.monto==null||String(f.monto).trim()===""||!Number.isFinite(amount)||amount<0||Math.abs(amount*100-Math.round(amount*100))>1e-7){toast.error("Importe de Omaha inválido");return false;}
    const paid=fecha||fechaIngresoDesdeFormulario(f);const seller=f.vendedor||"";const key=`omaha:${v.email}:${plan}:${paid}`;
    if(actionLocks.current.has(key))return false;actionLocks.current.add(key);
    try{const ingreso=buildIng(clientId,v.nombre,v.email,plan,amount,paid,f.notas,{recibe:seller||"Cristian",pendiente:amount>0&&ventaPendienteTransferencia(seller)},f.metodo_pago);
      const {data,error}=await supabase.rpc("omaha_sale",{p_request:crypto.randomUUID(),p_client_id:clientId,p_name:v.nombre,p_email:v.email,p_plan:plan,p_paid:paid,p_amount:amount,p_notes:f.notas||"",p_income_notes:ingreso.notas,p_seller:seller});
      if(error||!data?.cliente){toast.error(error?.message||"No se pudo registrar la venta Omaha");return false;}
      toast.success(data.duplicate?"Venta Omaha ya registrada: sin duplicar":"Venta Omaha registrada. Acceso pendiente de confirmación.");await refetch();const status=await supabase.rpc("omaha_status");if(status.data)setOmahaStatus(status.data);return true;
    }catch(e){toast.error("No se pudo confirmar la venta Omaha");return false;}finally{actionLocks.current.delete(key);}
  }
  async function guardarVentaQubits(){
    const v=validateForm(form);if(!v)return;
    const lock="venta-qubits";if(actionLocks.current.has(lock))return;
    actionLocks.current.add(lock);setGuardando(true);
    try{
      const fecha=fechaIngresoDesdeFormulario(form),monto=svcAmount("qubits"),recibe=form.vendedor||"Cristian";
      const pendiente=ventaPendienteTransferencia(recibe);
      const payload=buildIng(null,v.nombre,"","qubits",monto,fecha,form.notas,{recibe,pendiente},form.metodo_pago);
      const {data:ing,error}=await supabase.from("ingresos").insert([payload]).select().single();
      if(error||!ing){toast.error("No se pudo registrar la venta Qubits");return;}
      setIngresos(prev=>[ing,...prev.filter(i=>String(i.id)!==String(ing.id))]);
      setShowForm(false);setForm(FORM_DEF);
      try{
        if(pendiente){
          const nota=await registrarVentaPendiente({clienteId:null,ingresoId:ing.id,nombre:v.nombre,servicio:"qubits",monto,fecha,vendedor:recibe,origen:"venta Qubits"});
          if(!nota)toast.error("Venta registrada, pero no se pudo guardar el pendiente de recepción");
        }else await registrarCajaDesdeVenta({fecha,monto,recibe,nombre:v.nombre,clienteId:null,origen:"venta Qubits",ingresoId:ing.id});
        await logH(user?.email,"registró venta Qubits","ingreso",ing.id,{nombre:v.nombre,servicio:"qubits",monto,recibe,pendiente_transferencia:pendiente,ingreso_id:ing.id});
      }catch(err){console.warn("Venta Qubits registrada, error en Caja",err);toast.error("Venta registrada, revisá la recepción en Caja");}
      toast.success("Venta Qubits registrada: USD 1.000");
      await refetch();
    }catch(err){console.error(err);toast.error("No se pudo confirmar la venta Qubits");}
    finally{actionLocks.current.delete(lock);setGuardando(false);}
  }
  async function guardarCliente(){
    if(normalizeServicio(form.servicio)==="qubits"){await guardarVentaQubits();return;}
    if(isOmaha(form.servicio)){setGuardando(true);try{if(await guardarVentaOmaha(form)){setShowForm(false);setForm(FORM_DEF);}}finally{setGuardando(false);}return;}
    const v=validateForm(form);if(!v)return;
    setGuardando(true);
    try{
      const servicioAlta=normalizeServicio(form.servicio);
      const existente=buscarClienteExistenteParaAlta(v.nombre,v.email,servicioAlta);
      const payload=buildPayload(form,v.nombre,v.email);
      const fechaIngresoAlta=fechaIngresoDesdeFormulario(form);
      const esReactivacion=!!existente;
      let ins=null,error=null;

      if(esReactivacion){
        const payloadReactivado={...payload,estado_manual:"activo"};
        const r=await supabase.from("clientes").update(payloadReactivado).eq("id",existente.id).select().single();
        ins=r.data?{...r.data}:({...existente,...payloadReactivado,id:existente.id});
        error=r.error;
      }else{
        const r=await supabase.from("clientes").insert([payload]).select().single();
        ins=r.data;
        error=r.error;
      }
      if(error||!ins){toast.error("No se pudo guardar el cliente");return;}

      const recibeAlta=payload.vendedor||ins.vendedor||form.vendedor||"Cristian";
      const pendienteAlta=ventaPendienteTransferencia(recibeAlta);
      const{data:ingAlta,error:eIngAlta}=await supabase.from("ingresos").insert([buildIng(ins.id,ins.nombre,ins.email,ins.servicio,ins.monto,fechaIngresoAlta,ins.notas,{recibe:recibeAlta,pendiente:pendienteAlta},form.metodo_pago)]).select().single();
      if(eIngAlta){toast.error("Cliente guardado, pero no se pudo registrar el ingreso");}

      // Actualización local inmediata: si la persona ya existía, se reutiliza el mismo ID real.
      setClientes(prev=>esReactivacion
        ? prev.map(c=>String(c.id)===String(ins.id)?{...c,...ins,vendedor:payload.vendedor||"",transferido:!pendienteAlta,estado_manual:"activo"}:c)
        : [{...ins,vendedor:payload.vendedor||"",transferido:!pendienteAlta},...prev.filter(c=>String(c.id)!==String(ins.id))]
      );
      if(ingAlta)setIngresos(prev=>[{...ingAlta,cliente_id:ins.id,cliente_nombre:ins.nombre,email:ins.email,servicio:ins.servicio,monto:ins.monto,fecha_pago:fechaIngresoAlta},...prev.filter(i=>String(i.id)!==String(ingAlta.id))]);

      // La Caja directa de Cristian/Bahiano se crea antes del cierre del formulario.
      // Luigi/Jeremy quedan pendientes y entran recién cuando se marcan recibidos.
      if(!eIngAlta){
        try{
          await registrarCajaDesdeVenta({fecha:fechaIngresoAlta,monto:ins.monto,recibe:recibeAlta,nombre:ins.nombre,clienteId:ins.id,origen:esReactivacion?"reactivación":"alta",ingresoId:ingAlta?.id});
        }catch(err){console.warn("Caja automática de alta/reactivación falló",err);}
      }

      void (async()=>{
        try{
          await logH(user?.email,esReactivacion?"reactivó cliente existente":normalizeServicio(ins.servicio)==="publicidad"?"registró publicidad":"guardó nuevo cliente","cliente",ins.id,{nombre:ins.nombre,email:ins.email,servicio:ins.servicio,monto:ins.monto,recibe:recibeAlta,pendiente_transferencia:pendienteAlta,ingreso_id:ingAlta?.id||null,id_cliente:clientePublicId(ins,clientes)});
          await logNC(ins.id,user?.email,esReactivacion?"reactivación":"alta",`${esReactivacion?"Cliente reactivado sobre el mismo ID":"Cliente dado de alta"}. ID: ${clientePublicId(ins,clientes)} · Servicio: ${svcLabel(ins.servicio)} · Monto: USD ${ins.monto} · Recibe: ${recibeAlta}${pendienteAlta?" · Pendiente de transferencia a Cristian":""}`,{servicio:ins.servicio,monto:ins.monto,recibe:recibeAlta,pendiente_transferencia:pendienteAlta,ingreso_id:ingAlta?.id||null,id_cliente:clientePublicId(ins,clientes)});
          if(pendienteAlta)await registrarVentaPendiente({clienteId:ins.id,ingresoId:ingAlta?.id,nombre:ins.nombre,servicio:ins.servicio,monto:ins.monto,fecha:fechaIngresoAlta,vendedor:recibeAlta,origen:esReactivacion?"reactivación":"alta"});
          if(isCurso(ins.servicio))await sincronizarAccesoDrive("compartir", ins.email,{origen:esReactivacion?"reactivación":"alta",cliente_id:ins.id,nombre:ins.nombre,servicio:ins.servicio,ingreso_id:ingAlta?.id||null,id_cliente:clientePublicId(ins,clientes)});
          refetch();
        }catch(err){console.warn("Alta/reactivación secundaria falló",err);refetch();}
      })();

      setShowForm(false);setForm(FORM_DEF);
      toast.success(esReactivacion?`${ins.nombre} reactivado sobre el mismo ID`:`${normalizeServicio(form.servicio)==="publicidad"?"Publicidad":"Cliente"} agregado correctamente`);
      refetch();
    }catch(err){
      console.error(err);
      toast.error("No se pudo guardar el cliente");
    }finally{
      setGuardando(false);
    }
  }

  async function guardarRenovacion(){
    const original=clientes.find(c=>String(c.id)===String(renovarForm.id));
    if(isOmaha(original?.servicio)||isOmaha(renovarForm.servicio)){if(!isOmaha(original?.servicio)||!isOmaha(renovarForm.servicio)){toast.error("Los cursos y Omaha se registran por separado");return;}setRenovando(true);try{if(await guardarVentaOmaha(renovarForm,renovarForm.id,toISODate(getToday())))setShowRenovar(false);}finally{setRenovando(false);}return;}
    const v=validateForm(renovarForm);if(!v)return;
    setRenovando(true);
    try{
      const payload=buildPayload(renovarForm,v.nombre,v.email);
      const{error:eC}=await supabase.from("clientes").update(payload).eq("id",renovarForm.id);
      if(eC){toast.error("No se pudo renovar el cliente");return;}
      const fechaRenovacion=normalizeServicio(renovarForm.servicio)==="publicidad"?dateOnly(renovarForm.fecha_inicio)||toISODate(getToday()):toISODate(getToday());
      const recibeRenovacion=payload.vendedor||renovarForm.vendedor||"Cristian";
      const pendienteRenovacion=ventaPendienteTransferencia(recibeRenovacion);
      const{data:ingRen,error:eIngRen}=await supabase.from("ingresos").insert([buildIng(renovarForm.id,v.nombre,v.email,renovarForm.servicio,renovarForm.monto,fechaRenovacion,renovarForm.notas,{recibe:recibeRenovacion,pendiente:pendienteRenovacion},renovarForm.metodo_pago)]).select().single();
      if(eIngRen){toast.error("Renovación guardada, pero no se pudo registrar el ingreso");}

      setClientes(prev=>prev.map(c=>String(c.id)===String(renovarForm.id)?{...c,...payload,vendedor:payload.vendedor||"",transferido:!pendienteRenovacion}:c));
      if(ingRen)setIngresos(prev=>[{...ingRen,cliente_id:renovarForm.id,cliente_nombre:v.nombre,email:v.email,servicio:renovarForm.servicio,monto:renovarForm.monto,fecha_pago:fechaRenovacion},...prev.filter(i=>String(i.id)!==String(ingRen.id))]);

      if(!eIngRen){
        try{
          await registrarCajaDesdeVenta({fecha:fechaRenovacion,monto:renovarForm.monto,recibe:recibeRenovacion,nombre:v.nombre,clienteId:renovarForm.id,origen:"renovación",ingresoId:ingRen?.id});
        }catch(err){console.warn("Caja automática de renovación falló",err);}
      }

      void (async()=>{
        try{
          await logH(user?.email,"renovación de cliente","cliente",renovarForm.id,{nombre:v.nombre,servicio:renovarForm.servicio,monto:renovarForm.monto,recibe:recibeRenovacion,pendiente_transferencia:pendienteRenovacion,ingreso_id:ingRen?.id||null});
          await logNC(renovarForm.id,user?.email,"renovación",`Renovación de plan. Servicio: ${svcLabel(renovarForm.servicio)} · Monto: USD ${renovarForm.monto} · Recibe: ${recibeRenovacion}${pendienteRenovacion?" · Pendiente de transferencia a Cristian":""}`,{servicio:renovarForm.servicio,monto:renovarForm.monto,recibe:recibeRenovacion,pendiente_transferencia:pendienteRenovacion,ingreso_id:ingRen?.id||null});
          if(pendienteRenovacion)await registrarVentaPendiente({clienteId:renovarForm.id,ingresoId:ingRen?.id,nombre:v.nombre,servicio:renovarForm.servicio,monto:renovarForm.monto,fecha:fechaRenovacion,vendedor:recibeRenovacion,origen:"renovación"});
          if(isCurso(renovarForm.servicio))await sincronizarAccesoDrive("compartir", v.email,{origen:"renovación",cliente_id:renovarForm.id,nombre:v.nombre,servicio:renovarForm.servicio,ingreso_id:ingRen?.id||null});
          refetch();
        }catch(err){console.warn("Renovación secundaria falló",err);refetch();}
      })();

      setShowRenovar(false);
      toast.success(`${v.nombre} renovado correctamente`);
      refetch();
    }catch(err){
      console.error(err);
      toast.error("No se pudo renovar el cliente");
    }finally{
      setRenovando(false);
    }
  }
  async function renovarRapido(cliente, vendedor="", montoCustom, fechaCustom=null, metodoPago=""){
    if(isOmaha(cliente.servicio)){await guardarVentaOmaha({...cliente,vendedor,monto:montoCustom??svcAmount(cliente.servicio),metodo_pago:metodoPago,fecha_inicio:dateOnly(fechaCustom)||toISODate(getToday()),duracion_dias:svcDuration(cliente.servicio)},cliente.id,dateOnly(fechaCustom)||toISODate(getToday()));return;}
    const today=getToday();
    const fechaRenovacion=dateOnly(fechaCustom)||toISODate(today);
    const servicio=normalizeServicio(cliente.servicio);
    const dur=["clases","publicidad"].includes(servicio)?0:svcDuration(servicio);
    const vencimientoActual=cliente.vencimiento||cliente.fecha_vencimiento||resolveDueDate(cliente)||null;
    const baseDate=isOmaha(servicio)&&vencimientoActual<toISODate(today)?toISODate(today):vencimientoActual||toISODate(today);
    const nv=["clases","publicidad"].includes(servicio)||dur<=0?null:toISODate(addDays(baseDate,dur));
    const fb=["clases","publicidad"].includes(servicio)?fechaRenovacion:toISODate(today);
    const monto=montoCustom&&Number(montoCustom)>0?Number(montoCustom):((isCurso(servicio)||isOmaha(servicio))?svcAmount(servicio):Number(cliente.monto||0));
    const email=(cliente.email||"").trim().toLowerCase();
    const recibeRapida=vendedor||"Cristian";
    const pendienteRapida=ventaPendienteTransferencia(vendedor);
    const lockKey=`renovar:${cliente.id}:${servicio}:${fb}:${monto}:${recibeRapida}`;
    if(actionLocks.current.has(lockKey)){
      toast.error("Esa renovación ya se está procesando");
      return;
    }
    actionLocks.current.add(lockKey);
    try{
      const transferido=!ventaPendienteTransferencia(vendedor);
      const payload={nombre:cliente.nombre||"",email,servicio,fecha_inicio:fb,monto,duracion_dias:dur,estado_manual:"activo",deuda_restante:servicio==="anual"?Number(cliente.deuda_restante||0):0,notas:cliente.notas||"",fecha_vencimiento:nv,vendedor:vendedor||"",transferido};
      const ingreso=buildIng(cliente.id,cliente.nombre||"",email,servicio,monto,fb,cliente.notas,{recibe:recibeRapida,pendiente:pendienteRapida},metodoPago);
      const duplicado=await buscarIngresoDuplicadoServidor({clienteId:cliente.id,servicio,monto,fecha:fb,notas:ingreso.notas});
      if(duplicado){
        const{error:eC}=await supabase.from("clientes").update(payload).eq("id",cliente.id);
        if(eC){toast.error("La renovación ya estaba registrada, pero no se pudo actualizar el cliente");return;}
        setClientes(prev=>prev.map(c=>c.id===cliente.id?{...c,...payload,id:cliente.id}:c));
        setIngresos(prev=>dedupeIngresosDuplicados([duplicado,...prev]));
        await registrarCajaDesdeVenta({fecha:fb,monto,recibe:recibeRapida,nombre:cliente.nombre,clienteId:cliente.id,origen:"renovación rápida",ingresoId:duplicado.id});
        toast.success("La renovación ya existía. La contabilicé una sola vez y evité duplicar el ingreso.");
        refetch();
        return;
      }

      const{error:eC}=await supabase.from("clientes").update(payload).eq("id",cliente.id);
      if(eC){toast.error("No se pudo renovar el cliente");return;}
      setClientes(prev=>prev.map(c=>c.id===cliente.id?{...c,...payload,id:cliente.id}:c));
      const{data:ingRapida,error:eI}=await supabase.from("ingresos").insert([ingreso]).select().single();
      if(eI){toast.error("Cliente renovado, pero no se pudo registrar el ingreso");refetch();return;}
      setIngresos(prev=>dedupeIngresosDuplicados([{...(ingRapida||ingreso),id:ingRapida?.id||`tmp-${Date.now()}`},...prev]));
      await registrarCajaDesdeVenta({fecha:fb,monto,recibe:recibeRapida,nombre:cliente.nombre,clienteId:cliente.id,origen:"renovación rápida",ingresoId:ingRapida?.id});
      await logH(user?.email,"renovó rápido cliente","cliente",cliente.id,{nombre:cliente.nombre,servicio,monto,recibe:recibeRapida,pendiente_transferencia:pendienteRapida,ingreso_id:ingRapida?.id||null});
      await logNC(cliente.id,user?.email,"renovación",`Renovación rápida. Servicio: ${svcLabel(servicio)} · Monto: USD ${monto} · Recibe: ${recibeRapida}${pendienteRapida?" · Pendiente de transferencia a Cristian":""}`,{servicio,monto,recibe:recibeRapida,pendiente_transferencia:pendienteRapida,ingreso_id:ingRapida?.id||null});
      if(pendienteRapida)await registrarVentaPendiente({clienteId:cliente.id,ingresoId:ingRapida?.id,nombre:cliente.nombre,servicio,monto,fecha:fb,vendedor:recibeRapida,origen:"renovación rápida"});
      toast.success(servicio==="clases"?`✓ ${cliente.nombre} renovado — clases registradas`:`✓ ${cliente.nombre} renovado — vence ${formatDate(nv)}`);
      refetch();
      if(isCurso(servicio))await sincronizarAccesoDrive("compartir",email,{origen:"renovación rápida",cliente_id:cliente.id,nombre:cliente.nombre,servicio,ingreso_id:ingRapida?.id||null});
    }finally{
      actionLocks.current.delete(lockKey);
    }
  }

  async function eliminarClienteConfirmado(cliente){
    if(isOmaha(cliente.servicio)){const{error}=await supabase.rpc("omaha_baja",{p_client_id:cliente.id});if(error){toast.error(error.message);return;}setClienteDetalle(null);toast.success("Baja Omaha registrada. Revocación pendiente de confirmación.");await refetch();return;}
    // Baja operativa sin borrar el registro real: conserva el mismo ID y mantiene ligados
    // ingresos, clases, notas e historial para cuando la persona vuelva.
    const fechaHoy=toISODate(getToday());
    const notaBaja=`Baja operativa el ${formatDate(fechaHoy)}. Se conserva ID ${clientePublicId(cliente,clientes)} e historial para reactivación futura.`;
    const notasBase=String(cliente.notas||"").trim();
    const payload={estado_manual:"baja_operativa",notas:notasBase?`${notasBase} · ${notaBaja}`:notaBaja,vendedor:"",transferido:true};
    const{error}=await supabase.from("clientes").update(payload).eq("id",cliente.id);
    if(error){toast.error("No se pudo dar de baja");refetch();return;}
    setClientes(prev=>prev.map(c=>String(c.id)===String(cliente.id)?{...c,...payload}:c));
    setClienteDetalle(null);
    await logH(user?.email,"dio de baja cliente","cliente",cliente.id,{nombre:cliente.nombre,email:cliente.email,nota:"baja operativa sin romper ID ni historial",id_cliente:clientePublicId(cliente,clientes)});
    await logNC(cliente.id,user?.email,"estado",notaBaja,{estado:"baja_operativa",id_cliente:clientePublicId(cliente,clientes)});
    toast.success(`${cliente.nombre} dado de baja. El ID y el historial quedan conservados.`);
    if(isCurso(cliente.servicio))await sincronizarAccesoDrive("revocar",cliente.email,{origen:"baja",cliente_id:cliente.id,nombre:cliente.nombre,id_cliente:clientePublicId(cliente,clientes)});
  }

  async function eliminarIngreso(id){
    if(isOmaha(ingresos.find(i=>String(i.id)===String(id))?.servicio)){const key=`omaha-delete:${id}`;if(actionLocks.current.has(key))return;actionLocks.current.add(key);try{const{data,error}=await supabase.rpc("omaha_delete_income",{p_income_id:id});if(error){toast.error(error.message);return;}toast.success(data?.effect==="baja"?"Ingreso eliminado. Baja Omaha en cola.":data?.effect==="renovacion_revertida"?"Ingreso eliminado y renovación revertida.":"Ingreso Omaha eliminado y Caja actualizada.");await refetch();}finally{actionLocks.current.delete(key);}return;}
    const ing=ingresos.find(i=>i.id===id);
    const movimientosCajaRelacionados=(cajaMovimientos||[]).filter(m=>{
      const d=m?.detalle||{};
      if(m?.tipo!=="caja"||d?.concepto!=="movimiento")return false;
      if(String(d.ingreso_id||"")===String(id))return true;
      // Respaldo para movimientos viejos de caja que no tenían ingreso_id guardado:
      // se remueve solo si parece caja automática de esa misma venta/renovación.
      const mismoCliente=ing?.cliente_id&&String(d.cliente_id||"")===String(ing.cliente_id);
      const mismoMonto=safeNum(d.monto)===safeNum(ing?.monto);
      const origen=String(d.origen||"").toLowerCase();
      const esAuto=origen.includes("alta")||origen.includes("renov")||origen.includes("recepción")||origen.includes("recepcion")||origen.includes("venta");
      const mismaFecha=dateOnly(d.fecha)===dateOnly(ing?.fecha_pago);
      const esRecepcionPosterior=origen.includes("recepción")||origen.includes("recepcion");
      return mismoCliente&&mismoMonto&&esAuto&&(mismaFecha||esRecepcionPosterior);
    });
    const idsCaja=movimientosCajaRelacionados.map(m=>m.id).filter(Boolean).filter(idCaja=>!String(idCaja).startsWith("tmp-"));

    const{error}=await supabase.from("ingresos").delete().eq("id",id);
    if(error){toast.error("No se pudo eliminar el ingreso");return;}
    if(idsCaja.length){
      const{error:eCaja}=await supabase.from("notas_cliente").delete().in("id",idsCaja);
      if(eCaja)toast.error("Ingreso eliminado, pero no se pudo quitar de Caja");
    }

    // Historial real de la persona: si se elimina un ingreso desde Dashboard
    // porque fue una prueba/error, también se eliminan las notas del cliente
    // que pertenecían a ese ingreso puntual. Esto evita que, por ejemplo,
    // una renovación de clases borrada siga apareciendo como movimiento real.
    let notasClienteEliminadas=0;
    if(ing?.cliente_id||normalizeServicio(ing?.servicio)==="qubits"){
      try{
        const consultaNotas=supabase.from("notas_cliente").select("id,detalle");
        const{data:notasDelCliente}=await (ing?.cliente_id?consultaNotas.eq("cliente_id",ing.cliente_id):consultaNotas.eq("detalle->>ingreso_id",String(id)));
        const idsNotasIngreso=(notasDelCliente||[])
          .filter(n=>String(n?.detalle?.ingreso_id||"")===String(id))
          .map(n=>n.id)
          .filter(Boolean);
        if(idsNotasIngreso.length){
          const{error:eNotas}=await supabase.from("notas_cliente").delete().in("id",idsNotasIngreso);
          if(!eNotas)notasClienteEliminadas=idsNotasIngreso.length;
        }
      }catch(err){console.warn("No se pudieron limpiar notas del ingreso eliminado",err);}
    }

    // Si el ingreso borrado correspondía al cliente que sigue activo en Base operativa,
    // se revierte también el efecto operativo de esa carga/renovación: días agregados
    // y pendiente de recepción. Esto NO aplica cuando el cliente ya fue dado de baja
    // operativamente, porque en ese caso sus ingresos históricos quedan desvinculados.
    let rollbackInfo=null;
    if(ing?.cliente_id){
      const clienteActivo=clientes.find(c=>c.id===ing.cliente_id);
      const servicio=normalizeServicio(ing.servicio||clienteActivo?.servicio);
      const dur=["clases","publicidad"].includes(servicio)?0:svcDuration(servicio);
      if(clienteActivo&&dur>0){
        const vencActual=clienteActivo.fecha_vencimiento||clienteActivo.vencimiento||resolveDueDate(clienteActivo);
        const nuevoVenc=vencActual?toISODate(addDays(vencActual,-dur)):null;
        const payloadRollback={fecha_vencimiento:nuevoVenc,vencimiento:nuevoVenc,vendedor:"",transferido:true};
        await supabase.from("clientes").update({fecha_vencimiento:nuevoVenc,vendedor:"",transferido:true}).eq("id",clienteActivo.id);
        setClientes(prev=>prev.map(c=>c.id===clienteActivo.id?{...c,...payloadRollback}:c));
        rollbackInfo={cliente:clienteActivo.nombre,servicio,dias_revertidos:dur,vencimiento:nuevoVenc};
      }
    }

    // Actualizar estado local inmediatamente sin recargar
    setIngresos(prev=>prev.filter(i=>i.id!==id));
    if(normalizeServicio(ing?.servicio)==="qubits"){
      setVentasPendientesNotas(prev=>prev.filter(n=>String(n.detalle?.ingreso_id||"")!==String(id)));
      setTransferenciasRecibidas(prev=>prev.filter(n=>String(n.detalle?.ingreso_id||"")!==String(id)));
    }
    if(movimientosCajaRelacionados.length){
      setCajaMovimientos(prev=>prev.filter(m=>!movimientosCajaRelacionados.some(x=>String(x.id)===String(m.id))));
    }
    await logH(user?.email,"eliminó ingreso","ingreso",id,{cliente:ing?.cliente_nombre,monto:ing?.monto,servicio:ing?.servicio,rollback:rollbackInfo,caja_eliminada:movimientosCajaRelacionados.length,notas_cliente_eliminadas:notasClienteEliminadas});
    if(movimientosCajaRelacionados.length){
      await logH(user?.email,"eliminó caja automática por ingreso eliminado","Caja diaria",null,{nombre:"Caja diaria",ingreso_id:id,cliente:ing?.cliente_nombre,monto:ing?.monto,cantidad:movimientosCajaRelacionados.length});
    }
    toast.success(rollbackInfo?"Ingreso eliminado, caja actualizada y renovación revertida":"Ingreso eliminado y caja actualizada");
  }
  async function editarMontoIngreso(id,nuevoMonto){
    if(isOmaha(ingresos.find(i=>i.id===id)?.servicio)){toast.error("El importe de una venta Omaha está protegido.");return;}
    const montoNuevo=safeNum(nuevoMonto);
    if(!montoNuevo||montoNuevo<=0){toast.error("Ingresá un monto válido");return;}
    const ing=ingresos.find(i=>String(i.id)===String(id));
    if(!ing){toast.error("No se encontró el ingreso");return;}
    const montoAnterior=safeNum(ing.monto);
    if(montoAnterior===montoNuevo){setEditIngreso(null);return;}

    const{error}=await supabase.from("ingresos").update({monto:montoNuevo}).eq("id",id);
    if(error){toast.error("No se pudo editar el monto");return;}

    // 1) Actualizar ingresos en pantalla: Dashboard, gráficos, ingresos del mes y total histórico.
    setIngresos(prev=>prev.map(i=>String(i.id)===String(id)?{...i,monto:montoNuevo}:i));

    // 2) Sincronizar Caja y pendientes ligados al ingreso.
    // Antes se corregía el ingreso, pero podía quedar vieja la caja automática con el monto anterior.
    let cajaActualizada=0;
    let notasActualizadas=0;
    try{
      const{data:notasRelacionadas}=await supabase
        .from("notas_cliente")
        .select("*")
        .eq("detalle->>ingreso_id",String(id));

      for(const n of (notasRelacionadas||[])){
        const d=n.detalle||{};
        const detalleNuevo={...d,monto:montoNuevo};
        let contenidoNuevo=String(n.contenido||"");
        if(contenidoNuevo){
          contenidoNuevo=contenidoNuevo
            .replace(new RegExp(`USD\\s*${String(montoAnterior).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(?!\\d)`,"g"),`USD ${montoNuevo}`)
            .replace(new RegExp(`Monto:\\s*USD\\s*${String(montoAnterior).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(?!\\d)`,"g"),`Monto: USD ${montoNuevo}`);
        }
        const{error:eNota}=await supabase
          .from("notas_cliente")
          .update({detalle:detalleNuevo,contenido:contenidoNuevo})
          .eq("id",n.id);
        if(!eNota){
          notasActualizadas++;
          if(n.tipo==="caja"&&d.concepto==="movimiento")cajaActualizada++;
        }
      }

      setCajaMovimientos(prev=>prev.map(m=>{
        const d=m.detalle||{};
        if(String(d.ingreso_id||"")!==String(id))return m;
        const detalleNuevo={...d,monto:montoNuevo};
        const contenidoNuevo=String(m.contenido||"").replace(new RegExp(`USD\\s*${String(montoAnterior).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(?!\\d)`,"g"),`USD ${montoNuevo}`);
        return{...m,detalle:detalleNuevo,contenido:contenidoNuevo};
      }));
      setVentasPendientesNotas(prev=>prev.map(n=>{
        const d=n.detalle||{};
        if(String(d.ingreso_id||"")!==String(id))return n;
        const detalleNuevo={...d,monto:montoNuevo};
        const contenidoNuevo=String(n.contenido||"").replace(new RegExp(`USD\\s*${String(montoAnterior).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(?!\\d)`,"g"),`USD ${montoNuevo}`);
        return{...n,detalle:detalleNuevo,contenido:contenidoNuevo};
      }));
      setTransferenciasRecibidas(prev=>prev.map(n=>{
        const d=n.detalle||{};
        if(String(d.ingreso_id||"")!==String(id))return n;
        const detalleNuevo={...d,monto:montoNuevo};
        const contenidoNuevo=String(n.contenido||"").replace(new RegExp(`USD\\s*${String(montoAnterior).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(?!\\d)`,"g"),`USD ${montoNuevo}`);
        return{...n,detalle:detalleNuevo,contenido:contenidoNuevo};
      }));
    }catch(err){
      console.warn("No se pudieron sincronizar todas las notas/caja del ingreso",err);
      toast.error("Monto editado, pero no se pudo sincronizar toda la caja automáticamente");
    }

    // 3) Actualizar Base operativa cuando ese ingreso representa el pago vigente del cliente.
    // Cubre dos casos:
    // - ingreso ligado por cliente_id;
    // - ingreso viejo/desvinculado que coincide por email/nombre con el cliente actual.
    let actualizoCliente=false;
    const servicioIng=normalizeServicio(ing.servicio);
    const personaIng={nombre:ing.cliente_nombre,email:ing.email};
    const candidatos=(clientes||[]).filter(c=>{
      if(c.estado_manual==="baja_operativa")return false;
      if(normalizeServicio(c.servicio)!==servicioIng)return false;
      if(ing.cliente_id&&String(c.id)===String(ing.cliente_id))return true;
      return personaCoincide(c,personaIng);
    });

    for(const c of candidatos){
      const ingresosMismaPersonaServicio=(ingresos||[]).filter(i=>{
        if(normalizeServicio(i.servicio)!==servicioIng)return false;
        if(i.cliente_id&&String(i.cliente_id)===String(c.id))return true;
        return personaCoincide({nombre:i.cliente_nombre,email:i.email},c);
      }).sort((a,b)=>{
        const fa=String(a.fecha_pago||"");
        const fb=String(b.fecha_pago||"");
        if(fa!==fb)return fb.localeCompare(fa);
        return String(b.created_at||b.id||"").localeCompare(String(a.created_at||a.id||""));
      });

      const ultimo=ingresosMismaPersonaServicio[0];
      const fechaCliente=dateOnly(c.fecha_inicio)||dateOnly(c.created_at);
      const fechaIngreso=dateOnly(ing.fecha_pago);
      const esIngresoVigente=String(ultimo?.id||"")===String(id)||Boolean(fechaCliente&&fechaIngreso&&fechaCliente===fechaIngreso);

      if(esIngresoVigente){
        const{error:eC}=await supabase.from("clientes").update({monto:montoNuevo}).eq("id",c.id);
        if(!eC){
          actualizoCliente=true;
          setClientes(prev=>prev.map(cl=>String(cl.id)===String(c.id)?{...cl,monto:montoNuevo}:cl));
          setClienteDetalle(prev=>prev&&String(prev.id)===String(c.id)?{...prev,monto:montoNuevo}:prev);
        }
      }
    }

    await logH(user?.email,"editó monto de ingreso","ingreso",id,{
      cliente:ing?.cliente_nombre,
      email:ing?.email,
      servicio:ing?.servicio,
      monto_anterior:montoAnterior,
      monto_nuevo:montoNuevo,
      actualizo_cliente:actualizoCliente,
      caja_actualizada:cajaActualizada,
      notas_actualizadas:notasActualizadas
    });
    if(ing?.cliente_id){
      await logNC(ing.cliente_id,user?.email,"pago",`Monto de pago editado. Antes: USD ${montoAnterior} · Ahora: USD ${montoNuevo}${actualizoCliente?" · Base operativa actualizada":""}${cajaActualizada?" · Caja actualizada":""}`,{
        ingreso_id:id,
        monto_anterior:montoAnterior,
        monto_nuevo:montoNuevo,
        actualizo_cliente:actualizoCliente,
        caja_actualizada:cajaActualizada
      });
    }
    setEditIngreso(null);
    toast.success(`Monto actualizado${actualizoCliente?", base operativa sincronizada":""}${cajaActualizada?", caja sincronizada":""}`);
  }

  async function cambiarEstado(id,value){
    if(isOmaha(clientes.find(c=>c.id===id)?.servicio)){toast.error("Usá renovación o baja de Omaha.");return;}
    // Actualización optimista — cambia en pantalla de inmediato sin destello
    setClientes(prev=>prev.map(c=>c.id===id?{...c,estado_manual:value}:c));
    const{error}=await supabase.from("clientes").update({estado_manual:value}).eq("id",id);
    if(error){
      toast.error("No se pudo actualizar");
      // Revertir si falló
      fetchClientes();return;
    }
    const c=clientes.find(cl=>cl.id===id);
    await logH(user?.email,"cambió estado manual","cliente",id,{nombre:c?.nombre,estado:value});
    await logNC(id,user?.email,"estado",`Estado cambiado a: ${value}`,{estado:value});
  }
  async function finalizarClases(cliente){
    setClientes(prev=>prev.map(c=>c.id===cliente.id?{...c,estado_manual:"finalizado"}:c));
    const{error}=await supabase.from("clientes").update({estado_manual:"finalizado"}).eq("id",cliente.id);
    if(error){toast.error("No se pudo finalizar la clase");fetchClientes();return;}
    await logH(user?.email,"finalizó clases","cliente",cliente.id,{nombre:cliente.nombre,monto:cliente.monto});
    await logNC(cliente.id,user?.email,"estado",`Clases finalizadas. Quedan consolidadas en historial e ingresos.`,{estado:"finalizado"});
    toast.success(`Clases de ${cliente.nombre} finalizadas`);
  }
  async function actualizarEmail(id, nuevoEmail, emailAnteriorForzado="") {
    const clienteActual = clientes.find(c => c.id === id);
    if(isOmaha(clienteActual?.servicio)){toast.error("El correo de una membresía Omaha no se puede cambiar desde esta pantalla.");return;}
    const emailAnterior = normalizarEmailAcceso(emailAnteriorForzado || clienteActual?.email || "");
    const emailNuevo = normalizarEmailAcceso(nuevoEmail);
    const checkNuevo=emailNuevo?validarEmailAcceso(emailNuevo):{ok:true,email:""};
    if (!checkNuevo.ok) { toast.error(checkNuevo.error); fetchClientes(); return; }
    if (emailAnterior === emailNuevo) return; // no cambió nada
    const {error} = await supabase.from("clientes").update({email: emailNuevo}).eq("id", id);
    if (error) { toast.error("No se pudo actualizar el email"); fetchClientes(); return; }
    setClientes(prev=>prev.map(c=>c.id===id?{...c,email:emailNuevo}:c));
    setEmailSaved(id); setTimeout(() => setEmailSaved(null), 2000);
    // Revocar acceso al email anterior y dar acceso al nuevo con resultado visible.
    if (emailAnterior && emailAnterior.includes("@")) await sincronizarAccesoDrive("revocar", emailAnterior,{origen:"cambio_email",cliente_id:id,nombre:clienteActual?.nombre||""});
    if (emailNuevo && emailNuevo.includes("@")) await sincronizarAccesoDrive("compartir", emailNuevo,{origen:"cambio_email",cliente_id:id,nombre:clienteActual?.nombre||""});
    toast.success("Email actualizado y acceso sincronizado");
  }
  async function actualizarNombre(id, nuevoNombre) {
    if (!nuevoNombre.trim()) return;
    const {error} = await supabase.from("clientes").update({nombre: nuevoNombre.trim()}).eq("id", id);
    if (error) { toast.error("No se pudo actualizar el nombre"); return; }
    setClientes(prev => prev.map(c => c.id === id ? {...c, nombre: nuevoNombre.trim()} : c));
  }
  async function actualizarVencimiento(id, nuevaFecha) {
    if(isOmaha(clientes.find(c=>c.id===id)?.servicio)){fetchClientes();return;}
    if (!nuevaFecha) return;
    const {error} = await supabase.from("clientes").update({fecha_vencimiento: nuevaFecha}).eq("id", id);
    if (error) { toast.error("No se pudo actualizar el vencimiento"); return; }
    // Actualizar local — se refleja en dashboard/gráficos porque computed depende de clientes
    setClientes(prev => prev.map(c => c.id === id ? {...c, fecha_vencimiento: nuevaFecha} : c));
    toast.success("Vencimiento actualizado");
  }
  async function actualizarDeudaCliente(cliente,montoDeuda){
    if(normalizeServicio(cliente?.servicio)!=="anual"){toast.error("La deuda solo aplica al plan inversor anual");return;}
    const deudaNueva=Math.max(0,safeNum(montoDeuda));
    const deudaAnterior=safeNum(cliente?.deuda_restante);
    const notasLimpias=String(cliente?.notas||"")
      .replace(/\s*Debe\s+\d+(?:[.,]\d+)?\s*USD\s*-?\s*/ig," ")
      .replace(/\s+/g," ")
      .trim();
    const payload={deuda_restante:deudaNueva,notas:notasLimpias};
    setClientes(prev=>prev.map(c=>c.id===cliente.id?{...c,...payload}:c));
    setClienteDetalle(prev=>prev&&prev.id===cliente.id?{...prev,...payload}:prev);
    const{error}=await supabase.from("clientes").update(payload).eq("id",cliente.id);
    if(error){toast.error("No se pudo actualizar la deuda");fetchClientes();return;}
    await logH(user?.email,"editó deuda","cliente",cliente.id,{nombre:cliente.nombre,deuda_anterior:deudaAnterior,deuda_nueva:deudaNueva});
    await logNC(cliente.id,user?.email,"estado",deudaNueva>0?`Deuda actualizada. Ahora debe USD ${deudaNueva}`:`Deuda cancelada manualmente`,{deuda_anterior:deudaAnterior,deuda_nueva:deudaNueva});
    setDeudaCliente(null);
    toast.success(deudaNueva>0?`Deuda actualizada: USD ${deudaNueva}`:"Deuda cancelada");
    refetch();
  }

  async function marcarSaldoAnualImpago(cliente){
    if(normalizeServicio(cliente?.servicio)!=="anual"||safeNum(cliente?.deuda_restante)<=0){
      toast.error("Esta acción solo aplica a anuales con deuda pendiente");
      return;
    }
    const deudaAnterior=safeNum(cliente.deuda_restante);
    const credito=calcularCreditoMensualPorImpago(cliente);
    const mensual=svcAmount("mensual");
    const notaImpago=`Saldo anual impago dado de baja el ${formatDate(toISODate(getToday()))}. Pagó USD ${credito.pagado}; crédito mensual: ${credito.meses} mes(es) completos a USD ${mensual}. Se pasa a Plan trader sin deuda, con vencimiento ${formatDate(credito.fechaVencimiento)}.`;
    const notasBase=String(cliente.notas||"").trim();
    const dbPayload={
      servicio:"mensual",
      monto:mensual,
      duracion_dias:credito.dias,
      deuda_restante:0,
      estado_manual:"activo",
      fecha_inicio:credito.fechaInicio,
      fecha_vencimiento:credito.fechaVencimiento,
      notas:notasBase?`${notasBase} · ${notaImpago}`:notaImpago
    };
    const localPayload={...dbPayload,vencimiento:credito.fechaVencimiento};
    const{error}=await supabase.from("clientes").update(dbPayload).eq("id",cliente.id);
    if(error){toast.error("No se pudo pasar el cliente a mensual");return;}
    setClientes(prev=>prev.map(c=>String(c.id)===String(cliente.id)?{...c,...localPayload}:c));
    setClienteDetalle(prev=>prev&&String(prev.id)===String(cliente.id)?{...prev,...localPayload}:prev);
    setDeudaCliente(null);
    setPagoCliente(null);
    await logH(user?.email,"marcó saldo anual impago","cliente",cliente.id,{
      nombre:cliente.nombre,
      deuda_anterior:deudaAnterior,
      pagado:credito.pagado,
      pagado_anual:credito.pagadoAnual,
      pagado_mensual_posterior:credito.pagadoMensualPosterior,
      mensual,
      meses_credito:credito.meses,
      dias_credito:credito.dias,
      pagos_credito:credito.pagos_credito,
      nuevo_servicio:"mensual",
      monto:mensual,
      fecha_inicio:credito.fechaInicio,
      fecha_vencimiento:credito.fechaVencimiento
    });
    await logNC(cliente.id,user?.email,"estado",
      `Saldo anual impago: se eliminó deuda de USD ${deudaAnterior}. Pagó USD ${credito.pagado}; equivale a ${credito.meses} mes(es) completos de Plan trader. Vencimiento ajustado a ${formatDate(credito.fechaVencimiento)}.`,
      {deuda_anterior:deudaAnterior,pagado:credito.pagado,mensual,meses_credito:credito.meses,dias_credito:credito.dias,nuevo_servicio:"mensual",monto:mensual,fecha_inicio:credito.fechaInicio,fecha_vencimiento:credito.fechaVencimiento}
    );
    toast.success(`${cliente.nombre} pasó a Plan trader hasta ${formatDate(credito.fechaVencimiento)}`);
    refetch();
  }

  async function registrarPagoParcial(cliente,monto,recibePago="Cristian"){
    if(normalizeServicio(cliente?.servicio)!=="anual"){toast.error("La deuda solo aplica al plan inversor anual");return;}
    if(!monto||monto<=0){toast.error("Ingresá un monto válido");return;}
    if(monto>safeNum(cliente.deuda_restante)){toast.error(`El monto supera la deuda actual (USD ${cliente.deuda_restante})`);return;}
    const recibe=String(recibePago||"Cristian").trim();
    if(!["Cristian","Bahiano","Luigi","Jeremy"].includes(recibe)){toast.error("Elegí quién recibió el pago");return;}
    const nuevaDeuda=Math.max(0,safeNum(cliente.deuda_restante)-monto);
    const fechaHoy=toISODate(getToday());
    const pendienteDeRecepcion=ventaPendienteTransferencia(recibe);

    // 1. Actualizar deuda en la tabla clientes. No toca vencimiento ni renovación.
    const{error:eD}=await supabase.from("clientes").update({deuda_restante:nuevaDeuda}).eq("id",cliente.id);
    if(eD){toast.error("No se pudo registrar el pago");return;}

    // 2. Registrar el pago de deuda como ingreso real, con receptor propio.
    const notasPago=`Pago de deuda. Deuda restante: USD ${nuevaDeuda}`;
    const ingresoPago=buildIng(cliente.id,cliente.nombre||"",cliente.email||"",cliente.servicio,monto,fechaHoy,notasPago,{recibe,pendiente:pendienteDeRecepcion});
    const{data:ingPago,error:eI}=await supabase.from("ingresos").insert([ingresoPago]).select().single();
    if(eI){toast.error("Deuda actualizada, pero no se pudo registrar el ingreso");refetch();return;}

    const ingresoLocal={...(ingPago||ingresoPago),id:ingPago?.id||`tmp-deuda-${Date.now()}`,cliente_id:cliente.id,cliente_nombre:cliente.nombre,email:cliente.email,servicio:cliente.servicio,monto:Number(monto),fecha_pago:fechaHoy};
    setIngresos(prev=>[ingresoLocal,...prev]);
    setClientes(prev=>prev.map(c=>String(c.id)===String(cliente.id)?{...c,deuda_restante:nuevaDeuda}:c));
    setClienteDetalle(prev=>prev&&String(prev.id)===String(cliente.id)?{...prev,deuda_restante:nuevaDeuda}:prev);

    // 3. Caja: Cristian/Bahiano entran directo. Luigi queda pendiente hasta marcar recibido.
    if(!pendienteDeRecepcion){
      await registrarCajaDesdeVenta({fecha:fechaHoy,monto,recibe,nombre:cliente.nombre,clienteId:cliente.id,origen:"pago de deuda",ingresoId:ingPago?.id});
    }else{
      await registrarVentaPendiente({clienteId:cliente.id,ingresoId:ingPago?.id,nombre:cliente.nombre,servicio:cliente.servicio,monto,fecha:fechaHoy,vendedor:recibe,origen:"pago de deuda"});
    }

    const estadoTexto=pendienteDeRecepcion?` · Cobró ${recibe} · Pendiente de recepción`:` · Cobró ${recibe}`;
    await logH(user?.email,"registró pago de deuda","cliente",cliente.id,{nombre:cliente.nombre,monto_abonado:monto,deuda_restante:nuevaDeuda,recibe,pendiente_de_recepcion:pendienteDeRecepcion,ingreso_id:ingPago?.id||null});
    await logNC(cliente.id,user?.email,"pago",`Pago de deuda registrado. Monto: USD ${monto} · Deuda restante: USD ${nuevaDeuda}${estadoTexto}`,{monto_abonado:monto,deuda_restante:nuevaDeuda,recibe,pendiente_transferencia:pendienteDeRecepcion,ingreso_id:ingPago?.id||null});
    setPagoCliente(null);
    toast.success(pendienteDeRecepcion?`Pago de deuda registrado. Queda pendiente de recepción por ${recibe}.`:`Pago de deuda registrado en Caja de ${recibe}.`);
    refetch();
  }
  function abrirRenovar(cliente){
    const servicio=normalizeServicio(cliente.servicio);
    const va=cliente.vencimiento||cliente.fecha_vencimiento||resolveDueDate(cliente)||null;
    const fb=va||toISODate(getToday());
    setRenovarForm({id:cliente.id,nombre:cliente.nombre||"",email:cliente.email||"",servicio,fecha_inicio:servicio==="publicidad"?toISODate(getToday()):fb,monto:(isCurso(servicio)||isOmaha(servicio))?svcAmount(servicio):safeNum(cliente.monto),duracion_dias:["clases","publicidad"].includes(servicio)?0:svcDuration(servicio),deuda_restante:servicio==="anual"?safeNum(cliente.deuda_restante):0,notas:cliente.notas||"",vendedor:"",transferido:true,metodo_pago:""});
    setShowRenovar(true);
  }
  function handleSetView(v){setActiveView(v);setShowForm(false);}

  // ── Datos derivados ───────────────────────────────────────────────────────
  const computed=useMemo(()=>clientes.map(computeClient),[clientes]);
  const membershipGroups=useMemo(()=>buildMembershipGroups(computed),[computed]);
  const filtered=useMemo(()=>computed.filter(c=>{
    if(c.estado_manual==="baja_operativa")return false;
    if(normalizeServicio(c.servicio)==="clases"&&c.estado_manual==="finalizado")return false;
    const txt=`${c.nombre||""} ${c.email||""} ${clientePublicId(c,computed)}`.toLowerCase();
    const okB=txt.includes(busqueda.toLowerCase());
    const okF=filtro==="todos"||c.servicio===filtro||c.estadoSistema===filtro;
    const grupo=grupoMembresia==="seminario"?membershipGroups.seminario:grupoMembresia==="omaha"?membershipGroups.onlyOmaha:null;
    const okG=!grupo||(isListedMembership(c)&&grupo.has(membershipPersonKey(c)));
    return okB&&okF&&okG;
  }),[computed,busqueda,filtro,grupoMembresia,membershipGroups]);
  const deudores=useMemo(()=>computed.filter(c=>c.estado_manual!=="baja_operativa"&&normalizeServicio(c.servicio)==="anual"&&Number(c.deuda_restante||0)>0),[computed]);
  const clasesList=useMemo(()=>computed.filter(c=>normalizeServicio(c.servicio)==="clases"&&c.estado_manual!=="baja_operativa").sort((a,b)=>{
    const af=a.estado_manual!=="finalizado", bf=b.estado_manual!=="finalizado";
    if(af!==bf)return af?-1:1;
    return String(b.fecha_inicio||"").localeCompare(String(a.fecha_inicio||""));
  }),[computed]);
  const vencimientos=useMemo(()=>computed.filter(c=>c.estado_manual!=="baja_operativa"&&!["clases","publicidad"].includes(normalizeServicio(c.servicio))).sort((a,b)=>(!a.vencimiento?1:!b.vencimiento?-1:a.vencimiento.localeCompare(b.vencimiento))),[computed]);
  const vencimientosCriticos=useMemo(()=>{
    const pv=[],g=[],v=[];
    computed.forEach(c=>{
      if(!c.vencimiento)return;
      if(c.estadoSistema==="activo"&&c.dias>=0&&c.dias<=WARN_DAYS)pv.push(c);
      else if(c.estadoSistema==="gracia")g.push(c);
      else if(c.estadoSistema==="vencido")v.push(c);
    });
    return{hoy:pv,gracia:g,vencidos:v};
  },[computed]);
  const totalCriticos=vencimientosCriticos.hoy.length+vencimientosCriticos.gracia.length+vencimientosCriticos.vencidos.length;
  const vencenEstaSemana=useMemo(()=>computed.filter(c=>c.dias!=null&&c.dias>=0&&c.dias<=7&&c.estadoSistema==="activo").length,[computed]);

  const deudoresConAlerta = useMemo(() => deudores.filter(c=>{
    const {dias}=cronogramaDeuda(c,ingresos);
    return dias!=null&&dias < -GRACE_DAYS;
  }),[deudores,ingresos]);
  const ingresosDesdeMarzo=useMemo(()=>ingresos.filter(esIngresoHistorico),[ingresos]);
  const ingresosTotalesHistoricos=useMemo(()=>totalIngresosHistoricosPorMes(ingresos),[ingresos]);

  const resumen=useMemo(()=>{
    const b={activos:0,gracia:0,sacar:0,deudores:0,clases:0,ingresos:0};
    computed.forEach(c=>{
      if(c.estado_manual==="baja_operativa")return;
      if(c.estadoSistema==="activo")b.activos++;
      if(c.estadoSistema==="gracia")b.gracia++;
      if(c.estadoSistema==="sacar"||c.estadoSistema==="vencido")b.sacar++;
      if(normalizeServicio(c.servicio)==="anual"&&Number(c.deuda_restante||0)>0)b.deudores++;
      if(c.servicio==="clases"&&c.estado_manual!=="finalizado")b.clases++;
    });
    // Ingresos totales = marzo + abril + mayo + todos los meses siguientes.
    // Se calcula agrupando primero por mes y luego sumando esos mensuales,
    // así cada venta/renovación que refresca el mensual también refresca el total histórico.
    b.ingresos=ingresosTotalesHistoricos;
    return b;
  },[computed,ingresosTotalesHistoricos]);
  const totalDeuda=useMemo(()=>deudores.reduce((a,c)=>a+safeNum(c.deuda_restante),0),[deudores]);

  // Ventas pendientes de recepción: se manejan por venta/ingreso, no por cliente.
  // Así una renovación nueva no pisa una venta anterior que Luigi todavía debe transferir.
  const pendientesTransferencia=useMemo(()=>{
    const recibidas=new Set((transferenciasRecibidas||[]).map(n=>String(n.detalle?.ingreso_id||"")).filter(Boolean));
    const recibidasPendiente=new Set((transferenciasRecibidas||[]).map(n=>String(n.detalle?.pendiente_id||"")).filter(Boolean));
    const ingresosPorId=new Map((ingresos||[]).map(i=>[String(i.id),i]));
    const clientesPorId=new Map((computed||[]).map(c=>[String(c.id),c]));
    const desdeNotas=(ventasPendientesNotas||[]).map(n=>{
      const d=n.detalle||{};
      const ingresoId=String(d.ingreso_id||"");
      if((ingresoId&&recibidas.has(ingresoId))||recibidasPendiente.has(String(n.id)))return null;
      const ing=ingresoId?ingresosPorId.get(ingresoId):null;
      if(ingresoId&&!ing)return null; // ingreso eliminado desde Dashboard: no debe seguir pendiente
      const cliente=clientesPorId.get(String(d.cliente_id||n.cliente_id||ing?.cliente_id||""))||{};
      return{
        id:String(d.cliente_id||n.cliente_id||ing?.cliente_id||n.id),
        cliente_id:d.cliente_id||n.cliente_id||ing?.cliente_id||null,
        pendiente_id:n.id,
        ingreso_id:ingresoId||null,
        nombre:d.nombre||ing?.cliente_nombre||cliente.nombre||"Sin nombre",
        email:ing?.email||cliente.email||"",
        servicio:normalizeServicio(d.servicio||ing?.servicio||cliente.servicio),
        monto:safeNum(d.monto||ing?.monto||cliente.monto),
        vendedor:d.vendedor||cliente.vendedor||"Luigi",
        fecha_inicio:d.fecha_pago||ing?.fecha_pago||cliente.fecha_inicio||n.created_at,
        created_at:n.created_at,
        fromPendingNote:true
      };
    }).filter(Boolean);
    const clavesNotas=new Set(desdeNotas.map(p=>String(p.ingreso_id||"")).filter(Boolean));
    const legacy=(computed||[]).filter(c=>ventaPendienteTransferencia(c.vendedor)&&c.transferido!==true&&String(c.transferido)!=="true").map(c=>({
      ...c,cliente_id:c.id,ingreso_id:null,pendiente_id:null,fromPendingNote:false
    })).filter(c=>{
      // Evita duplicar si ya hay una nota pendiente para el último ingreso del cliente.
      const ult=[...(ingresos||[])].filter(i=>String(i.cliente_id||"")===String(c.id)).sort((a,b)=>String(b.fecha_pago||"").localeCompare(String(a.fecha_pago||""))||String(b.created_at||"").localeCompare(String(a.created_at||"")))[0];
      return !(ult?.id&&clavesNotas.has(String(ult.id)));
    });
    // Qubits no tiene cliente operativo. Si falló la nota de pendiente, recuperar por el ingreso exacto.
    const qubitsSinNota=(ingresos||[]).filter(i=>normalizeServicio(i.servicio)==="qubits"&&!clavesNotas.has(String(i.id))&&!recibidas.has(String(i.id))&&recepcionActualDesdeIngreso(i).pendiente).map(i=>({
      id:String(i.id),cliente_id:null,ingreso_id:String(i.id),pendiente_id:null,fromPendingNote:true,nombre:i.cliente_nombre||"Sin nombre",email:"",servicio:"qubits",monto:safeNum(i.monto),vendedor:recepcionActualDesdeIngreso(i).recibe,fecha_inicio:i.fecha_pago,created_at:i.created_at
    }));
    return [...desdeNotas,...qubitsSinNota,...legacy].sort((a,b)=>String(b.fecha_inicio||b.created_at||"").localeCompare(String(a.fecha_inicio||a.created_at||"")));
  },[ventasPendientesNotas,transferenciasRecibidas,ingresos,computed]);

  // Hay clientes con más de una venta pendiente: cada check representa una venta única.
  const clavePendiente=c=>c?.pendiente_id!=null
    ?`pendiente:${c.pendiente_id}`
    :c?.ingreso_id!=null
      ?`ingreso:${c.ingreso_id}`
      :`legado:${c?.id||""}:${c?.fecha_inicio||""}:${c?.servicio||""}`;
  const pendientesMarcadas=pendientesTransferencia.filter(c=>pendientesSeleccionados.includes(clavePendiente(c)));
  const todasPendientesMarcadas=pendientesTransferencia.length>0&&pendientesMarcadas.length===pendientesTransferencia.length;
  useEffect(()=>{
    // Desmarcar únicamente ventas que dejaron de estar pendientes (luego de recibir o recargar).
    const vigentes=new Set(pendientesTransferencia.map(clavePendiente));
    setPendientesSeleccionados(prev=>{
      const conservadas=prev.filter(k=>vigentes.has(k));
      return conservadas.length===prev.length?prev:conservadas;
    });
  },[pendientesTransferencia]);
  const alternarPendiente=c=>{
    const clave=clavePendiente(c);
    // Usar SIEMPRE el estado anterior: al destildar una, las demás permanecen seleccionadas.
    setPendientesSeleccionados(prev=>prev.includes(clave)?prev.filter(k=>k!==clave):[...prev,clave]);
  };
  const alternarTodosPendientes=()=>{
    const todasLasClaves=[...new Set(pendientesTransferencia.map(clavePendiente))];
    // Si alguna no está marcada, marcar todas; si están todas, destildarlas todas.
    setPendientesSeleccionados(prev=>todasLasClaves.every(k=>prev.includes(k))?[]:todasLasClaves);
  };
  const confirmarPendientesSeleccionadas=()=>{
    const elegidas=pendientesMarcadas.slice();
    if(!elegidas.length)return;
    const claves=elegidas.map(clavePendiente);
    const vendedores=[...new Set(elegidas.map(c=>c.vendedor||"Sin vendedor"))].join(", ");
    const suma=elegidas.reduce((sum,c)=>sum+safeNum(c.monto),0);
    askConfirm("Recibir ventas seleccionadas",`¿Confirmás la recepción de ${elegidas.length} venta(s) por USD ${suma.toLocaleString("es-AR")}? Vendedores: ${vendedores}. Las que no están tildadas permanecerán pendientes.`,null,{label:"Marcar seleccionadas recibidas",showRecibeFinal:true,onConfirmFn:recibeFinal=>marcarPendientesSeleccionadasComoRecibidas(recibeFinal,claves)});
  };

  async function marcarTransferido(id, cliente, recibeFinal="",{omitirRefetch=false,omitirToast=false}={}){
    const recibeCaja=["Cristian","Bahiano"].includes(recibeFinal)?recibeFinal:"";
    if(!recibeCaja){toast.error("Elegí si recibió Cristian o Bahiano");return false;}
    const vendedorOriginal=cliente?.vendedor||"Luigi";
    const ingresoRelacionado=cliente?.ingreso_id
      ? (ingresos||[]).find(i=>String(i.id)===String(cliente.ingreso_id))||null
      : ([...(ingresos||[])]
          .filter(i=>String(i.cliente_id||"")===String(id))
          .sort((a,b)=>String(b.fecha_pago||"").localeCompare(String(a.fecha_pago||""))||String(b.created_at||"").localeCompare(String(a.created_at||"")))[0]||null);
    const montoRecibido=safeNum(cliente?.monto)||safeNum(ingresoRelacionado?.monto);
    const fechaRecepcion=toISODate(getToday());
    if(!montoRecibido){toast.error("No se pudo detectar el monto recibido");return false;}

    // Solo actualizamos el estado operativo del cliente si esa venta pendiente sigue siendo
    // el estado actual. Si el cliente renovó después por Cristian/Bahiano, NO tocamos
    // ese estado: solo saldamos la venta vieja de Luigi.
    const clienteId=cliente?.fromPendingNote?(cliente.cliente_id||ingresoRelacionado?.cliente_id||null):id;
    const clienteActual=clienteId?(clientes||[]).find(c=>String(c.id)===String(clienteId)):null;
    const debeActualizarCliente=clienteActual&&String(clienteActual.vendedor||"")===String(vendedorOriginal)&&clienteActual.transferido!==true&&String(clienteActual.transferido)!=="true";
    if(debeActualizarCliente){
      const{error}=await supabase.from("clientes").update({transferido:true,vendedor:recibeCaja}).eq("id",id);
      if(error){toast.error("No se pudo marcar como recibido");return false;}
      supabase.from("clientes").update({recibe_final:recibeCaja,fecha_transferencia:fechaRecepcion}).eq("id",id).then(()=>{});
      setClientes(prev=>prev.map(c=>String(c.id)===String(id)?{...c,transferido:true,vendedor:recibeCaja,recibe_final:recibeCaja,fecha_transferencia:fechaRecepcion}:c));
    }

    // La plata de Luigi recién entra en Caja el día que se marca recibida.
    // Insertamos la caja directa con el ingreso exacto, no con el cliente actual.
    const cajaPayload={
      cliente_id:null,
      usuario_email:user?.email||"—",
      tipo:"caja",
      contenido:`Caja diaria: ${recibeCaja} recibió USD ${montoRecibido} · Transferencia de ${vendedorOriginal} · Venta: ${cliente?.nombre||ingresoRelacionado?.cliente_nombre||""}`,
      detalle:{concepto:"movimiento",origen:`recepción de ${vendedorOriginal}`,fecha:fechaRecepcion,recibe:recibeCaja,monto:montoRecibido,nombre:cliente?.nombre||ingresoRelacionado?.cliente_nombre||"",cliente_id:clienteId||null,ingreso_id:ingresoRelacionado?.id||cliente?.ingreso_id||null,vendedor_original:vendedorOriginal,pendiente_id:cliente?.pendiente_id||null}
    };
    const{data:cajaCreada,error:cajaError}=await supabase.from("notas_cliente").insert([cajaPayload]).select().single();
    if(cajaError){toast.error("Se marcó recibido, pero no se pudo sumar a Caja");}
    else{
      setCajaMovimientos(prev=>[cajaCreada||{...cajaPayload,id:`tmp-caja-recibida-${Date.now()}`,created_at:new Date().toISOString()},...prev]);
      await logH(user?.email,"registró caja por transferencia recibida","Caja diaria",cajaCreada?.id||null,{nombre:"Caja diaria",fecha:fechaRecepcion,recibe:recibeCaja,monto:montoRecibido,venta:cliente?.nombre||ingresoRelacionado?.cliente_nombre||"",vendedor:vendedorOriginal,ingreso_id:ingresoRelacionado?.id||cliente?.ingreso_id||null,pendiente_id:cliente?.pendiente_id||null});
    }

    // Dejar marcado el ingreso original como recibido, sin cambiar quién cobró originalmente.
    // Esto evita que renovaciones posteriores pisen pendientes anteriores y deja el detalle legible.
    if(ingresoRelacionado?.id){
      const notasBase=String(ingresoRelacionado.notas||"");
      const marca=`Transferencia recibida por ${recibeCaja} el ${formatDate(fechaRecepcion)}`;
      const notasActualizadas=notasBase.toLowerCase().includes("transferencia recibida por")
        ? limpiarTextoRecepcion(notasBase)
        : `${limpiarTextoRecepcion(notasBase)} · ${marca}`.trim();
      supabase.from("ingresos").update({notas:notasActualizadas}).eq("id",ingresoRelacionado.id).then(()=>{});
      setIngresos(prev=>prev.map(i=>String(i.id)===String(ingresoRelacionado.id)?{...i,notas:notasActualizadas}:i));
    }

    const reciboNota={
      id:`tmp-recibo-${Date.now()}`,
      cliente_id:clienteId,
      created_at:new Date().toISOString(),
      tipo:"pago",
      contenido:`${recibeCaja} recibió transferencia de ${vendedorOriginal}. Venta: ${cliente?.nombre||ingresoRelacionado?.cliente_nombre||""} · Monto: USD ${montoRecibido}`,
      detalle:{vendedor:vendedorOriginal,recibe_final:recibeCaja,fecha_recepcion:fechaRecepcion,monto:montoRecibido,ingreso_id:ingresoRelacionado?.id||cliente?.ingreso_id||null,caja_id:cajaCreada?.id||null,pendiente_id:cliente?.pendiente_id||null}
    };
    await logH(user?.email,"recibió transferencia",clienteId?"cliente":"ingreso",clienteId||ingresoRelacionado?.id||null,{nombre:cliente?.nombre||ingresoRelacionado?.cliente_nombre||"",vendedor:vendedorOriginal,recibe_final:recibeCaja,fecha_recepcion:fechaRecepcion,monto:montoRecibido,ingreso_id:ingresoRelacionado?.id||cliente?.ingreso_id||null,caja_id:cajaCreada?.id||null,pendiente_id:cliente?.pendiente_id||null});
    const notaPago=await logNC(clienteId,user?.email,"pago",reciboNota.contenido,reciboNota.detalle);
    setTransferenciasRecibidas(prev=>[notaPago||reciboNota,...prev]);
    if(cliente?.pendiente_id)setVentasPendientesNotas(prev=>prev.filter(n=>String(n.id)!==String(cliente.pendiente_id)));
    if(!omitirRefetch)await refetch();
    if(!omitirToast)toast.success(`✓ ${montoRecibido} USD recibidos por ${recibeCaja}`);
    return !cajaError;
  }

  async function marcarPendientesSeleccionadasComoRecibidas(recibeFinal,clavesConfirmadas){
    if(recepcionLoteLock.current)return;
    if(!["Cristian","Bahiano"].includes(recibeFinal)){
      toast.error("Elegí quién recibió la transferencia");return;
    }
    const claves=new Set(clavesConfirmadas||[]);
    const elegidas=pendientesTransferencia.filter(c=>claves.has(clavePendiente(c)));
    if(!elegidas.length){toast.error("Seleccioná al menos una venta pendiente");return;}
    recepcionLoteLock.current=true;
    setProcesandoPendientesLote(true);
    const procesadas=[];
    let fallidas=0;
    try{
      // Secuencial: el flujo existente registra cada ingreso, caja e historial individualmente.
      // Refrescamos todo una única vez al terminar, sin modificar ventas no seleccionadas.
      for(const c of elegidas){
        try{
          const ok=await marcarTransferido(c.id,c,recibeFinal,{omitirRefetch:true,omitirToast:true});
          if(ok)procesadas.push(clavePendiente(c));
          else fallidas++;
        }catch(err){
          console.error("Error al recibir venta seleccionada",err);
          fallidas++;
        }
      }
      if(procesadas.length){
        const completadas=new Set(procesadas);
        setPendientesSeleccionados(prev=>prev.filter(k=>!completadas.has(k)));
      }
      if(fallidas)toast.error(`${fallidas} venta(s) requieren revisión. Revisá Caja antes de reintentar.`);
      if(procesadas.length)toast.success(`${procesadas.length} venta(s) recibida(s) por ${recibeFinal}`);
    }finally{
      try{await refetch();}
      finally{
        setProcesandoPendientesLote(false);
        recepcionLoteLock.current=false;
      }
    }
  }

  function vendedorExternoDesdeValor(v){
    const r=normalizarReceptorCaja(v);
    return ventaPendienteTransferencia(r)?r:"";
  }
  function vendedorOriginalDesdeRecepcion(ing,pendientes=[],recibos=[],cajas=[]){
    const notas=String(ing?.notas||"");
    const candidatos=[
      pendientes[0]?.detalle?.vendedor,
      cajas[0]?.detalle?.vendedor_original,
      recibos[0]?.detalle?.vendedor,
      (notas.match(/Cobró\s+([^·\n]+)\s*·\s*(?:Pendiente de recepción|Pendiente de transferencia|Cobrado)/i)||[])[1],
      (notas.match(/(?:recibe|recibió|recibio)\s*:?\s*([^·\n]+)/i)||[])[1]
    ].filter(Boolean);
    for(const c of candidatos){
      const vendedor=vendedorExternoDesdeValor(c);
      if(vendedor)return vendedor;
    }
    return "";
  }
  function ingresoTieneTransferenciaRecibida(i){
    const ingresoId=String(i?.id||"");
    const notas=String(i?.notas||"");
    // Si ya está pendiente, no mostrar el botón: si se toca otra vez duplica/confunde.
    if(/Pendiente de recepción|Pendiente de transferencia/i.test(notas) && !/Transferencia recibida por\s+(Cristian|Bahiano|Baiano)/i.test(notas)){
      return false;
    }
    return /Transferencia recibida por\s+(Cristian|Bahiano|Baiano)/i.test(notas) ||
      (transferenciasRecibidas||[]).some(n=>{
        const d=n?.detalle||{};
        const contenido=String(n?.contenido||"").toLowerCase();
        return String(d.ingreso_id||"")===ingresoId &&
          (
            contenido.includes("recibió transferencia") ||
            contenido.includes("recibio transferencia") ||
            !!d.recibe_final ||
            !!d.caja_id
          );
      });
  }

  async function deshacerTransferenciaRecibidaIngreso(id){
    const ingresoId=String(id||"");
    const lock=`deshacer-recepcion:${ingresoId}`;
    if(actionLocks.current.has(lock))return;
    actionLocks.current.add(lock);
    try{
      const ing=(ingresos||[]).find(i=>String(i.id)===ingresoId);
      if(!ing){toast.error("No se encontró el ingreso");return;}

      const{data:notasRelacionadas,error:eNotas}=await supabase
        .from("notas_cliente")
        .select("*")
        .eq("detalle->>ingreso_id",ingresoId);
      if(eNotas){toast.error("No se pudo buscar la recepción para deshacer");return;}

      const notas=(notasRelacionadas||[]);
      const pendientes=notas.filter(n=>String(n.tipo||"")==="venta_pendiente");
      const recibos=notas.filter(n=>{
        const d=n.detalle||{};
        const contenido=String(n.contenido||"").toLowerCase();
        return String(n.tipo||"")==="pago" &&
          (
            contenido.includes("recibió transferencia") ||
            contenido.includes("recibio transferencia") ||
            !!d.recibe_final ||
            !!d.caja_id
          );
      });

      const pendienteIdDetectado=String(
        pendientes[0]?.id ||
        pendientes[0]?.detalle?.pendiente_id ||
        recibos[0]?.detalle?.pendiente_id ||
        ""
      );

      let cajas=notas.filter(n=>{
        const d=n.detalle||{};
        return String(n.tipo||"")==="caja" &&
          d.concepto==="movimiento" &&
          (
            String(d.origen||"").toLowerCase().includes("recepci") ||
            String(d.ingreso_id||"")===ingresoId ||
            (pendienteIdDetectado&&String(d.pendiente_id||"")===pendienteIdDetectado)
          );
      });

      // Respaldo extra para cajas viejas que pudieron quedar sin ingreso_id o sin pendiente_id.
      if(!cajas.length){
        const nombreIng=normCajaText(ing.cliente_nombre||"");
        const montoIng=safeNum(ing.monto);
        const{data:cajasFallback}=await supabase
          .from("notas_cliente")
          .select("*")
          .eq("tipo","caja")
          .eq("detalle->>concepto","movimiento")
          .eq("detalle->>monto",String(montoIng));
        cajas=(cajasFallback||[]).filter(n=>{
          const d=n.detalle||{};
          const origen=String(d.origen||"").toLowerCase();
          const nombre=normCajaText(d.nombre||"");
          const cajaIng=String(d.ingreso_id||"");
          const cajaPend=String(d.pendiente_id||"");
          if(cajaIng&&cajaIng===ingresoId)return true;
          if(pendienteIdDetectado&&cajaPend&&cajaPend===pendienteIdDetectado)return true;
          return origen.includes("recepci") && nombreIng && nombre===nombreIng;
        });
      }

      const fechasCajaAfectadas=Array.from(new Set(cajas.map(c=>dateOnly(c?.detalle?.fecha)).filter(Boolean)));
      let neteosAjustados=[];
      if(fechasCajaAfectadas.length&&cajas.length){
        const{data:neteosCaja}=await supabase
          .from("notas_cliente")
          .select("*")
          .eq("tipo","caja")
          .eq("detalle->>concepto","neteada");
        const neteosPorFecha=(neteosCaja||[])
          .filter(n=>fechasCajaAfectadas.includes(dateOnly(n?.detalle?.fecha)))
          .sort((a,b)=>new Date(a.created_at||0)-new Date(b.created_at||0));
        const ajustes=new Map();

        cajas.forEach(caja=>{
          const d=caja.detalle||{};
          const fecha=dateOnly(d.fecha);
          const recibe=String(d.recibe||"");
          const monto=safeNum(d.monto);
          if(!fecha||monto<=0)return;
          // Aporte que esa venta puntual hacía al saldo a dividir.
          // Cristian recibido suma +mitad, Bahiano recibido resta -mitad.
          const aporteSaldo=recibe==="Cristian"?monto/2:recibe==="Bahiano"?-(monto/2):0;
          if(!aporteSaldo)return;
          const tsCaja=new Date(caja.created_at||`${fecha}T00:00:00`).getTime()||0;
          const neteo=neteosPorFecha.find(n=>{
            const tsNeteo=new Date(n.created_at||`${fecha}T23:59:59`).getTime()||0;
            return dateOnly(n?.detalle?.fecha)===fecha&&tsNeteo>=tsCaja;
          });
          if(!neteo?.id)return; // si la venta fue posterior al neteo, no se toca el neteo.
          const key=String(neteo.id);
          const prev=ajustes.get(key)||{neteo,delta:0};
          prev.delta+=aporteSaldo;
          ajustes.set(key,prev);
        });

        for(const item of ajustes.values()){
          const n=item.neteo;
          const anterior=safeNum(n?.detalle?.saldo_cancelado);
          let nuevo=anterior-item.delta;
          if(Math.abs(nuevo)<0.01)nuevo=0;
          const detalleNuevo={...(n.detalle||{}),saldo_cancelado:nuevo};
          const texto=nuevo>0
            ? `Caja diaria neteada: Cristian saldó USD ${Math.abs(nuevo)} con Bahiano`
            : nuevo<0
              ? `Caja diaria neteada: Bahiano saldó USD ${Math.abs(nuevo)} con Cristian`
              : "Caja diaria neteada: Caja neteada";
          const{error:eNeteo}=await supabase.from("notas_cliente").update({detalle:detalleNuevo,contenido:texto}).eq("id",n.id);
          if(!eNeteo)neteosAjustados.push({...n,detalle:detalleNuevo,contenido:texto,saldoCancelado:nuevo});
        }
      }

      const teniaRecepcion=recibos.length>0||cajas.length>0||/Transferencia recibida por\s+(Cristian|Bahiano|Baiano)/i.test(String(ing.notas||""));
      const vendedorOriginal=vendedorOriginalDesdeRecepcion(ing,pendientes,recibos,cajas);

      if(!teniaRecepcion){
        toast.info("Ese ingreso ya está pendiente, no había recepción para deshacer");
        return;
      }
      if(!vendedorOriginal){
        toast.error("No pude detectar quién tenía la venta pendiente. No se modificó para evitar mandarla a Bahiano/Cristian por error.");
        return;
      }

      const clienteId=ing.cliente_id ||
        recibos[0]?.cliente_id ||
        pendientes[0]?.cliente_id ||
        cajas[0]?.detalle?.cliente_id ||
        null;

      const idsBorrar=[...recibos,...cajas].map(n=>n.id).filter(Boolean).filter(x=>!String(x).startsWith("tmp-"));
      if(idsBorrar.length){
        const{error:eDel}=await supabase.from("notas_cliente").delete().in("id",idsBorrar);
        if(eDel){toast.error("No se pudo borrar la recepción/caja vinculada");return;}
      }

      let notasIngreso=limpiarTextoRecepcion(ing.notas||"")
        .replace(/\s*·\s*Transferencia recibida por\s+(Cristian|Bahiano|Baiano)\s+el\s+\d{1,2}\/\d{1,2}\/\d{4}/ig,"")
        .replace(/Transferencia recibida por\s+(Cristian|Bahiano|Baiano)\s+el\s+\d{1,2}\/\d{1,2}\/\d{4}/ig,"")
        .replace(/\s*·\s*$/,"")
        .trim();

      // Reescribir siempre la cabecera de recepción con el vendedor original externo.
      // Nunca usamos Cristian/Bahiano como "pendiente"; ellos son receptores finales de caja.
      const metodo=(notasIngreso.match(/Método de pago\s*:\s*[^·\n]+/i)||[])[0]||"";
      notasIngreso=notasIngreso
        .replace(/Cobró\s+[^·\n]+\s*·\s*(Cobrado|Pendiente de recepción|Pendiente de transferencia)/ig,"")
        .replace(/\s*·\s*/g," · ")
        .replace(/^·\s*|\s*·$/g,"")
        .trim();
      notasIngreso=notaConRecepcion(notasIngreso,vendedorOriginal,true);
      if(metodo&&!/Método de pago\s*:/i.test(notasIngreso)){
        notasIngreso=notasConMetodoPago(notasIngreso,metodo.replace(/Método de pago\s*:\s*/i,""));
      }

      const{error:eIng}=await supabase.from("ingresos").update({notas:notasIngreso}).eq("id",ingresoId);
      if(eIng){toast.error("Se borró la recepción, pero no se pudo restaurar el ingreso como pendiente");return;}

      // Si esa recepción pertenecía al estado vigente del cliente, restaurar pendiente.
      let actualizoCliente=false;
      if(clienteId){
        const ingresosCliente=(ingresos||[])
          .filter(x=>String(x.cliente_id||"")===String(clienteId))
          .sort((a,b)=>String(b.fecha_pago||"").localeCompare(String(a.fecha_pago||""))||String(b.created_at||b.id||"").localeCompare(String(a.created_at||a.id||"")));
        const ultimo=ingresosCliente[0];
        if(String(ultimo?.id||"")===ingresoId){
          const{error:eCli}=await supabase.from("clientes").update({vendedor:vendedorOriginal,transferido:false}).eq("id",clienteId);
          if(!eCli){
            actualizoCliente=true;
            supabase.from("clientes").update({recibe_final:null,fecha_transferencia:null}).eq("id",clienteId).then(()=>{});
            setClientes(prev=>prev.map(c=>String(c.id)===String(clienteId)?{...c,vendedor:vendedorOriginal,transferido:false,recibe_final:null,fecha_transferencia:null}:c));
          }
        }
      }

      // Si ya existía nota pendiente vieja, no crear otra. Si no existía, crear una sola.
      // Además se limpian duplicados viejos del mismo ingreso para que no aparezca dos veces.
      let pendientesMismoIngreso=[...pendientes];
      if(clienteId){
        const{data:pendientesCliente}=await supabase
          .from("notas_cliente")
          .select("*")
          .eq("tipo","venta_pendiente")
          .eq("cliente_id",clienteId);
        pendientesMismoIngreso=[
          ...pendientesMismoIngreso,
          ...(pendientesCliente||[]).filter(n=>String(n?.detalle?.ingreso_id||"")===ingresoId)
        ];
      }
      const vistosPend=new Set();
      pendientesMismoIngreso=pendientesMismoIngreso.filter(n=>{
        const k=String(n.id);
        if(vistosPend.has(k))return false;
        vistosPend.add(k);
        return true;
      });
      let pendienteCreada=false;
      if(!pendientesMismoIngreso.length&&(clienteId||normalizeServicio(ing.servicio)==="qubits")){
        const nueva=await registrarVentaPendiente({
          clienteId,
          ingresoId,
          nombre:ing.cliente_nombre||"",
          servicio:ing.servicio,
          monto:ing.monto,
          fecha:ing.fecha_pago,
          vendedor:vendedorOriginal,
          origen:"deshacer recepción"
        });
        pendienteCreada=!!nueva;
        if(nueva)pendientesMismoIngreso=[nueva];
      }
      if(pendientesMismoIngreso.length>1){
        const keep=pendientesMismoIngreso
          .slice()
          .sort((a,b)=>String(a.created_at||"").localeCompare(String(b.created_at||"")))[0];
        const borrarDup=pendientesMismoIngreso
          .filter(n=>String(n.id)!==String(keep.id))
          .map(n=>n.id)
          .filter(Boolean)
          .filter(x=>!String(x).startsWith("tmp-"));
        if(borrarDup.length)await supabase.from("notas_cliente").delete().in("id",borrarDup);
        pendientesMismoIngreso=[keep];
      }

      setTransferenciasRecibidas(prev=>prev.filter(n=>
        String(n.detalle?.ingreso_id||"")!==ingresoId &&
        (!pendienteIdDetectado || String(n.detalle?.pendiente_id||"")!==pendienteIdDetectado) &&
        !idsBorrar.includes(n.id)
      ));
      const idsCajaBorradas=new Set(cajas.map(c=>String(c.id)).filter(Boolean));
      const neteosAjustadosPorId=new Map(neteosAjustados.map(n=>[String(n.id),n]));
      setCajaMovimientos(prev=>prev
        .filter(m=>{
          const d=m.detalle||{};
          const porId=idsCajaBorradas.has(String(m.id));
          const porIngreso=String(d.ingreso_id||"")===ingresoId;
          const porPendiente=pendienteIdDetectado&&String(d.pendiente_id||"")===pendienteIdDetectado;
          const esRecepcion=String(d.origen||"").toLowerCase().includes("recepci");
          return !(porId || ((porIngreso||porPendiente)&&esRecepcion));
        })
        .map(m=>neteosAjustadosPorId.has(String(m.id))?{...m,...neteosAjustadosPorId.get(String(m.id))}:m)
      );
      setVentasPendientesNotas(prev=>{
        if(!pendientesMismoIngreso.length)return prev;
        const idsExistentes=new Set(prev.map(n=>String(n.id)));
        const faltantes=pendientesMismoIngreso.filter(n=>!idsExistentes.has(String(n.id)));
        return faltantes.length?[...faltantes,...prev]:prev;
      });
      setIngresos(prev=>prev.map(i=>String(i.id)===ingresoId?{...i,notas:notasIngreso}:i));

      await logH(user?.email,"deshizo recepción de transferencia","cliente",clienteId||ing.cliente_id||null,{
        nombre:ing.cliente_nombre,
        email:ing.email,
        ingreso_id:ingresoId,
        vendedor:vendedorOriginal,
        monto:ing.monto,
        caja_eliminada:cajas.length,
        neteos_ajustados:neteosAjustados.length,
        recibos_eliminados:recibos.length,
        pendiente_creada:pendienteCreada,
        actualizo_cliente:actualizoCliente
      });
      if(clienteId){
        await logNC(clienteId,user?.email,"pago",`Se deshizo recepción marcada por error. La venta vuelve a pendiente. Servicio: ${svcLabel(ing.servicio)} · Monto: USD ${safeNum(ing.monto)} · Vendedor: ${vendedorOriginal}`,{
          ingreso_id:ingresoId,
          vendedor:vendedorOriginal,
          monto:safeNum(ing.monto),
          pendiente_transferencia:true,
          caja_eliminada:cajas.length
        });
      }
      await fetchCajaMovimientos();
      await fetchVentasPendientesNotas();
      await fetchTransferenciasRecibidas();
      await fetchIngresos();
      setEditIngreso(null);
      toast.success(neteosAjustados.length?"Recepción deshecha y neteo ajustado solo por esa venta":"Recepción deshecha y Caja recalculada");
    }finally{
      actionLocks.current.delete(lock);
    }
  }

  async function registrarMovimientoCaja(){
    const monto=Number(cajaForm.monto||0);
    const fecha=dateOnly(cajaForm.fecha)||toISODate(getToday());
    const recibe=cajaForm.recibe||"Cristian";
    if(monto<=0){toast.error("Ingresá un monto válido");return;}
    if(!["Cristian","Bahiano"].includes(recibe)){toast.error("Elegí quién recibió");return;}

    // Si esa fecha había sido quitada del calendario por error, al cargar un nuevo movimiento
    // se reactiva automáticamente. Así no queda bloqueada para siempre por el marcador
    // dia_eliminado y la tarjeta vuelve a aparecer en el calendario.
    const eliminadosFecha=(cajaMovimientos||[]).filter(m=>
      m?.tipo==="caja"&&
      (m?.detalle||{})?.concepto==="dia_eliminado"&&
      dateOnly((m?.detalle||{})?.fecha)===fecha
    );
    const eliminadosReales=eliminadosFecha.map(m=>m.id).filter(Boolean).filter(id=>!String(id).startsWith("tmp-"));
    if(eliminadosReales.length){
      const{error:restoreError}=await supabase.from("notas_cliente").delete().in("id",eliminadosReales);
      if(restoreError){toast.error("No se pudo reactivar esa fecha de caja");return;}
    }
    if(eliminadosFecha.length){
      setCajaMovimientos(prev=>prev.filter(m=>!eliminadosFecha.some(x=>x.id===m.id)));
      await logH(user?.email,"reactivó día de caja","Caja diaria",null,{nombre:"Caja diaria",fecha,motivo:"nuevo movimiento cargado"});
    }

    const payload={
      cliente_id:null,
      usuario_email:user?.email||"—",
      tipo:"caja",
      contenido:`Caja diaria: ${recibe} recibió USD ${monto}`,
      detalle:{concepto:"movimiento",fecha,recibe,monto}
    };
    const{data,error}=await supabase.from("notas_cliente").insert([payload]).select().single();
    if(error){toast.error("No se pudo registrar el movimiento de caja");return;}
    setCajaMovimientos(prev=>[data||{...payload,id:`tmp-caja-${Date.now()}`,created_at:new Date().toISOString()},...prev.filter(m=>!eliminadosFecha.some(x=>x.id===m.id))]);
    setCajaForm(prev=>({...prev,monto:""}));
    await logH(user?.email,"registró movimiento de caja","Caja diaria",data?.id||null,{nombre:"Caja diaria",fecha,recibe,monto});
    toast.success("Movimiento de caja registrado");
  }
  async function marcarCajaNeteada(fecha,saldo){
    const saldoReal=Number(saldo||0);
    const texto=saldoReal>0?`Cristian saldó USD ${Math.abs(saldoReal)} con Bahiano`:saldoReal<0?`Bahiano saldó USD ${Math.abs(saldoReal)} con Cristian`:"Caja neteada";
    const payload={
      cliente_id:null,
      usuario_email:user?.email||"—",
      tipo:"caja",
      contenido:`Caja diaria neteada: ${texto}`,
      detalle:{concepto:"neteada",fecha:dateOnly(fecha)||toISODate(getToday()),saldo_cancelado:saldoReal}
    };
    const{data,error}=await supabase.from("notas_cliente").insert([payload]).select().single();
    if(error){toast.error("No se pudo marcar la caja como neteada");return;}
    setCajaMovimientos(prev=>[data||{...payload,id:`tmp-caja-${Date.now()}`,created_at:new Date().toISOString()},...prev]);
    await logH(user?.email,"marcó caja neteada","Caja diaria",data?.id||null,{nombre:"Caja diaria",fecha:payload.detalle.fecha,saldo_cancelado:saldoReal});
    toast.success("Caja marcada como neteada");
  }
  async function eliminarMovimientoCaja(id){
    const mov=(cajaBaseMovs||cajaMovimientos||[]).find(m=>String(m.id)===String(id));
    if(!mov){toast.error("No se encontró el movimiento");return;}
    const d=mov.detalle||{};
    const esVirtual=!!mov.virtual||String(id).startsWith("auto-")||String(id).startsWith("tmp-");

    async function ocultarMovimiento(){
      const payload={
        cliente_id:null,
        usuario_email:user?.email||"—",
        tipo:"caja",
        contenido:`Movimiento de caja eliminado: ${d.recibe||mov.recibe||"—"} USD ${safeNum(d.monto||mov.monto)}`,
        detalle:{
          concepto:"movimiento_oculto",
          target_id:String(id),
          fecha:dateOnly(d.fecha||mov.fecha),
          recibe:d.recibe||mov.recibe||"",
          monto:safeNum(d.monto||mov.monto),
          nombre:d.nombre||"",
          cliente_id:d.cliente_id||mov.cliente_id||null,
          ingreso_id:d.ingreso_id||null,
          origen:d.origen||"eliminado_manual"
        }
      };
      const{data,error}=await supabase.from("notas_cliente").insert([payload]).select().single();
      if(error){toast.error("No se pudo eliminar el movimiento");return false;}
      setCajaMovimientos(prev=>[data||{...payload,id:`tmp-caja-oculto-${Date.now()}`,created_at:new Date().toISOString()},...prev.filter(m=>String(m.id)!==String(id))]);
      return true;
    }

    if(esVirtual){
      const ok=await ocultarMovimiento();
      if(!ok)return;
    }else{
      const{error}=await supabase.from("notas_cliente").delete().eq("id",id);
      if(error){
        const ok=await ocultarMovimiento();
        if(!ok)return;
      }else{
        setCajaMovimientos(prev=>prev.filter(m=>String(m.id)!==String(id)));
      }
    }

    await logH(user?.email,"eliminó movimiento de caja","Caja diaria",id,{nombre:"Caja diaria",fecha:d.fecha||mov.fecha,recibe:d.recibe||mov.recibe,monto:d.monto||mov.monto,concepto:d.concepto||mov.concepto||"movimiento"});
    toast.success("Movimiento eliminado");
  }

  async function eliminarDiaCaja(fecha){
    const f=dateOnly(fecha)||toISODate(getToday());
    const delDia=(cajaMovimientos||[]).filter(m=>dateOnly(m.detalle?.fecha)===f&&m.tipo==="caja"&&m.detalle?.concepto!=="dia_eliminado");
    const total=delDia.filter(m=>m.detalle?.concepto!=="neteada").reduce((a,m)=>a+safeNum(m.detalle?.monto),0);
    const payload={
      cliente_id:null,
      usuario_email:user?.email||"—",
      tipo:"caja",
      contenido:`Día de caja eliminado del calendario: ${formatDate(f)}`,
      detalle:{concepto:"dia_eliminado",fecha:f,total,cantidad:delDia.length}
    };
    const{data,error}=await supabase.from("notas_cliente").insert([payload]).select().single();
    if(error){toast.error("No se pudo quitar el día de caja");return;}
    setCajaMovimientos(prev=>[data||{...payload,id:`tmp-caja-${Date.now()}`,created_at:new Date().toISOString()},...prev]);
    await logH(user?.email,"eliminó día de caja del calendario","Caja diaria",data?.id||null,{nombre:"Caja diaria",fecha:f,cantidad:delDia.length,total});
    toast.success("Día eliminado del calendario de caja");
  }

  async function restaurarDiaCaja(fecha){
    const f=dateOnly(fecha)||toISODate(getToday());
    const ids=(cajaMovimientos||[]).filter(m=>dateOnly(m.detalle?.fecha)===f&&m.tipo==="caja"&&m.detalle?.concepto==="dia_eliminado").map(m=>m.id).filter(Boolean);
    const reales=ids.filter(id=>!String(id).startsWith("tmp-"));
    if(reales.length){
      const{error}=await supabase.from("notas_cliente").delete().in("id",reales);
      if(error){toast.error("No se pudo restaurar el día");return;}
    }
    setCajaMovimientos(prev=>prev.filter(m=>!ids.includes(m.id)));
    await logH(user?.email,"restauró día de caja","Caja diaria",null,{nombre:"Caja diaria",fecha:f});
    toast.success("Día restaurado en calendario de caja");
  }

  async function deshacerCajaNeteada(ids=[]){
    const reales=(ids||[]).filter(Boolean).filter(id=>!String(id).startsWith("tmp-"));
    if(reales.length){
      const{error}=await supabase.from("notas_cliente").delete().in("id",reales);
      if(error){toast.error("No se pudo deshacer el neteo");return;}
    }
    setCajaMovimientos(prev=>prev.filter(m=>!ids.includes(m.id)));
    await logH(user?.email,"deshizo caja neteada","Caja diaria",null,{nombre:"Caja diaria",cantidad:ids?.length||0});
    toast.success("Caja neteada deshecha");
  }

  async function actualizarVendedor(id,vendedor){
    const transferido=!ventaPendienteTransferencia(vendedor);
    const{error}=await supabase.from("clientes").update({vendedor,transferido}).eq("id",id);
    if(error){toast.error("No se pudo actualizar");return;}
    setClientes(prev=>prev.map(c=>c.id===id?{...c,vendedor,transferido}:c));
    const c=clientes.find(cl=>cl.id===id);
    const pendienteVenta=ventaPendienteTransferencia(vendedor);
    await logH(user?.email,"actualizó quién recibió la venta","cliente",id,{nombre:c?.nombre,recibe:vendedor||"Cristian",pendiente_transferencia:pendienteVenta});
    await logNC(id,user?.email,"pago",`Recibe la venta: ${vendedor||"Cristian"}${pendienteVenta?" · Pendiente de transferencia a Cristian":""}`,{recibe:vendedor||"Cristian",pendiente_transferencia:pendienteVenta});
  }
  const today=getToday();
  const curMK=monthKey(toISODate(today));
  const[graphMonth,setGraphMonth]=useState(curMK);
  const prevMD=new Date(today.getFullYear(),today.getMonth()-1,1);
  const curMI=useMemo(()=>ingresos.filter(i=>{const d=parseISODate(i.fecha_pago);return d&&d.getFullYear()===today.getFullYear()&&d.getMonth()===today.getMonth();}),[ingresos]);
  const prevMI=useMemo(()=>ingresos.filter(i=>{const d=parseISODate(i.fecha_pago);return d&&d.getFullYear()===prevMD.getFullYear()&&d.getMonth()===prevMD.getMonth();}),[ingresos]);
  const ingMes=curMI.reduce((a,i)=>a+safeNum(i.monto),0);
  const ingMesAnt=prevMI.reduce((a,i)=>a+safeNum(i.monto),0);
  const trendMes=ingMesAnt>0?Math.round(((ingMes-ingMesAnt)/ingMesAnt)*100):null;
  const dashStats=useMemo(()=>({
    ingMes,
    ventasMes:curMI.length,
    ventasOmaha:curMI.filter(i=>isOmaha(i.servicio)).length,
    ventasQubits:curMI.filter(i=>normalizeServicio(i.servicio)==="qubits").length,
    bkMes:buildBreakdown(curMI),
    // Total histórico calculado igual que el resumen mensual: marzo 2026 en adelante.
    bkTotal:buildBreakdown(ingresosDesdeMarzo)
  }),[ingresosDesdeMarzo,curMI,ingMes]);

  const graphMonthDate=useMemo(()=>{const[y,m]=String(graphMonth||curMK).split("-").map(Number);return new Date(y||today.getFullYear(),(m||today.getMonth()+1)-1,1);},[graphMonth,curMK,today]);
  const graphPrevMonth=useMemo(()=>monthKey(toISODate(new Date(graphMonthDate.getFullYear(),graphMonthDate.getMonth()-1,1))),[graphMonthDate]);
  const graphMI=useMemo(()=>ingresos.filter(i=>i.fecha_pago&&monthKey(i.fecha_pago)===(graphMonth||curMK)),[ingresos,graphMonth,curMK]);
  const graphPrevMI=useMemo(()=>ingresos.filter(i=>i.fecha_pago&&monthKey(i.fecha_pago)===graphPrevMonth),[ingresos,graphPrevMonth]);
  const graphIngMes=graphMI.reduce((a,i)=>a+safeNum(i.monto),0);
  const graphIngMesAnt=graphPrevMI.reduce((a,i)=>a+safeNum(i.monto),0);
  const graphTrendMes=graphIngMesAnt>0?Math.round(((graphIngMes-graphIngMesAnt)/graphIngMesAnt)*100):null;
  const graphDias=graphMonth===curMK?today.getDate():new Date(graphMonthDate.getFullYear(),graphMonthDate.getMonth()+1,0).getDate();
  const graphVentaPromedioDia=graphDias>0?Math.round((graphMI.length/graphDias)*100)/100:0;
  const graphStats=useMemo(()=>({
    ingMes:graphIngMes,
    ventasMes:graphMI.length,
    ventasOmaha:graphMI.filter(i=>isOmaha(i.servicio)).length,
    ventasQubits:graphMI.filter(i=>normalizeServicio(i.servicio)==="qubits").length,
    bkMes:buildBreakdown(graphMI),
    bkTotal:buildBreakdown(ingresosDesdeMarzo),
    metodosMes:buildMetodoPagoBreakdown(graphMI),
    altasRenovaciones:buildAltasRenovacionesMensual(ingresosDesdeMarzo)
  }),[graphIngMes,graphMI,ingresosDesdeMarzo]);

  // Promedio real de ventas/pagos por día del mes actual.
  // Cuenta todos los ingresos registrados, no solo clientes nuevos.
  const ventaPromedioDia=useMemo(()=>{
    const diasTranscurridos=today.getDate();
    if(diasTranscurridos===0)return 0;
    const promedio=curMI.length/diasTranscurridos;
    return Math.round(promedio*100)/100;
  },[curMI,today]);
  const resumenMensual=useMemo(()=>{
    const map=new Map();
    ingresosDesdeMarzo.forEach(i=>{
      if(!i.fecha_pago)return;
      const key=monthKey(i.fecha_pago);
      if(!map.has(key))map.set(key,{key,mensual:0,anual:0,clases:0,publicidad:0,omaha_gold:0,omaha_platinum:0,qubits:0,total:0,vM:0,vA:0,vC:0,vP:0,vG:0,vO:0,vQ:0});
      const r=map.get(key);const m=Number(i.monto||0);
      const servicio=normalizeServicio(i.servicio);
      if(servicio==="mensual"){r.mensual+=m;r.vM++;}
      else if(servicio==="anual"){r.anual+=m;r.vA++;}
      else if(servicio==="clases"){r.clases+=m;r.vC++;}
      else if(servicio==="publicidad"){r.publicidad+=m;r.vP++;}
      else if(servicio==="omaha_gold"){r.omaha_gold+=m;r.vG++;}
      else if(servicio==="omaha_platinum"){r.omaha_platinum+=m;r.vO++;}
      else if(servicio==="qubits"){r.qubits+=m;r.vQ++;}
      r.total+=m;
    });
    return Array.from(map.values()).sort((a,b)=>a.key.localeCompare(b.key));
  },[ingresosDesdeMarzo]);
  const resumenConTrend=useMemo(()=>resumenMensual.map((r,i)=>{
    const prev=resumenMensual[i-1];
    const trend=prev&&prev.total>0?Math.round(((r.total-prev.total)/prev.total)*100):null;
    return{...r,trend};
  }),[resumenMensual]);
  const maxTotal=resumenMensual.length?Math.max(...resumenMensual.map(r=>r.total)):1;
  const semanaActualKey=weekKeyFromDate(today);
  const distribucionSemanal=useMemo(()=>{
    const map=new Map();
    function ensure(key){
      if(!map.has(key))map.set(key,{key,total:0,ventas:0,dias:new Map()});
      return map.get(key);
    }
    const clientesPorId=new Map(computed.map(c=>[String(c.id),c]));
    const notasPorCliente=new Map();
    (transferenciasRecibidas||[]).forEach(n=>{
      const cid=String(n.cliente_id||"");
      if(!cid)return;
      if(!notasPorCliente.has(cid))notasPorCliente.set(cid,[]);
      notasPorCliente.get(cid).push(n);
    });
    notasPorCliente.forEach(arr=>arr.sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||""))));

    function infoRecepcion(i){
      const cliente=i.cliente_id?clientesPorId.get(String(i.cliente_id)):null;
      const info=recepcionActualDesdeIngreso(i);
      const receptor=String(info.recibe||i.vendedor||i.recibe||i.recibio_venta||i.recibe_venta||cliente?.vendedor||"").trim();

      // Regla correcta semanal:
      // - Cristian/Bahiano cuentan SIEMPRE por fecha de pago del ingreso.
      // - No depende de caja neteada.
      // - No depende del estado actual del cliente, porque el cliente puede haber cambiado después.
      // - Solo Luigi queda fuera hasta marcar recibido.
      if(!ventaPendienteTransferencia(receptor)){
        return{recibido:true,fecha:i.fecha_pago};
      }

      // Para Luigi, buscar la recepción real. Primero por ingreso_id; después fallback legacy.
      const notas=notasPorCliente.get(String(i.cliente_id||""))||[];
      const monto=safeNum(i.monto);
      const ingresoId=String(i.id||"");
      const nota=(transferenciasRecibidas||[]).find(n=>String(n.detalle?.ingreso_id||"")===ingresoId)||notas.find(n=>{
        const d=n.detalle||{};
        const mismoVendedor=!d.vendedor||String(d.vendedor)===receptor;
        const mismoMonto=!d.monto||safeNum(d.monto)===monto;
        return mismoVendedor&&mismoMonto;
      })||null;

      if(nota){
        return{recibido:true,fecha:dateOnly(nota.detalle?.fecha_recepcion)||dateOnly(nota.detalle?.fecha)||nota.created_at||i.fecha_pago};
      }

      if(info.pendiente){
        return{recibido:false,fecha:null};
      }

      return{recibido:true,fecha:i.fecha_pago};
    }

    ingresosDesdeMarzo.forEach(i=>{
      if(!i.fecha_pago)return;
      const rec=infoRecepcion(i);
      if(!rec.recibido||!rec.fecha)return;
      const d=parseISODate(rec.fecha);
      if(!d)return;
      const key=weekKeyFromDate(d);
      const r=ensure(key);
      const monto=safeNum(i.monto);
      r.total+=monto;
      r.ventas+=1;
      const dayKey=toISODate(d);
      r.dias.set(dayKey,(r.dias.get(dayKey)||0)+monto);
    });

    // Completar semanas sin ingresos para que funcione como calendario y siempre se vea la semana actual.
    const keys=Array.from(map.keys()).sort();
    let start=keys.length?parseISODate(keys[0]):startOfWeekMonday(today);
    let end=keys.length?parseISODate(keys[keys.length-1]):startOfWeekMonday(today);
    const current=startOfWeekMonday(today);
    if(start>current)start=current;
    if(end<current)end=current;
    const cursor=new Date(start);
    while(cursor<=end){ensure(toISODate(cursor));cursor.setDate(cursor.getDate()+7);}
    return Array.from(map.values()).sort((a,b)=>b.key.localeCompare(a.key)).map(r=>({
      ...r,
      dias:Array.from({length:7},(_,idx)=>{const d=parseISODate(r.key);d.setDate(d.getDate()+idx);const k=toISODate(d);return{key:k,label:weekDayLabel(k),total:r.dias.get(k)||0};})
    }));
  },[ingresosDesdeMarzo,computed,transferenciasRecibidas,today]);
  const semanaActual=useMemo(()=>distribucionSemanal.find(w=>w.key===semanaActualKey),[distribucionSemanal,semanaActualKey]);
  const maxSemanaTotal=distribucionSemanal.length?Math.max(...distribucionSemanal.map(w=>w.total),1):1;
  useEffect(()=>{
    if(activeView==="semanal")setTimeout(()=>semanaActualRef.current?.scrollIntoView({behavior:"smooth",block:"center"}),80);
  },[activeView,semanaActualKey]);
  const cajaBaseMovs=useMemo(()=>{
    const realesRaw=(cajaMovimientos||[]).map(m=>{
      const d=m.detalle||{};
      const concepto=d.concepto||"movimiento";
      const fecha=dateOnly(d.fecha)||dateOnly(m.created_at)||toISODate(getToday());
      const recibe=String(d.recibe||"");
      const monto=safeNum(d.monto);
      const saldoCancelado=safeNum(d.saldo_cancelado);
      return{...m,concepto,fecha,recibe,monto,saldoCancelado};
    }).filter(m=>m.fecha);

    const movimientosOcultos=realesRaw.filter(m=>m.concepto==="movimiento_oculto"||m.concepto==="movimiento_eliminado");
    const estaOculto=m=>movimientosOcultos.some(o=>{
      const d=o.detalle||{};
      // Regla estable: una eliminación de Caja solo puede ocultar el movimiento exacto
      // o el ingreso exacto. Nunca ocultamos por cliente+fecha+monto/nombre porque eso
      // rompe el caso real: mismo alumno, mismo día, mismo monto, varios ingresos distintos
      // (Luigi pendiente + renovación a Cristian/Bahiano).
      if(d.target_id&&String(d.target_id)===String(m.id))return true;
      const dIngreso=String(d.ingreso_id||"");
      const mIngreso=String(m.detalle?.ingreso_id||"");
      if(dIngreso&&mIngreso&&dIngreso===mIngreso)return true;
      return false;
    });

    const reales=realesRaw.filter(m=>m.concepto!=="movimiento_oculto"&&m.concepto!=="movimiento_eliminado"&&!estaOculto(m));

    // Respaldo fuerte: la Caja se arma por ingreso_id.
    // Cada venta/renovación es independiente, aunque sea la misma persona, mismo día y mismo monto.
    // Si el ingreso fue directo a Cristian/Bahiano, entra por fecha_pago.
    // Si fue de Luigi, entra recién cuando existe una transferencia recibida y con fecha de recepción.
    const movimientosReales=reales.filter(m=>m.concepto==="movimiento");
    // Deduplicación segura: solo por ingreso_id cuando existe.
    // No deduplicar por cliente+fecha+monto porque rompe renovaciones repetidas del mismo día
    // y el flujo Luigi pendiente + renovación directa.
    const realPorIngreso=new Set(movimientosReales.map(m=>String(m.detalle?.ingreso_id||"")).filter(Boolean));
    const realSinIngreso=new Set(movimientosReales
      .filter(m=>!String(m.detalle?.ingreso_id||""))
      .map(m=>`${dateOnly(m.fecha)}|${m.recibe}|${safeNum(m.monto)}|${String(m.detalle?.cliente_id||m.cliente_id||"")}|${normCajaText(m.detalle?.nombre||"")}`));

    const transferenciasPorIngreso=new Map();
    (transferenciasRecibidas||[]).forEach(n=>{
      const d=n.detalle||{};
      const ingresoId=String(d.ingreso_id||"");
      if(!ingresoId)return;
      const recibe=cajaRecibeDirecto(d.recibe_final);
      const fecha=dateOnly(d.fecha_recepcion)||dateOnly(n.created_at)||toISODate(getToday());
      if(!recibe)return;
      transferenciasPorIngreso.set(ingresoId,{recibe,fecha,nombre:(n.contenido||"").replace(/^.*Venta:\s*/i,"").split("·")[0]||"",nota:n});
    });

    const porCliente=Object.fromEntries((computed||[]).map(c=>[String(c.id),c]));
    const virtuales=(ingresos||[]).map(i=>{
      const c=porCliente[String(i.cliente_id)]||{};
      const info=infoCajaDesdeIngreso(i,transferenciasPorIngreso);
      if(!info)return null;
      const fecha=dateOnly(info.fecha)||dateOnly(i.fecha_pago)||dateOnly(i.created_at)||toISODate(getToday());
      if(!cajaFechaHabilitada(fecha))return null;
      const monto=safeNum(i.monto);
      if(monto<=0)return null;
      const nombre=i.cliente_nombre||c.nombre||info.nombre||"";
      const ingresoId=String(i.id||"");
      const keySinIngreso=`${fecha}|${info.recibe}|${monto}|${String(i.cliente_id||"")}|${normCajaText(nombre)}`;
      if(ingresoId&&realPorIngreso.has(ingresoId))return null;
      if(!ingresoId&&realSinIngreso.has(keySinIngreso))return null;
      return{
        id:`auto-ingreso-${ingresoId||fecha}-${fecha}-${info.recibe}-${String(i.cliente_id||"")}`,
        tipo:"caja",
        created_at:i.created_at||`${fecha}T12:00:00`,
        detalle:{concepto:"movimiento",origen:info.origen,fecha,recibe:info.recibe,monto,nombre,cliente_id:i.cliente_id||null,ingreso_id:i.id||null},
        concepto:"movimiento",fecha,recibe:info.recibe,monto,saldoCancelado:0,
        virtual:true
      };
    }).filter(Boolean).filter(m=>!estaOculto(m));

    const transferenciasVirtuales=(transferenciasRecibidas||[]).map(n=>{
      const d=n.detalle||{};
      const fecha=dateOnly(d.fecha_recepcion)||dateOnly(n.created_at)||toISODate(getToday());
      const quien=cajaRecibeDirecto(d.recibe_final);
      const monto=safeNum(d.monto);
      const ingresoId=String(d.ingreso_id||"");
      const clienteId=String(n.cliente_id||d.cliente_id||"");
      if(!cajaFechaHabilitada(fecha)||!quien||monto<=0)return null;
      // Si el ingreso existe, el respaldo por ingresos ya genera este movimiento.
      // Solo usamos este respaldo para transferencias viejas sin ingreso_id.
      if(ingresoId&&(ingresos||[]).some(i=>String(i.id)===ingresoId))return null;
      const keySinIngreso=`${fecha}|${quien}|${monto}|${clienteId}|${normCajaText((n.contenido||"").replace(/^.*Venta:\s*/i,"").split("·")[0]||"")}`;
      if(realSinIngreso.has(keySinIngreso))return null;
      return{
        id:`auto-transferencia-${n.id||fecha}-${clienteId}`,
        tipo:"caja",
        created_at:n.created_at||`${fecha}T12:00:00`,
        detalle:{concepto:"movimiento",origen:"transferencia recibida",fecha,recibe:quien,monto,nombre:(n.contenido||"").replace(/^.*Venta:\s*/i,"").split("·")[0]||"",cliente_id:clienteId||null,ingreso_id:ingresoId||null},
        concepto:"movimiento",fecha,recibe:quien,monto,saldoCancelado:0,
        virtual:true
      };
    }).filter(Boolean).filter(m=>!estaOculto(m));
    return [...reales,...virtuales,...transferenciasVirtuales];
  },[cajaMovimientos,ingresos,computed,transferenciasRecibidas]);
  const cajaDiasEliminados=useMemo(()=>{
    const byFecha={};
    cajaBaseMovs.forEach(m=>{
      const f=m.fecha;
      if(!f)return;
      const ts=new Date(m.created_at||0).getTime()||0;
      if(!byFecha[f])byFecha[f]={ultimoEliminado:0,ultimoMovimiento:0};
      if(m.concepto==="dia_eliminado")byFecha[f].ultimoEliminado=Math.max(byFecha[f].ultimoEliminado,ts);
      if(m.concepto!=="dia_eliminado")byFecha[f].ultimoMovimiento=Math.max(byFecha[f].ultimoMovimiento,ts);
    });
    return Object.entries(byFecha)
      .filter(([,v])=>v.ultimoEliminado>0&&v.ultimoEliminado>=v.ultimoMovimiento)
      .map(([f])=>f)
      .sort((a,b)=>b.localeCompare(a));
  },[cajaBaseMovs]);
  const cajaDiaria=useMemo(()=>{
    const eliminados=new Set(cajaDiasEliminados);
    const movs=cajaBaseMovs.filter(m=>m.concepto!=="dia_eliminado"&&!eliminados.has(m.fecha));
    const keys=new Set(movs.map(m=>m.fecha));
    if(!eliminados.has(toISODate(getToday())))keys.add(toISODate(getToday()));
    const sortedKeys=Array.from(keys).sort();
    let saldo=0;
    const rows=[];
    sortedKeys.forEach(key=>{
      const delDia=movs.filter(m=>m.fecha===key);
      const eventos=delDia.slice().sort((a,b)=>{
        const ta=new Date(a.created_at||`${a.fecha}T00:00:00`).getTime()||0;
        const tb=new Date(b.created_at||`${b.fecha}T00:00:00`).getTime()||0;
        if(ta!==tb)return ta-tb;
        return String(a.id||"").localeCompare(String(b.id||""));
      });
      const movimientos=delDia.filter(m=>m.concepto!=="neteada");
      const neteos=delDia.filter(m=>m.concepto==="neteada");
      const saldoInicialReal=saldo;

      let saldoActual=saldo;
      let movimientosTramo=[];
      let huboNeteoEnElDia=false;

      eventos.forEach(ev=>{
        if(ev.concepto==="neteada"){
          // El neteo cierra TODO lo anterior hasta ese instante:
          // días previos + movimientos previos del mismo día.
          saldoActual=saldoActual-safeNum(ev.saldoCancelado);
          if(Math.abs(saldoActual)<0.01)saldoActual=0;
          huboNeteoEnElDia=true;
          movimientosTramo=[];
          return;
        }
        if(ev.concepto==="movimiento"){
          const delta=ev.recibe==="Cristian"?safeNum(ev.monto)/2:ev.recibe==="Bahiano"?-(safeNum(ev.monto)/2):0;
          saldoActual+=delta;
          movimientosTramo.push(ev);
        }
      });

      // Si la caja se reabre el mismo día después de un neteo, el cálculo visible
      // empieza desde cero y solo toma lo nuevo posterior al último neteo.
      const movimientosCalculo=huboNeteoEnElDia?movimientosTramo:movimientos;
      const cristian=movimientosCalculo.filter(m=>m.recibe==="Cristian").reduce((a,m)=>a+safeNum(m.monto),0);
      const bahiano=movimientosCalculo.filter(m=>m.recibe==="Bahiano").reduce((a,m)=>a+safeNum(m.monto),0);
      const total=cristian+bahiano;
      const saldoInicial=huboNeteoEnElDia?0:saldoInicialReal;
      const saldoDia=cristian-(total/2);
      const saldoAntesNeteo=saldoInicial+saldoDia;
      const saldoCancelado=neteos.reduce((a,m)=>a+safeNum(m.saldoCancelado),0);
      const saldoFinal=saldoActual;
      const neteado=neteos.length>0&&Math.abs(saldoFinal)<0.01;
      rows.push({key,cristian,bahiano,total,saldoInicial,saldoDia,saldoAntesNeteo,saldoCancelado,saldoFinal,neteado,cerradoPorNeteoPosterior:false,reabiertaDespuesDeNeteo:huboNeteoEnElDia&&Math.abs(saldoFinal)>0.01,movimientos,neteos,registros:delDia});
      saldo=saldoFinal;
    });

    // Cualquier neteo posterior cierra TODO lo anterior visualmente.
    // Si el 11/8 queda cerrado por el neteo del 12/8 o 13/8,
    // entonces el 10/8 también queda cerrado: ese arrastre ya fue absorbido.
    const ultimoNeteoIdx=rows.reduce((acc,r,idx)=>(r.neteos||[]).length>0?idx:acc,-1);
    if(ultimoNeteoIdx>0){
      for(let j=0;j<ultimoNeteoIdx;j++){
        if(Math.abs(rows[j].saldoFinal)>0.01){
          rows[j].cerradoPorNeteoPosterior=true;
        }
      }
    }

    return rows.sort((a,b)=>b.key.localeCompare(a.key));
  },[cajaBaseMovs,cajaDiasEliminados]);
  const cajaHoy=useMemo(()=>cajaDiaria.find(r=>r.key===toISODate(getToday())),[cajaDiaria]);
  const cajaSaldoActual=cajaDiaria.length?cajaDiaria[0].saldoFinal:0;
  function cajaTextoSaldo(saldo){
    const v=Number(saldo||0);
    if(Math.abs(v)<0.01)return"Caja neteada";
    return v>0?`Cristian debe enviar USD ${Math.abs(v)} a Bahiano`:`Bahiano debe enviar USD ${Math.abs(v)} a Cristian`;
  }

  const tasaRenovacion=useMemo(()=>{
    const r=calcularTasaRenovacionMensual(ingresos,curMK);
    return r.tasa==null?null:Math.round(r.tasa*10)/10;
  },[ingresos,curMK]);
  const tasaRenovacionGraph=useMemo(()=>{
    const r=calcularTasaRenovacionMensual(ingresos,graphMonth||curMK);
    return r.tasa==null?null:Math.round(r.tasa*10)/10;
  },[ingresos,graphMonth,curMK]);
  const ingFiltrados=useMemo(()=>ingresos.filter(i=>{
    if(!i.fecha_pago)return true;
    if(ingDesde&&i.fecha_pago<ingDesde)return false;
    if(ingHasta&&i.fecha_pago>ingHasta)return false;
    return true;
  }),[ingresos,ingDesde,ingHasta]);
  const nuevosEsteMes=useMemo(()=>{
    const mk=monthKey(toISODate(today));
    return new Set(ingresos.filter(i=>i.cliente_id!=null&&i.fecha_pago&&monthKey(i.fecha_pago)===mk&&ingresos.filter(j=>j.cliente_id===i.cliente_id).length===1).map(i=>i.cliente_id));
  },[ingresos]);

  const basePag=usePagination(filtered,PAGE.base);
  const vencPag=usePagination(vencimientos,PAGE.venc);
  const deudPag=usePagination(deudores,PAGE.deud);
  const clasPag=usePagination(clasesList,PAGE.clases);
  const ingPag=usePagination(ingFiltrados,PAGE.ing);
  const cajaPag=usePagination(cajaDiaria,PAGE.caja);
  const cHoyPag=usePagination(vencimientosCriticos.hoy,PAGE.crit);
  const cGrPag=usePagination(vencimientosCriticos.gracia,PAGE.crit);
  const cVePag=usePagination(vencimientosCriticos.vencidos,PAGE.crit);
  useEffect(()=>{basePag.setPage(1);},[busqueda,filtro,grupoMembresia]);

  // ── Métricas mensuales persistidas ───────────────────────────────────────
  const [metricasGuardadas,setMetricasGuardadas]=useState([]);

  useEffect(()=>{
    supabase.from("metricas_mensuales").select("*").order("mes",{ascending:true})
      .then(({data})=>{if(data)setMetricasGuardadas(data);});
  },[]);

  // Guardar métricas del mes anterior automáticamente si no están guardadas
  useEffect(()=>{
    if(!ingresos.length||!computed.length)return;
    const mesAnteriorKey=monthKey(toISODate(prevMD));
    const yaGuardado=metricasGuardadas.some(m=>m.mes===mesAnteriorKey);
    if(yaGuardado)return;

    // Calcular métricas del mes anterior
    const ingMesAnt=ingresos.filter(i=>i.fecha_pago&&monthKey(i.fecha_pago)===mesAnteriorKey);
    if(ingMesAnt.length===0)return; // sin datos, no guardar

    const totalIngMesAnt=ingMesAnt.reduce((a,i)=>a+safeNum(i.monto),0);
    const diasMesAnt=new Date(prevMD.getFullYear(),prevMD.getMonth()+1,0).getDate();

    // Nuevos clientes mes anterior
    const nuevosMesAnt=ingMesAnt.filter(i=>{
      if(normalizeServicio(i.servicio)!=="mensual"&&normalizeServicio(i.servicio)!=="anual")return false;
      const ant=ingresos.filter(j=>j.cliente_id===i.cliente_id&&j.fecha_pago<i.fecha_pago);
      return ant.length===0;
    });
    const vpdMesAnt=diasMesAnt>0?Math.round((nuevosMesAnt.length/diasMesAnt)*100)/100:0;

    // Tasa de renovación mes anterior
    const mesDosAtras=new Date(prevMD.getFullYear(),prevMD.getMonth()-1,1);
    const mesDosAtrasKey=monthKey(toISODate(mesDosAtras));
    const vcMesAnt=computed.filter(c=>c.vencimiento&&monthKey(c.vencimiento)===mesDosAtrasKey);
    let tasaMesAnt=null;
    if(vcMesAnt.length>0){
      const rnMesAnt=vcMesAnt.filter(c=>ingMesAnt.some(i=>i.cliente_id===c.id));
      tasaMesAnt=Math.round((rnMesAnt.length/vcMesAnt.length)*100);
    }

    const totalClientesMesAnt=computed.length;

    supabase.from("metricas_mensuales").upsert([{
      mes:mesAnteriorKey,
      tasa_renovacion:tasaMesAnt,
      nuevos_clientes:nuevosMesAnt.length,
      total_ingresos:totalIngMesAnt,
      total_clientes:totalClientesMesAnt,
      ventas_por_dia:vpdMesAnt,
    }],{onConflict:"mes"}).then(({error})=>{
      if(!error){
        setMetricasGuardadas(prev=>[...prev.filter(m=>m.mes!==mesAnteriorKey),{mes:mesAnteriorKey,tasa_renovacion:tasaMesAnt,nuevos_clientes:nuevosMesAnt.length,total_ingresos:totalIngMesAnt,total_clientes:totalClientesMesAnt,ventas_por_dia:vpdMesAnt}]);
      }
    });
  },[ingresos,computed,metricasGuardadas]);

  // ── Login ─────────────────────────────────────────────────────────────────
  if(!user){
    return(
      <>
        <ToastContainer toasts={toast.toasts} remove={toast.remove}/>
        <div style={{display:"flex",minHeight:"100vh",alignItems:"center",justifyContent:"center",background:"linear-gradient(180deg,#05070b 0%,#090d14 48%,#05070b 100%)",padding:24}}>
          <div style={{width:430,background:"rgba(13,18,27,.96)",borderRadius:24,padding:40,border:"1px solid #273244",boxShadow:"0 32px 86px rgba(0,0,0,.48)"}}>
            <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:32}}>
              <img src={LOGO_SRC} alt="Logo" style={{width:50,height:50,objectFit:"contain",filter:"drop-shadow(0 10px 22px rgba(212,162,58,.22))"}} onError={e=>{e.target.style.display="none";}}/>
              <div>
                <div style={{fontSize:23,fontWeight:900,color:"#f8fafc",letterSpacing:"-0.025em"}}>Seminario Cripto</div>
                <div style={{fontSize:13,color:"#b7c2d3",marginTop:2}}>Sistema de gestión interno</div>
              </div>
            </div>
            <div style={{marginBottom:14}}>
              <label style={{display:"block",fontSize:11,fontWeight:800,color:"#d4a23a",marginBottom:5,letterSpacing:"0.08em",textTransform:"uppercase"}}>Email</label>
              <input placeholder="correo@ejemplo.com" value={emailLogin} onChange={e=>setEmailLogin(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()}
                style={{width:"100%",padding:"12px 14px",borderRadius:12,border:"1px solid #2c394d",fontSize:14,outline:"none",boxSizing:"border-box",background:"#090d14",color:"#f8fafc",boxShadow:"0 1px 2px rgba(0,0,0,.22)"}}/>
            </div>
            <div style={{position:"relative",marginBottom:22}}>
              <label style={{display:"block",fontSize:11,fontWeight:800,color:"#d4a23a",marginBottom:5,letterSpacing:"0.08em",textTransform:"uppercase"}}>Contraseña</label>
              <input type={showPwd?"text":"password"} placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()}
                style={{width:"100%",padding:"12px 44px 12px 14px",borderRadius:12,border:"1px solid #2c394d",fontSize:14,outline:"none",boxSizing:"border-box",background:"#090d14",color:"#f8fafc",boxShadow:"0 1px 2px rgba(0,0,0,.22)"}}/>
              <span onClick={()=>setShowPwd(!showPwd)} style={{position:"absolute",right:12,bottom:11,cursor:"pointer",color:"#b7c2d3",display:"flex",alignItems:"center"}}>
                {showPwd?(
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ):(
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </span>
            </div>
            <button onClick={login} style={{width:"100%",padding:"13px",borderRadius:12,border:"1px solid #d8b55f",cursor:"pointer",fontWeight:900,fontSize:15,background:"linear-gradient(180deg,#e0b64c 0%,#c8911f 100%)",color:"#0b0f17",boxShadow:"0 14px 28px rgba(212,162,58,.24)",appearance:"none"}}>
              Ingresar
            </button>
          </div>
        </div>
      </>
    );
  }

  // ── App ───────────────────────────────────────────────────────────────────
  return(
    <div className={dark?"sc-app-shell sc-dark":"sc-app-shell"} style={{minHeight:"100vh",background:dark?"linear-gradient(180deg,#05070b 0%,#090d14 48%,#05070b 100%)":"linear-gradient(180deg,#f8fafc 0%,#f3f6f9 42%,#edf2f7 100%)",color:t.text,fontFamily:"'Inter','Segoe UI',Arial,sans-serif",letterSpacing:"-0.005em"}}>
      <ToastContainer toasts={toast.toasts} remove={toast.remove}/>
      {confirm&&<ConfirmModal open={!!confirm} title={confirm.title} message={confirm.message} confirmLabel={confirm.label} danger={confirm.danger}
        onConfirm={()=>{
          const montoActual=confirm.montoRenovacion;
          const vendedorActual=vendedorRenovacion;
          const fechaActual=confirm.fechaRenovacion||toISODate(getToday());
          if(confirm.showRecibeFinal){
            const recibeFinal=confirm.recibeFinal;
            if(!["Cristian","Bahiano"].includes(recibeFinal)){toast.error("Elegí quién recibió la plata");return;}
            confirm.onConfirmFn?confirm.onConfirmFn(recibeFinal):confirm.onConfirm?.();
          }else{
            const metodoActual=confirm.metodoPago||"";
            if(confirm.showVendedor&&!metodoPagoValido(metodoActual)){toast.error("Falta el método de pago");return;}
            confirm.onConfirmFn?confirm.onConfirmFn(vendedorActual,montoActual,fechaActual,metodoActual):confirm.onConfirm();
          }
          setConfirm(null);setVendedorRenovacion("");
        }}
        onCancel={()=>{setConfirm(null);setVendedorRenovacion("");}} t={t}>
        {confirm.showVendedor&&(
          <div style={{display:"grid",gap:12,marginBottom:4}}>
            <div>
              <label style={{display:"block",fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:6}}>Monto recibido (USD)</label>
              <input type="number" value={confirm.montoRenovacion??confirm.montoDefault??""} 
                onChange={e=>setConfirm(prev=>({...prev,montoRenovacion:e.target.value}))}
                style={{width:"100%",padding:"10px 14px",borderRadius:10,border:`1px solid ${t.inputBorder}`,fontSize:14,outline:"none",background:t.inputBg,color:t.inputText}}
                placeholder={String(confirm.montoDefault||svcAmount("mensual"))}/>
            </div>
            <div>
              <label style={{display:"block",fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:6}}>Método de pago</label>
              <select value={metodoPagoValido(confirm.metodoPago)} onChange={e=>setConfirm(prev=>({...prev,metodoPago:e.target.value}))}
                style={{width:"100%",padding:"10px 14px",borderRadius:10,border:`1px solid ${t.inputBorder}`,fontSize:14,outline:"none",background:t.inputBg,color:t.inputText}}>
                <option value="">Seleccionar método</option>
                {METODOS_PAGO.map(m=><option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            {confirm.showFecha&&(
              <div>
                <label style={{display:"block",fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:6}}>Fecha de inicio</label>
                <input type="date" value={confirm.fechaRenovacion||toISODate(getToday())}
                  onChange={e=>setConfirm(prev=>({...prev,fechaRenovacion:e.target.value}))}
                  style={{width:"100%",padding:"10px 14px",borderRadius:10,border:`1px solid ${t.inputBorder}`,fontSize:14,outline:"none",background:t.inputBg,color:t.inputText,colorScheme:t.dark?"dark":"light",WebkitAppearance:t.dark?"none":undefined,appearance:t.dark?"none":undefined}}/>
              </div>
            )}
            <div>
              <label style={{display:"block",fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:6}}>¿Quién recibe la plata?</label>
              <select value={vendedorPermitido(vendedorRenovacion)} onChange={e=>setVendedorRenovacion(e.target.value)}
                style={{width:"100%",padding:"10px 14px",borderRadius:10,border:`1px solid ${t.inputBorder}`,fontSize:14,outline:"none",background:t.inputBg,color:t.inputText}}>
                <option value="">Cristian</option>
                <option value="Bahiano">Bahiano</option>
                <option value="Luigi">Luigi</option>
            <option value="Jeremy">Jeremy</option>
              </select>
            </div>
          </div>
        )}
        {confirm.showRecibeFinal&&(
          <div style={{display:"grid",gap:8,marginBottom:4}}>
            <label style={{display:"block",fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:2}}>¿Quién recibió la transferencia?</label>
            <select value={confirm.recibeFinal||""} onChange={e=>setConfirm(prev=>({...prev,recibeFinal:e.target.value}))}
              style={{width:"100%",padding:"10px 14px",borderRadius:10,border:`1px solid ${t.inputBorder}`,fontSize:14,outline:"none",background:t.inputBg,color:t.inputText}}>
              <option value="">Elegir...</option>
              <option value="Cristian">Cristian</option>
              <option value="Bahiano">Bahiano</option>
            </select>
          </div>
        )}
      </ConfirmModal>}
      {editIngreso&&<ConfirmModal open={!!editIngreso} title="Editar monto" message={`Actualizar monto de ${editIngreso.ingreso?.cliente_nombre||"este ingreso"}.`} confirmLabel="Guardar" onConfirm={()=>editarMontoIngreso(editIngreso.ingreso.id,editIngreso.monto)} onCancel={()=>setEditIngreso(null)} t={t}>
        <div style={{display:"grid",gap:8}}>
          <label style={{display:"block",fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:2}}>Monto real recibido (USD)</label>
          <input type="number" min="1" value={editIngreso.monto}
            onChange={e=>setEditIngreso(prev=>({...prev,monto:e.target.value}))}
            onKeyDown={e=>{if(e.key==="Enter")editarMontoIngreso(editIngreso.ingreso.id,editIngreso.monto);}}
            style={{width:"100%",padding:"10px 14px",borderRadius:10,border:`1px solid ${t.inputBorder}`,fontSize:14,outline:"none",background:t.inputBg,color:t.inputText}}
            autoFocus/>
          <div style={{fontSize:12,color:t.textMuted}}>Esto recalcula detalle, historial, ingresos del mes, totales, gráficos y pendientes si corresponde.</div>
        </div>
      </ConfirmModal>}
      {busquedaRapida&&<BusquedaRapida clientes={computed} onSelect={c=>setClienteDetalle(c)} onClose={()=>setBusquedaRapida(false)} t={t}/>}
      {clienteDetalle&&(
        <ClienteDetailModal cliente={(()=>{
          const c=clienteDetalle;
          if(!esConversionImpagoAnual(c))return c;
          const credito=calcularCreditoMensualPorImpago(c);
          return {...c,__requiereFixImpago:creditoImpagoEstaMal(c,credito),__fixImpago:cc=>repararCreditoImpagoConvertido(cc,{auto:false})};
        })()} ingresos={ingresos} allClientes={computed} userEmail={user?.email} onClose={()=>setClienteDetalle(null)}
          onAbrirRenovar={c=>{setClienteDetalle(null);abrirRenovar(c);}}
          onEliminar={c=>{setClienteDetalle(null);askConfirm("Eliminar cliente",`¿Confirmas que querés eliminar a ${c.nombre}? Esta acción no se puede deshacer.`,()=>eliminarClienteConfirmado(c),{danger:true,label:"Eliminar"});}}
          onNotaGuardada={()=>toast.success("Nota guardada")}
          onIngresoNotasGuardadas={(id,notas)=>setIngresos(prev=>prev.map(i=>String(i.id)===String(id)?{...i,notas}:i))}
          onEditarDeuda={c=>setDeudaCliente(c)}
          onSincronizarDrive={c=>sincronizarAccesoDrive("compartir",c.email,{origen:"manual_ficha",cliente_id:c.id,nombre:c.nombre,servicio:c.servicio},{showOk:true})}
          t={t}/>
      )}
      {pagoCliente&&<PagoModal cliente={pagoCliente} onClose={()=>setPagoCliente(null)} onConfirm={registrarPagoParcial} t={t}/>}
      {deudaCliente&&<DeudaModal cliente={deudaCliente} onClose={()=>setDeudaCliente(null)} onConfirm={actualizarDeudaCliente} t={t}/>}
      {showRenovar&&<ClienteForm title="Renovar cliente" subtitle="Actualizar plan y registrar nuevo ingreso" form={renovarForm} setForm={setRenovarForm} onGuardar={guardarRenovacion} onCancelar={()=>setShowRenovar(false)} guardando={renovando} isModal originalServicio={clientes.find(c=>String(c.id)===String(renovarForm.id))?.servicio} omahaEnabled={omahaStatus.enabled} t={t}/>}

      <div style={{maxWidth:1440,margin:"0 auto",padding:"30px 36px 52px"}} className="sc-pad">

        {/* ── Header ── */}
        <div className="sc-header sc-topbar" style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",marginBottom:30,flexWrap:"nowrap",padding:"14px 16px",borderRadius:18}}>
          <div style={{display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
            <img src={LOGO_SRC} alt="Logo" style={{width:46,height:46,objectFit:"contain",filter:dark?"drop-shadow(0 8px 18px rgba(0,0,0,.30))":"drop-shadow(0 8px 16px rgba(178,124,24,.14))"}} onError={e=>{e.target.style.display="none";}}/>
            <div>
              <h1 style={{margin:0,fontSize:22,fontWeight:950,color:t.text,letterSpacing:"-0.045em",lineHeight:1}}>Seminario Cripto</h1>
              <div className="sc-hide-mobile" style={{color:t.textMuted,fontSize:13,marginTop:5}}>Panel de gestión comercial y operativa</div>
            </div>
          </div>
          <div className="sc-nav" style={{display:"flex",gap:7,flexWrap:"nowrap",alignItems:"center",overflowX:"auto",paddingBottom:2,scrollbarWidth:"thin"}}>
            <button onClick={()=>setBusquedaRapida(true)} style={topNavBtn(false)}>Buscar</button>
            <button style={topNavBtn(activeView==="operativa")} onClick={()=>handleSetView("operativa")}>
              Operativa
              {totalCriticos>0&&<span style={{marginLeft:5,background:"#ef4444",color:"#fff",borderRadius:999,fontSize:10,fontWeight:800,padding:"1px 5px",verticalAlign:"middle"}}>{totalCriticos}</span>}
            </button>
            <button style={topNavBtn(activeView==="dashboard")} onClick={()=>handleSetView("dashboard")}>Dashboard</button>
            <button style={topNavBtn(activeView==="semanal")} onClick={()=>handleSetView("semanal")}>Semanal</button>
            <button style={topNavBtn(activeView==="caja")} onClick={()=>handleSetView("caja")}>Caja</button>
            <button style={topNavBtn(activeView==="graficos")} onClick={()=>handleSetView("graficos")}>Gráficos</button>
            <button style={topNavBtn(activeView==="vivos")} onClick={()=>handleSetView("vivos")}>Vivos</button>
            <button style={topNavBtn(activeView==="historial")} onClick={()=>handleSetView("historial")}>Historial</button>
            <button style={{...btn(false,true),padding:"8px 12px",fontSize:13,minHeight:40,whiteSpace:"nowrap"}} onClick={()=>setShowForm(!showForm)}>{showForm?"Cerrar":"+ Nuevo"}</button>
            <button onClick={()=>setDark(!dark)} title={dark?"Modo claro":"Modo oscuro"} style={{...topMiniBtn,minWidth:40,fontSize:14}}>
              {dark?"☀":"☾"}
            </button>
            <button onClick={logout} style={topMiniBtn}>Salir</button>
          </div>
        </div>

        {showForm&&(
          <div style={{marginBottom:24}}>
            <ClienteForm title={form.servicio==="qubits"?"Registrar venta Qubits":"Alta de cliente"} form={form} setForm={setForm} onGuardar={guardarCliente} onCancelar={()=>setShowForm(false)} guardando={guardando} omahaEnabled={omahaStatus.enabled} t={t}/>
          </div>
        )}

        {/* ── VIVOS ── */}
        {activeView==="vivos"&&<VivosView t={t} userEmail={user?.email} askConfirm={askConfirm}/>} 

        {/* ── HISTORIAL ── */}
        {activeView==="historial"&&<HistorialView t={t}/>}

        {/* ── SEMANAL ── */}
        {activeView==="semanal"&&(
          <div style={{display:"grid",gap:24}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
              <MetricCard title="Semana actual" value={semanaActual?money(semanaActual.total):"USD 0"} accent sub={weekLabelFromStart(semanaActualKey)} t={t}/>
              <MetricCard title="Ingresos recibidos" value={money(semanaActual?.total||0)} t={t}/>
              <MetricCard title="Pagos contabilizados" value={semanaActual?.ventas||0} t={t}/>
              <MetricCard title="Pendiente recepción" value={money(pendientesTransferencia.reduce((a,c)=>a+safeNum(c.monto),0))} t={t}/>
            </div>

            <div style={S.card}>
              <div className="sc-card-row" style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18,flexWrap:"wrap",gap:12}}>
                <div>
                  <h3 style={{margin:0,color:t.text,fontWeight:800,fontSize:18}}>Ingresos semanales</h3>
                  <div style={{fontSize:13,color:t.textMuted,marginTop:4}}>Total recibido por semana. Lo pendiente de recepción no cuenta hasta que marques recibido; ahí pasa a la semana de recepción.</div>
                </div>
              </div>

              {distribucionSemanal.length===0?(
                <div style={{padding:24,textAlign:"center",color:t.textMuted}}>Sin ingresos registrados.</div>
              ):(
                <div style={{display:"grid",gap:14}}>
                  {distribucionSemanal.map(w=>{
                    const actual=w.key===semanaActualKey;
                    const pct=Math.max(4,(w.total/maxSemanaTotal)*100);
                    return(
                      <div key={w.key} ref={actual?semanaActualRef:null} style={{padding:16,borderRadius:16,border:actual?`2px solid ${t.accent}`:`1px solid ${t.cardBorder}`,background:t.dark?"#0d121b":(actual?"#fffbeb":"#fff"),boxShadow:actual?"0 10px 32px rgba(245,158,11,0.20)":"none"}}>
                        <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start",flexWrap:"wrap"}}>
                          <div>
                            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                              <strong style={{color:t.text,fontSize:15}}>{weekLabelFromStart(w.key)}</strong>
                              {actual&&<span style={{background:t.accent,color:"#fff",borderRadius:999,fontSize:11,fontWeight:800,padding:"3px 9px"}}>ACTUAL</span>}
                            </div>
                            <div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{w.ventas} pago{w.ventas!==1?"s":""} recibido{w.ventas!==1?"s":""} · No incluye pendientes de recepción</div>
                          </div>
                          <div style={{fontSize:22,fontWeight:900,color:t.accent}}>USD {w.total}</div>
                        </div>
                        <div style={{height:8,background:t.barBg,borderRadius:999,overflow:"hidden",marginTop:12}}>
                          <div style={{width:`${pct}%`,height:"100%",background:t.accentGrad,borderRadius:999}}/>
                        </div>
                        <div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(82px,1fr))",gap:6,marginTop:12,overflowX:"auto"}}>
                          {w.dias.map(d=>(
                            <div key={d.key} style={{minWidth:82,padding:"7px 8px",borderRadius:10,background:t.dark?"#0b0f17":(d.total>0?"#eef7ff":"#f8f6f3"),border:`1px solid ${t.tdBorder}`}}>
                              <div style={{fontSize:10,color:t.textMuted,fontWeight:700}}>{d.label}</div>
                              <div style={{fontSize:12,fontWeight:900,color:d.total>0?t.text:t.textMuted}}>USD {d.total}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CAJA ── */}
        {activeView==="caja"&&(
          <div style={{display:"grid",gap:24}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
              <MetricCard title="Caja de hoy" value={money(cajaHoy?.total||0)} accent sub={formatDate(toISODate(getToday()))} t={t}/>
              <MetricCard title="Recibió Cristian" value={money(cajaHoy?.cristian||0)} t={t}/>
              <MetricCard title="Recibió Bahiano" value={money(cajaHoy?.bahiano||0)} t={t}/>
              <MetricCard title="Saldo actual" value={money(Math.abs(cajaSaldoActual))} sub={cajaTextoSaldo(cajaSaldoActual)} t={t}/>
            </div>

            <div style={S.card} ref={cajaRef}>
              <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:16}}>Calendario de caja</h3>
              {cajaDiaria.length===0?(
                <div style={{padding:24,textAlign:"center",color:t.textMuted}}>Todavía no hay movimientos de caja.</div>
              ):(
                <div style={{display:"grid",gap:12}}>
                  {cajaPag.rows.map(r=>{
                    const actual=r.key===toISODate(getToday());
                    const saldo=r.cerradoPorNeteoPosterior?0:r.saldoFinal;
                    const tieneNeteo=r.neteos.length>0;
                    const neteadoVisual=r.neteado||r.cerradoPorNeteoPosterior;
                    const necesitaNeteo=!r.cerradoPorNeteoPosterior&&Math.abs(r.saldoFinal)>0.01;
                    return(
                      <div key={r.key} style={{padding:16,borderRadius:16,border:actual?`2px solid ${t.accent}`:`1px solid ${t.cardBorder}`,background:t.dark?"#0d121b":(actual?"#fffbeb":"#fff")}}>
                        <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start",flexWrap:"wrap"}}>
                          <div>
                            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                              <strong style={{color:t.text,fontSize:15}}>{formatDate(r.key)}</strong>
                              {actual&&<span style={{background:t.accent,color:"#fff",borderRadius:999,fontSize:11,fontWeight:800,padding:"3px 9px"}}>HOY</span>}
                              {neteadoVisual&&<span style={{background:"#10b981",color:"#fff",borderRadius:999,fontSize:11,fontWeight:800,padding:"3px 9px"}}>NETEADA</span>}
                            </div>
                            <div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{cajaTextoSaldo(saldo)}</div>
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",justifyContent:"flex-end"}}>
                            <div style={{fontSize:22,fontWeight:900,color:Math.abs(saldo)<0.01?"#10b981":t.accent}}>USD {Math.abs(saldo)}</div>
                            <button
                              title="Eliminar día del calendario"
                              onClick={()=>askConfirm("Eliminar día de caja",`¿Seguro que querés eliminar del calendario de caja el ${formatDate(r.key)}? No se borran los movimientos del historial, pero ese día deja de impactar en caja y arrastres.`,()=>eliminarDiaCaja(r.key),{danger:true,label:"Eliminar día"})}
                              style={{border:"none",borderRadius:10,padding:"7px 9px",cursor:"pointer",background:t.btnLtBg,color:"#b91c1c",fontWeight:800}}
                            >🗑</button>
                          </div>
                        </div>
                        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:8,marginTop:12}}>
                          <div style={{padding:10,borderRadius:12,background:t.dark?"#0b0f17":"#f8f6f3",border:`1px solid ${t.tdBorder}`}}><div style={{fontSize:10,color:t.textMuted,fontWeight:800,textTransform:"uppercase"}}>Total del día</div><div style={{fontWeight:900}}>USD {r.total}</div></div>
                          <div style={{padding:10,borderRadius:12,background:t.dark?"#0b0f17":"#f8f6f3",border:`1px solid ${t.tdBorder}`}}><div style={{fontSize:10,color:t.textMuted,fontWeight:800,textTransform:"uppercase"}}>Cristian recibió</div><div style={{fontWeight:900}}>USD {r.cristian}</div></div>
                          <div style={{padding:10,borderRadius:12,background:t.dark?"#0b0f17":"#f8f6f3",border:`1px solid ${t.tdBorder}`}}><div style={{fontSize:10,color:t.textMuted,fontWeight:800,textTransform:"uppercase"}}>Bahiano recibió</div><div style={{fontWeight:900}}>USD {r.bahiano}</div></div>
                          <div style={{padding:10,borderRadius:12,background:t.dark?"#0b0f17":"#f8f6f3",border:`1px solid ${t.tdBorder}`}}><div style={{fontSize:10,color:t.textMuted,fontWeight:800,textTransform:"uppercase"}}>Arrastre previo</div><div style={{fontWeight:900}}>USD {Math.abs(r.saldoInicial)}</div></div>
                        </div>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginTop:12}}>
                          <div style={{fontSize:13,color:t.textMuted}}>{necesitaNeteo?cajaTextoSaldo(r.saldoFinal):r.cerradoPorNeteoPosterior?"Este día quedó cerrado por una caja posterior neteada.":r.neteado?"Este día quedó cerrado y no arrastra saldo.":r.reabiertaDespuesDeNeteo?"Caja reabierta después del neteo. Solo arrastra los movimientos nuevos.":tieneNeteo?"Hay un neteo cargado, pero el día volvió a quedar con saldo pendiente por movimientos posteriores.":"Este día no dejó saldo pendiente."}</div>
                          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                            {necesitaNeteo&&<button onClick={()=>marcarCajaNeteada(r.key,r.saldoFinal)} style={{...btn(false,true),padding:"8px 12px"}}>Marcar caja neteada</button>}
                            {tieneNeteo&&<button onClick={()=>askConfirm("Deshacer caja neteada","¿Deshacer el neteo de este día para que vuelva a calcular y arrastrar el saldo?",()=>deshacerCajaNeteada(r.neteos.map(n=>n.id)),{danger:false,label:"Deshacer"})} style={{...btn(false,false),padding:"8px 12px"}}>Deshacer neteo</button>}
                          </div>
                        </div>
                        {r.movimientos.length>0&&(
                          <div style={{marginTop:10,display:"grid",gap:6}}>
                            {r.movimientos.map(m=>(
                              <div key={m.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,fontSize:12,color:t.textMuted,padding:"6px 8px",borderRadius:10,background:t.dark?"#0b0f17":"#fafaf9"}}>
                                <span>{m.recibe} recibió USD {m.monto}</span>
                                <button onClick={()=>askConfirm("Eliminar movimiento",`¿Eliminar este movimiento de caja de USD ${m.monto}?`,()=>eliminarMovimientoCaja(m.id),{danger:true,label:"Eliminar"})} style={{border:"none",borderRadius:8,padding:"4px 7px",cursor:"pointer",background:t.btnLtBg,color:t.btnLtTx}}>🗑</button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <Pagination page={cajaPag.page} totalPages={cajaPag.totalPages} setPage={cajaPag.setPage} sectionRef={cajaRef} t={t}/>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── GRÁFICOS ── */}
        {activeView==="graficos"&&(
          <div style={{display:"grid",gap:24}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
              <MetricCard title="Ingresos mes seleccionado" value={money(graphIngMes)} accent trend={graphTrendMes} sub={graphTrendMes!=null?`vs mes anterior (USD ${graphIngMesAnt})`:monthLabel(graphMonth)} t={t}/>
              <MetricCard title="Ventas mes seleccionado" value={graphStats.ventasMes} sub={`Omaha: ${graphStats.ventasOmaha} · Qubits: ${graphStats.ventasQubits}`} t={t}/>
              <MetricCard title="Seminario Cripto" value={membershipGroups.seminario.size} subValue={`${membershipGroups.seminarioActivos.size} activos`} t={t}/>
              <MetricCard title="Solo Omaha One" value={membershipGroups.onlyOmaha.size} t={t}/>
              <MetricCard title="Ventas por día" value={`${graphVentaPromedioDia}`} sub="ventas registradas ÷ días del mes" t={t}/>
              <MetricCard title="Tasa de renovación" value={tasaRenovacionGraph!=null?`${tasaRenovacionGraph}%`:"—"} sub="clientes que renovaron" t={t}/>
            </div>
            <div style={S.card}>
              <h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:16}}>Fluctuación de ingresos</h3>
              <LineChart ingresos={ingresos} selectedMonth={graphMonth} onMonthChange={setGraphMonth} t={t}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24}}>
              <PieChart breakdown={graphStats.bkMes} title={`Ingresos por tipo — ${monthLabel(graphMonth)}`} t={t}/>
              <PieChart breakdown={graphStats.bkTotal} title="Ingresos totales por tipo" t={t}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24}}>
              <MetodoPagoCard items={graphStats.metodosMes} title={`Ingresos por método de pago — ${monthLabel(graphMonth)}`} t={t}/>
              <AltasRenovacionesCard rows={graphStats.altasRenovaciones} allClientes={computed} onClienteClick={c=>setClienteDetalle(c)} t={t}/>
            </div>
            {/* Ventas por día — histórico mensual */}
            {(()=>{
              const hoy=getToday();
              const data=resumenConTrend.map(r=>{
                const ventasMes=(r.vM||0)+(r.vA||0)+(r.vC||0)+(r.vP||0)+(r.vG||0)+(r.vO||0)+(r.vQ||0);
                // Para el mes actual usar días transcurridos, para meses pasados usar días del mes.
                const [y,m]=r.key.split("-");
                const esMesActual=r.key===graphMonth;
                const dias=esMesActual?hoy.getDate():new Date(Number(y),Number(m),0).getDate();
                const vpd=dias>0?Math.round((ventasMes/dias)*100)/100:0;
                return{key:r.key,ventas:ventasMes,dias,vpd,esMesActual};
              });
              const maxVpd=Math.max(...data.map(d=>d.vpd),0.01);
              return(
                <div style={S.card}>
                  <h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:18}}>Ventas por día — histórico</h3>
                  <div style={{display:"grid",gap:12}}>
                    {data.map(d=>{
                      const pct=Math.max((d.vpd/maxVpd)*100,d.vpd>0?4:0);
                      return(
                        <div key={d.key}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:5,fontSize:13,color:t.text}}>
                            <span style={{fontWeight:d.esMesActual?800:500}}>
                              {monthLabel(d.key)}{d.esMesActual?" ★":""}
                            </span>
                            <div style={{display:"flex",alignItems:"center",gap:12}}>
                              <span style={{color:t.textMuted,fontSize:12}}>{d.ventas} ventas en {d.dias} días</span>
                              <strong style={{color:d.vpd>=2.5?"#22c55e":d.vpd>=1.5?"#f59e0b":"#ef4444",fontSize:15}}>
                                {d.vpd} v/día
                              </strong>
                            </div>
                          </div>
                          <div style={{height:8,background:t.barBg,borderRadius:999,overflow:"hidden"}}>
                            <div style={{width:`${pct}%`,height:"100%",borderRadius:999,
                              background:d.vpd>=2.5?"#22c55e":d.vpd>=1.5?"#f59e0b":"#ef4444"}}/>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{marginTop:16,display:"flex",gap:16,fontSize:12,color:t.textMuted,flexWrap:"wrap"}}>
                    <span style={{color:"#22c55e",fontWeight:700}}>● ≥ 2.5 ventas/día — excelente</span>
                    <span style={{color:"#f59e0b",fontWeight:700}}>● ≥ 1.5 ventas/día — bueno</span>
                    <span style={{color:"#ef4444",fontWeight:700}}>● &lt; 1.5 ventas/día — a mejorar</span>
                  </div>
                </div>
              );
            })()}

            {/* Ventas pendientes por canal */}
            {(() => {
              const vendedorStats = VENDEDORES.reduce((acc,v)=>({...acc,[v]:{total:0,count:0}}),...[{}]);
              pendientesTransferencia.forEach(c=>{
                if(c.vendedor&&vendedorStats[c.vendedor]){
                  vendedorStats[c.vendedor].total+=safeNum(c.monto);
                  vendedorStats[c.vendedor].count+=1;
                }
              });
              const vendedoresPendientes=VENDEDORES.filter(v=>vendedorStats[v]?.count>0);
              if(!vendedoresPendientes.length)return null;
              return(
                <div style={S.card}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10,marginBottom:14}}>
                    <h3 style={{margin:0,color:t.text,fontWeight:700,fontSize:16}}>Ventas pendientes de recepción</h3>
                    <button type="button" style={{...btn(false),padding:"8px 12px",fontSize:12}} disabled={procesandoPendientesLote}
                      onClick={alternarTodosPendientes}>{todasPendientesMarcadas?"Deseleccionar todo":"Seleccionar todo"}</button>
                  </div>
                  {pendientesMarcadas.length>0&&(
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",padding:"10px 12px",marginBottom:14,borderRadius:10,background:t.dark?"#111a29":"#f8f6f3",border:`1px solid ${t.cardBorder}`}}>
                      <span style={{fontSize:12,color:t.textMuted}}><strong>{pendientesMarcadas.length} de {pendientesTransferencia.length} seleccionadas</strong> · USD {pendientesMarcadas.reduce((a,c)=>a+safeNum(c.monto),0).toLocaleString("es-AR")} · Tocá una venta para destildarla</span>
                      <button type="button" style={{...btn(false,true),padding:"8px 12px",fontSize:12}} disabled={procesandoPendientesLote}
                        onClick={confirmarPendientesSeleccionadas}>{procesandoPendientesLote?"Registrando...":"Marcar seleccionadas recibidas"}</button>
                    </div>
                  )}
                  <div style={{display:"grid",gap:16}}>
                    {vendedoresPendientes.map(v=>{
                      const st=vendedorStats[v];
                      return(
                        <div key={v} style={{padding:"14px 16px",borderRadius:12,background:t.dark?"#0d1526":"#f8f6f3",border:`1px solid ${t.cardBorder}`}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                            <span style={{fontWeight:700,color:t.text,fontSize:15}}>{v}</span>
                            <span style={{fontWeight:800,color:t.accent,fontSize:15}}>USD {st.total}</span>
                          </div>
                          <div style={{display:"flex",gap:16,fontSize:12,color:t.textMuted}}>
                            <span>{st.count} venta{st.count!==1?"s":""}</span>
                            <span style={{color:"#f59e0b",fontWeight:700}}>pendiente de recepción</span>
                          </div>
                          <div style={{display:"grid",gap:6,marginTop:12}}>
                            {pendientesTransferencia.filter(c=>c.vendedor===v).map(c=>{
                              const clave=clavePendiente(c);
                              const marcada=pendientesSeleccionados.includes(clave);
                              return(
                                <div key={clave} role="group" aria-label={`Venta pendiente de ${c.nombre}`}
                                  tabIndex={procesandoPendientesLote?-1:0}
                                  onClick={()=>{if(!procesandoPendientesLote)alternarPendiente(c);}}
                                  onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key===" "||e.key==="Enter")){e.preventDefault();if(!procesandoPendientesLote)alternarPendiente(c);}}}
                                  style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:9,border:`1px solid ${marcada?t.accent:t.cardBorder}`,cursor:procesandoPendientesLote?"not-allowed":"pointer",background:marcada?(t.dark?"#142438":"#fff7e8"):(t.dark?"#0b111d":"#fff")}}>
                                  <input type="checkbox" checked={marcada} disabled={procesandoPendientesLote}
                                    onClick={e=>e.stopPropagation()}
                                    onChange={()=>alternarPendiente(c)}
                                    aria-label={`Seleccionar o desmarcar venta pendiente de ${c.nombre}, vendedor ${c.vendedor}`}
                                    style={{width:20,height:20,accentColor:t.accent,flexShrink:0,cursor:"pointer"}}/>
                                  <span style={{color:t.text,fontSize:12,fontWeight:600,flex:1,minWidth:0}}>{c.nombre} <span style={{color:t.textMuted,fontWeight:400}}>· {svcLabel(c.servicio)} · {formatDate(c.fecha_inicio)}</span></span>
                                  <span style={{fontSize:12,color:t.accent,fontWeight:800,whiteSpace:"nowrap"}}>USD {c.monto}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
            <div style={S.card}>
              <h3 style={{marginTop:0,color:t.text,fontWeight:700,fontSize:16,marginBottom:18}}>Evolución mensual</h3>
              {resumenConTrend.length===0?<div style={{color:t.textMuted}}>Sin datos históricos.</div>:(
                <div style={{display:"grid",gap:14}}>
                  {resumenConTrend.map(r=>{
                    const pct=Math.max((r.total/maxTotal)*100,4);
                    const isCur=r.key===curMK;
                    return(
                      <div key={r.key}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:14,color:t.text}}>
                          <span style={{fontWeight:isCur?800:600}}>{monthLabel(r.key)}{isCur?" ★":""}</span>
                          <div style={{display:"flex",alignItems:"center",gap:8}}>
                            {r.trend!=null&&<span style={{fontSize:12,fontWeight:700,color:r.trend>0?"#22c55e":r.trend<0?"#ef4444":t.textMuted}}>{r.trend>0?"↑":r.trend<0?"↓":"→"} {Math.abs(r.trend)}%</span>}
                            <strong style={{color:t.accent}}>USD {r.total}</strong>
                          </div>
                        </div>
                        <div style={{height:8,background:t.barBg,borderRadius:999,overflow:"hidden"}}>
                          <div style={{width:`${pct}%`,height:"100%",background:t.accentGrad,borderRadius:999}}/>
                        </div>
                        <div style={{marginTop:5,color:t.textMuted,fontSize:12}}>Mensuales: {r.vM} · Anuales: {r.vA} · Clases: {r.vC} · Publicidad: {r.vP} · Omaha: {r.vG+r.vO} (Gold: {r.vG} · Platinum: {r.vO}) · Qubits: {r.vQ}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {activeView==="dashboard"&&(
          <div style={{display:"grid",gap:24}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
              <MetricCard title="Ingresos del mes" value={money(ingMes)} accent trend={trendMes} t={t}/>
              <MetricCard title="Ventas del mes" value={dashStats.ventasMes} sub={`Omaha: ${dashStats.ventasOmaha} · Qubits: ${dashStats.ventasQubits}`} t={t}/>
              <MetricCard title="Seminario Cripto" value={membershipGroups.seminario.size} subValue={`${membershipGroups.seminarioActivos.size} activos`} t={t}/>
              <MetricCard title="Solo Omaha One" value={membershipGroups.onlyOmaha.size} t={t}/>
              <MetricCard title="Ventas por día" value={`${ventaPromedioDia}`} sub="ventas registradas ÷ días transcurridos" t={t}/>
              <MetricCard title="Tasa de renovación" value={tasaRenovacion!=null?`${tasaRenovacion}%`:"—"} sub="clientes que renovaron" t={t}/>
            </div>
            <BreakdownCard title="Ingresos por tipo (mes)" breakdown={dashStats.bkMes} t={t}/>
            <BreakdownCard title="Ingresos totales por tipo" breakdown={dashStats.bkTotal} t={t}/>
            {/* Detalle ingresos con filtro fecha */}
            <div ref={ingRef} style={S.card}>
              <div className="sc-card-row" style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18,flexWrap:"wrap",gap:12}}>
                <h3 style={{margin:0,color:t.text,fontWeight:700,fontSize:16}}>Detalle de ingresos</h3>
                <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <label style={{...S.label,marginBottom:0,whiteSpace:"nowrap"}}>Desde</label>
                    <input type="date" style={{...S.input,width:"auto",padding:"7px 12px",fontSize:13,colorScheme:t.dark?"dark":"light",WebkitAppearance:t.dark?"none":undefined,appearance:t.dark?"none":undefined}} value={ingDesde} onChange={e=>setIngDesde(e.target.value)}/>
                    <label style={{...S.label,marginBottom:0,whiteSpace:"nowrap"}}>Hasta</label>
                    <input type="date" style={{...S.input,width:"auto",padding:"7px 12px",fontSize:13,colorScheme:t.dark?"dark":"light",WebkitAppearance:t.dark?"none":undefined,appearance:t.dark?"none":undefined}} value={ingHasta} onChange={e=>setIngHasta(e.target.value)}/>
                    {(ingDesde||ingHasta)&&<button style={{...btn(false),padding:"7px 12px",fontSize:12}} onClick={()=>{setIngDesde("");setIngHasta("");}}>Limpiar</button>}
                  </div>
                  <button style={{...btn(false),padding:"8px 14px",fontSize:13}}
                    onClick={()=>exportXLSX(ingFiltrados,[
                      {key:"fecha_pago",label:"Fecha"},{key:"cliente_nombre",label:"Nombre / Empresa"},
                      {key:"email",label:"Email"},{key:"servicio",label:"Servicio"},
                      {key:"monto",label:"Monto"},{key:"notas",label:"Notas"},
                    ],"ingresos_seminario_cripto.xlsx")}>
                    Exportar Excel
                  </button>
                </div>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={S.table}>
                  <thead><TableHeader cols={["Fecha","Nombre / Empresa","Email","Servicio","Monto","Notas","Acciones"]} t={t}/></thead>
                  <tbody>
                    {ingPag.rows.map(i=>(
                      <tr key={i.id}>
                        <td style={S.td}>{i.fecha_pago?formatDate(i.fecha_pago):"-"}</td>
                        <td style={{...S.td,fontWeight:700}}>{i.cliente_nombre||"-"}</td>
                        <td style={S.td}>{i.email||"-"}</td>
                        <td style={S.td}>{svcLabel(i.servicio)}</td>
                        <td style={S.td}>
                          <button
                            title="Editar monto"
                            onClick={()=>setEditIngreso({ingreso:i,monto:safeNum(i.monto)})}
                            style={{background:"transparent",border:"none",padding:0,margin:0,cursor:"pointer",color:t.accent,fontWeight:800,fontSize:13}}
                          >
                            {money(i.monto)}
                          </button>
                        </td>
                        <td style={S.td}>{formatearNotasIngreso(i.notas)}</td>
                        <td style={S.td}>
                          <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                            {ingresoTieneTransferenciaRecibida(i)&&(
                              <button
                                title="Deshacer recepción y volver a pendiente"
                                style={{...btn(false),padding:"6px 10px",fontSize:12}}
                                onClick={()=>askConfirm("Deshacer recepción",`¿Volver esta venta de ${i.cliente_nombre||"cliente"} a pendiente y quitarla de Caja?`,()=>deshacerTransferenciaRecibidaIngreso(i.id),{danger:false,label:"Deshacer"})}
                              >↩</button>
                            )}
                            <button style={{...btn(false),padding:"6px 11px",fontSize:13}} onClick={()=>askConfirm("Eliminar ingreso",isOmaha(i.servicio)?"¿Eliminar este ingreso Omaha? Se quitará de Caja y, si corresponde, se revertirá el acceso o la renovación.":"¿Confirmas que querés eliminar este ingreso?",()=>eliminarIngreso(i.id),{danger:true,label:"Eliminar"})}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!ingFiltrados.length&&<div style={{padding:24,textAlign:"center",color:t.textMuted}}>No hay ingresos para el período seleccionado.</div>}
              </div>
              <Pagination page={ingPag.page} totalPages={ingPag.totalPages} setPage={ingPag.setPage} sectionRef={ingRef} t={t}/>
            </div>
          </div>
        )}

        {/* ── OPERATIVA ── */}
        {activeView==="operativa"&&(
          <>
            {/* Métricas */}
            <div className="sc-metrics" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14,marginBottom:20}}>
              {[
                ["Seminario Cripto",membershipGroups.seminario.size,false,null,`${membershipGroups.seminarioActivos.size} activos`],
                ["Solo Omaha One",membershipGroups.onlyOmaha.size,false,null,null],
                ["En gracia",resumen.gracia,false,null,null],
                ["Vencen esta semana",vencenEstaSemana,false,null,null],
                ["Deudores",resumen.deudores,false,()=>deudRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),null],
                ["Clases",resumen.clases,false,()=>clasesRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),null],
                ...(pendientesTransferencia.length>0?[["Pendientes",`${pendientesTransferencia.reduce((a,c)=>a+safeNum(c.monto),0)} USD`,false,()=>pendRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),"por recibir"]]:[]),
                ["Ingresos totales",`USD ${resumen.ingresos}`,true,null,null],
              ].map(([l,v,a,onClick,subVal])=>(
                <div key={l} onClick={onClick||undefined}
                  style={{...S.card,borderTop:a?`3px solid ${t.accent}`:l==="Vencen esta semana"&&vencenEstaSemana>0?`3px solid #d19a32`:undefined,cursor:onClick?"pointer":undefined,transition:"box-shadow 0.15s, transform 0.15s",minHeight:112}}
                  onMouseEnter={e=>{if(onClick)e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,0.15)";}}
                  onMouseLeave={e=>{if(onClick)e.currentTarget.style.boxShadow=S.card.boxShadow;}}>
                  <div style={{fontSize:11,color:t.textMuted,marginBottom:6,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase"}}>{l}</div>
                  <div style={{fontSize:24,fontWeight:800,color:a?t.accent:l==="Vencen esta semana"&&vencenEstaSemana>0?"#f59e0b":t.text,letterSpacing:"-0.02em"}}>{v}</div>
                  {subVal&&<div style={{fontSize:13,color:t.textMuted,fontWeight:600,marginTop:4}}>{subVal}</div>}
                  {onClick&&<div style={{fontSize:11,color:t.textMuted,marginTop:4}}>{l==="Deudores"||l==="Clases"?"Clic para ir":"Clic para filtrar"}</div>}
                </div>
              ))}
            </div>

            {/* Críticos */}
            <div ref={critRef} style={{...S.card,marginBottom:24,padding:24}}>
              <div style={{marginBottom:20}}>
                <h3 style={{margin:0,fontSize:20,fontWeight:800,color:t.text,letterSpacing:"-0.02em"}}>
                  Vencimientos críticos
                  {totalCriticos>0&&<span style={{marginLeft:10,background:"#ef4444",color:"#fff",borderRadius:999,fontSize:13,fontWeight:800,padding:"3px 10px"}}>{totalCriticos}</span>}
                </h3>
                <div style={{color:t.textMuted,fontSize:13,marginTop:4}}>Clic en el nombre del cliente para ver su ficha completa.</div>
              </div>
              <div className="sc-criticos" style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:16,alignItems:"stretch"}}>
                {/* Por vencer: fondo oscuro en dark mode → nombre claro; fondo claro en light → nombre oscuro */}
                <CriticosPanel titulo="Por vencer" badgeBg="#f6efe2" badgeColor="#8a5a12"
                  clientes={vencimientosCriticos.hoy} {...cHoyPag}
                  accentBorder={dark?"#d4a23a":"#d19a32"} accentBg={dark?"rgba(212,162,58,.08)":"#fffdfa"} accentText={dark?"#e6c66f":"#8a5a12"}
                  nameColor={dark?t.text:"#1a0a00"}
                  dateLabel="vence"
                  onRenovarRapido={c=>askConfirm("Renovar cliente",`¿Renovar a ${c.nombre} con el mismo plan?`,null,{label:"Renovar",showVendedor:true,montoDefault:(isCurso(c.servicio)||isOmaha(c.servicio))?svcAmount(c.servicio):c.monto,onConfirmFn:(v,m,f,p)=>renovarRapido(c,v,m,f,p)})}
                  onAbrirRenovar={abrirRenovar}
                  onEliminar={c=>askConfirm("Eliminar cliente",`¿Eliminar a ${c.nombre}? Se conserva el historial y se puede reactivar.`,()=>eliminarClienteConfirmado(c),{danger:true,label:"Eliminar"})}
                  onVerDetalle={setClienteDetalle} sectionRef={critRef} t={t}/>
                {/* En gracia: fondo siempre claro (amarillo) → nombre siempre oscuro fijo */}
                <CriticosPanel titulo="En gracia" badgeBg="#f5efdd" badgeColor="#7f5f15"
                  clientes={vencimientosCriticos.gracia} {...cGrPag}
                  accentBorder={dark?"#d4a23a":"#d6b94c"} accentBg={dark?"rgba(212,162,58,.075)":"#fffef9"} accentText={dark?"#e6c66f":"#80620f"}
                  nameColor={dark?t.text:"#1a0e00"}
                  dateLabel="venció"
                  onRenovarRapido={c=>askConfirm("Renovar cliente",`¿Renovar a ${c.nombre} con el mismo plan?`,null,{label:"Renovar",showVendedor:true,montoDefault:(isCurso(c.servicio)||isOmaha(c.servicio))?svcAmount(c.servicio):c.monto,onConfirmFn:(v,m,f,p)=>renovarRapido(c,v,m,f,p)})}
                  onAbrirRenovar={abrirRenovar}
                  onEliminar={c=>askConfirm("Eliminar cliente",`¿Eliminar a ${c.nombre}? Se conserva el historial y se puede reactivar.`,()=>eliminarClienteConfirmado(c),{danger:true,label:"Eliminar"})}
                  onVerDetalle={setClienteDetalle} sectionRef={critRef} t={t}/>
                {/* Vencidos: fondo siempre claro (rosa) → nombre siempre oscuro fijo */}
                <CriticosPanel titulo="Vencidos" badgeBg="#f8e9e8" badgeColor="#9b3b32"
                  clientes={vencimientosCriticos.vencidos} {...cVePag}
                  accentBorder={dark?"#ef6b5f":"#d65f54"} accentBg={dark?"rgba(239,107,95,.075)":"#fffafa"} accentText={dark?"#ffb3ad":"#9b3b32"}
                  nameColor={dark?t.text:"#1a0000"}
                  dateLabel="venció"
                  onRenovarRapido={c=>askConfirm("Renovar cliente",`¿Renovar a ${c.nombre} con el mismo plan?`,null,{label:"Renovar",showVendedor:true,montoDefault:(isCurso(c.servicio)||isOmaha(c.servicio))?svcAmount(c.servicio):c.monto,onConfirmFn:(v,m,f,p)=>renovarRapido(c,v,m,f,p)})}
                  onAbrirRenovar={abrirRenovar}
                  onEliminar={c=>askConfirm("Eliminar cliente",`¿Eliminar a ${c.nombre}? Se conserva el historial y se puede reactivar.`,()=>eliminarClienteConfirmado(c),{danger:true,label:"Eliminar"})}
                  onVerDetalle={setClienteDetalle} sectionRef={critRef} t={t}/>
              </div>
            </div>

            {/* Base operativa */}
            <div ref={baseRef} style={{...S.card,marginBottom:24}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:16,alignItems:"center",flexWrap:"wrap",marginBottom:18}}>
                <div>
                  <h3 style={{margin:0,color:t.text,fontWeight:800,fontSize:18}}>Base operativa</h3>
                  <div style={{color:t.textMuted,fontSize:13,marginTop:4}}>{loading?"Cargando datos...":"Gestión central de clientes, renovaciones y clases."}</div>
                </div>
                <button style={{...btn(false),padding:"8px 14px",fontSize:13}}
                  onClick={()=>exportXLSX(filtered,[
                    {key:"nombre",label:"Nombre"},{key:"email",label:"Email"},{key:"servicio",label:"Servicio"},
                    {key:"vencimiento",label:"Vencimiento"},{key:"estadoSistema",label:"Estado"},{key:"monto",label:"Monto"},{key:"deuda_restante",label:"Deuda"},
                  ],grupoMembresia==="omaha"?"clientes_solo_omaha_one.xlsx":grupoMembresia==="seminario"?"clientes_seminario_cripto.xlsx":"clientes_todos_servicios.xlsx")}>
                  Exportar Excel
                </button>
              </div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginBottom:12}}>
                {[["Todos los servicios","todos"],[`Seminario Cripto (${membershipGroups.seminario.size})`,"seminario"],[`Solo Omaha One (${membershipGroups.onlyOmaha.size})`,"omaha"]].map(([label,val])=>(<button key={val} type="button" aria-pressed={grupoMembresia===val} onClick={()=>{setGrupoMembresia(val);setFiltro("todos");}} style={{...btn(grupoMembresia===val),padding:"8px 14px",fontSize:13}}>{label}</button>))}
              </div>
              <div className="sc-filters" style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
                {[
                  ["Todos","todos","#6b7280"],
                  ["Activos","activo","#22c55e"],
                  ["En gracia","gracia","#f59e0b"],
                  ["Vencidos","vencido","#ef4444"],
                  ["Plan trader","mensual",t.accent],
                  ["Plan inversor","anual","#5b8dee"],
                  ["Omaha Gold","omaha_gold","#c6a14b"],
                  ["Omaha Platinum","omaha_platinum","#94a3b8"],
                  ["Clases","clases","#a78bfa"],
                  ["Publicidad","publicidad","#f97316"],
                ].map(([label,val,color])=>(
                  <button key={val} onClick={()=>setFiltro(val)}
                    style={{padding:"6px 14px",borderRadius:999,border:`2px solid ${filtro===val?color:t.cardBorder}`,background:filtro===val?color:"transparent",color:filtro===val?"#fff":t.textMuted,fontWeight:700,fontSize:12,cursor:"pointer",transition:"all 0.15s"}}>
                    {label}
                  </button>
                ))}
              </div>
              <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:18}}>
                <input style={{...S.input,maxWidth:340}} placeholder="Buscar por nombre o email" value={busqueda} onChange={e=>setBusqueda(e.target.value)}/>
              </div>
              <div className="sc-table-wrap" style={{overflowX:"auto"}}>
                <table style={S.table}>
                  <thead><TableHeader cols={["Cliente","Email","Servicio","Vencimiento","Días","Estado","Acciones"]} t={t}/></thead>
                  <tbody>
                    {!loading&&basePag.rows.map(c=>(
                      <tr key={c.id}>
                        {/* Nombre editable — Enter guarda, Esc cancela, clic en ícono abre ficha */}
                        <td style={{...S.td,fontWeight:700}}>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            <input value={c.nombre||""}
                              onChange={e=>setClientes(prev=>prev.map(cl=>cl.id===c.id?{...cl,nombre:e.target.value}:cl))}
                              onBlur={e=>actualizarNombre(c.id,e.target.value)}
                              onKeyDown={e=>{
                                if(e.key==="Enter"){e.target.blur();}
                                if(e.key==="Escape"){setClientes(prev=>prev.map(cl=>cl.id===c.id?{...cl,nombre:c.nombre}:cl));e.target.blur();}
                              }}
                              style={{flex:1,padding:"6px 10px",borderRadius:8,border:`1px solid ${t.inputBorder}`,fontSize:13,fontWeight:700,boxSizing:"border-box",background:t.inputBg,color:t.accent}}/>
                            {/* Ícono para abrir ficha */}
                            <span title="Ver ficha" onClick={()=>setClienteDetalle(c)} style={{cursor:"pointer",color:t.textMuted,fontSize:14,flexShrink:0,padding:"2px 4px",borderRadius:6}} onMouseEnter={e=>e.currentTarget.style.color=t.accent} onMouseLeave={e=>e.currentTarget.style.color=t.textMuted}>↗</span>
                            {nuevosEsteMes.has(c.id)&&<span style={{fontSize:10,fontWeight:800,padding:"2px 6px",borderRadius:999,background:t.accentGrad,color:"#0f172a",whiteSpace:"nowrap"}}>NUEVO</span>}
                          </div>
                        </td>
                        {/* Email editable */}
                        <td style={S.td}>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            <input readOnly={isOmaha(c.servicio)} value={c.email||""} onFocus={e=>{e.currentTarget.dataset.emailAnterior=c.email||"";}} onChange={e=>setClientes(prev=>prev.map(cl=>cl.id===c.id?{...cl,email:e.target.value}:cl))} onBlur={e=>actualizarEmail(c.id,e.target.value,e.currentTarget.dataset.emailAnterior||"")}
                              style={{flex:1,padding:"6px 10px",borderRadius:8,border:`1px solid ${t.inputBorder}`,fontSize:13,boxSizing:"border-box",background:t.inputBg,color:t.inputText}}/>
                            {emailSaved===c.id&&<span style={{fontSize:11,color:"#22c55e",fontWeight:700,whiteSpace:"nowrap"}}>✓</span>}
                          </div>
                        </td>
                        <td style={S.td}>{svcLabel(c.servicio)}{isOmaha(c.servicio)&&<div style={{fontSize:11,color:t.textMuted}}>{({pending:"Sincronización pendiente",applied:"Acceso sincronizado",attention:"Requiere revisión",superseded:"Evento reemplazado"})[omahaStatus.memberships?.find(m=>String(m.customer_id)===String(c.id))?.state]||"Sin estado de sincronización"}</div>}</td>
                        {/* Vencimiento editable */}
                        <td style={S.td}>
                          {c.servicio==="clases"?"-":(
                            <input readOnly={isOmaha(c.servicio)} type="date" value={c.vencimiento||""} onChange={e=>setClientes(prev=>prev.map(cl=>cl.id===c.id?{...cl,fecha_vencimiento:e.target.value,vencimiento:e.target.value}:cl))} onBlur={e=>actualizarVencimiento(c.id,e.target.value)}
                              style={{padding:"5px 8px",borderRadius:8,border:`1px solid ${t.inputBorder}`,fontSize:12,background:t.inputBg,color:t.inputText,width:130,colorScheme:t.dark?"dark":"light",WebkitAppearance:t.dark?"none":undefined,appearance:t.dark?"none":undefined}}/>
                          )}
                        </td>
                        {/* Días con color */}
                        <td style={S.td}>
                          {c.vencimiento!=null?(
                            <span style={{fontWeight:700,color:c.dias<0?"#ef4444":c.dias<=5?"#f59e0b":"#22c55e"}}>
                              {c.dias}
                            </span>
                          ):"-"}
                        </td>
                        <td style={S.td}><span style={badgeStyle(c.estadoSistema)}>{c.estadoSistema==="gracia"?"EN GRACIA":c.estadoSistema.toUpperCase()}</span></td>
                        <td style={S.td}>
                          <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                            {c.servicio==="clases"?(
                              <>
                                <button title="Renovación rápida" style={{...btn(true),padding:"7px 11px",fontSize:13}} onClick={()=>askConfirm("Renovar clases",`¿Registrar una nueva renovación de clases para ${c.nombre}?`,null,{label:"Renovar",showVendedor:true,showFecha:true,fechaDefault:toISODate(getToday()),montoDefault:(isCurso(c.servicio)||isOmaha(c.servicio))?svcAmount(c.servicio):c.monto,onConfirmFn:(v,m,f,p)=>renovarRapido(c,v,m,f,p)})}>✔</button>
                                <button title="Marcar clases como finalizadas" style={{...btn(false,true),padding:"7px 11px",fontSize:12}} onClick={()=>askConfirm("Finalizar clases",`¿Marcar las clases de ${c.nombre} como finalizadas? El ingreso y el historial se conservan.`,()=>finalizarClases(c),{label:"Finalizar"})}>Finalizar</button>
                              </>
                            ):(
                              <>
                                <button title="Renovación rápida" style={{...btn(true),padding:"7px 11px",fontSize:13}} onClick={()=>askConfirm(normalizeServicio(c.servicio)==="publicidad"?"Registrar publicidad":"Renovar cliente",normalizeServicio(c.servicio)==="publicidad"?`¿Registrar nuevo pago de publicidad para ${c.nombre}?`:`¿Renovar a ${c.nombre} con el mismo plan?`,null,{label:normalizeServicio(c.servicio)==="publicidad"?"Registrar":"Renovar",showVendedor:true,showFecha:normalizeServicio(c.servicio)==="publicidad",fechaDefault:toISODate(getToday()),montoDefault:(isCurso(c.servicio)||isOmaha(c.servicio))?svcAmount(c.servicio):c.monto,onConfirmFn:(v,m,f,p)=>renovarRapido(c,v,m,f,p)})}>✔</button>
                                <button title="Renovar con cambios" style={{...btn(false),padding:"7px 11px",fontSize:13}} onClick={()=>abrirRenovar(c)}>✏️</button>
                              </>
                            )}
                            <button title="Eliminar" style={{...btn(false),padding:"7px 11px",fontSize:13}} onClick={()=>askConfirm("Eliminar cliente",`¿Eliminar a ${c.nombre}? Se conserva el historial y se puede reactivar.`,()=>eliminarClienteConfirmado(c),{danger:true,label:"Eliminar"})}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {loading&&<Skeleton rows={5} cols={8} t={t}/>}
                {!filtered.length&&!loading&&<div style={{padding:24,textAlign:"center",color:t.textMuted}}>No hay resultados.</div>}
              </div>
              <Pagination page={basePag.page} totalPages={basePag.totalPages} setPage={basePag.setPage} sectionRef={baseRef} t={t}/>
            </div>

            {/* Vencimientos */}
            <div ref={vencRef} style={{...S.card,marginBottom:24}}>
              <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:16}}>Vencimientos</h3>
              <div style={{overflowX:"auto"}}>
                <table style={S.table}>
                  <thead><TableHeader cols={["Cliente","Servicio","Vence","Días","Estado"]} t={t}/></thead>
                  <tbody>
                    {vencPag.rows.map(c=>(
                      <tr key={c.id}>
                        <td style={{...S.td,fontWeight:700,cursor:"pointer",color:t.accent}} onClick={()=>setClienteDetalle(c)}>{c.nombre}</td>
                        <td style={S.td}>{svcLabel(c.servicio)}</td>
                        <td style={S.td}>{c.vencimiento?formatDate(c.vencimiento):"-"}</td>
                        <td style={S.td}>{c.vencimiento!=null?c.dias:"-"}</td>
                        <td style={S.td}><span style={badgeStyle(c.estadoSistema)}>{c.estadoSistema==="gracia"?"EN GRACIA":c.estadoSistema.toUpperCase()}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={vencPag.page} totalPages={vencPag.totalPages} setPage={vencPag.setPage} sectionRef={vencRef} t={t}/>
            </div>

            {/* Deudores */}
            <div ref={deudRef} style={{...S.card,marginBottom:24}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:10}}>
                <div>
                  <h3 style={{margin:0,color:t.text,fontWeight:800,fontSize:18}}>Deudores</h3>
                  {deudores.length>0&&<div style={{color:"#ef4444",fontSize:13,fontWeight:700,marginTop:4}}>Deuda total acumulada: <strong>USD {totalDeuda}</strong></div>}
                </div>
                <button style={{...btn(false),padding:"8px 14px",fontSize:13}}
                  onClick={()=>exportXLSX(deudores.map(c=>{const d=cronogramaDeuda(c,ingresos);return {...c,fecha_cuota:d.fecha||"",dias_hasta_pago:d.dias??""};}),[
                    {key:"nombre",label:"Nombre"},{key:"email",label:"Email"},{key:"servicio",label:"Servicio"},
                    {key:"monto",label:"Servicio pagado"},{key:"deuda_restante",label:"Resta"},
                    {key:"fecha_cuota",label:"Vencimiento cuota"},{key:"dias_hasta_pago",label:"Días hasta pago"},{key:"notas",label:"Notas"},
                  ],"deudores_seminario_cripto.xlsx")}>
                  Exportar Excel
                </button>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={S.table}>
                  <thead><TableHeader cols={["Cliente","Servicio pagado","Resta","Próximo pago","Notas","Acciones"]} t={t}/></thead>
                  <tbody>
                    {deudPag.rows.map(c=>{
                      const {dias}=cronogramaDeuda(c,ingresos);
                      const deudaVencida=dias!=null&&dias<0;
                      return(
                      <tr key={c.id}>
                        <td style={{...S.td,fontWeight:700,cursor:"pointer",color:t.accent}} onClick={()=>setClienteDetalle(c)}>{c.nombre}</td>
                        <td style={S.td}>USD {c.monto}</td>
                        <td style={{...S.td,color:"#ef4444",fontWeight:700}}>USD {c.deuda_restante}</td>
                        <td style={S.td}>
                          <span style={{display:"inline-flex",alignItems:"center",padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:800,
                            background:deudaVencida?"#fef3f2":"#f8fafc",
                            color:deudaVencida?"#b42318":"#067647",
                            border:`1px solid ${deudaVencida?"#fecdca":t.cardBorder}`}}>
                            {etiquetaCronogramaDeuda(dias)}
                          </span>
                        </td>
                        <td style={S.td}>{c.notas||"-"}</td>
                        <td style={S.td}>
                          <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                            <button style={{...btn(false,true),padding:"6px 12px",fontSize:12}} onClick={()=>setPagoCliente(c)}>Registrar pago</button>
                            <button
                              title="No paga el saldo anual restante y se pasa a mensual"
                              style={{...btn(false),padding:"6px 12px",fontSize:12}}
                              onClick={()=>askConfirm("Pasar anual a mensual",`¿Marcar como impago el saldo restante de ${c.nombre}? Se elimina la deuda, pasa a Plan trader y el sistema calcula automáticamente el vencimiento con monto pagado ÷ USD ${svcAmount("mensual")}, redondeado hacia abajo.`,()=>marcarSaldoAnualImpago(c),{label:"Pasar a mensual"})}
                            >Impago</button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
                {!deudores.length&&<div style={{padding:24,textAlign:"center",color:t.textMuted}}>Sin deudores registrados.</div>}
              </div>
              <Pagination page={deudPag.page} totalPages={deudPag.totalPages} setPage={deudPag.setPage} sectionRef={deudRef} t={t}/>
            </div>

            {/* Clases */}
            <div ref={clasesRef} style={{...S.card,marginBottom:24}}>
              <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:16}}>Clases</h3>
              <div style={{overflowX:"auto"}}>
                <table style={S.table}>
                  <thead><TableHeader cols={["Alumno","Inicio","Mes","Monto","Estado","Notas","Acción"]} t={t}/></thead>
                  <tbody>
                    {clasPag.rows.map(c=>(
                      <tr key={c.id}>
                        <td style={{...S.td,fontWeight:700,cursor:"pointer",color:t.accent}} onClick={()=>setClienteDetalle(c)}>{c.nombre}</td>
                        <td style={S.td}>{formatDate(c.fecha_inicio)}</td>
                        <td style={S.td}>{monthLabel(monthKey(c.fecha_inicio))}</td>
                        <td style={{...S.td,color:t.accent,fontWeight:700}}>USD {c.monto}</td>
                        <td style={S.td}><span style={badgeStyle(c.estado_manual==="finalizado"?"finalizado":"activo")}>{c.estado_manual==="finalizado"?"FINALIZADO":"ACTIVO"}</span></td>
                        <td style={S.td}>{c.notas||"-"}</td>
                        <td style={S.td}>
                          <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                            <button title="Renovación rápida" style={{...btn(true),padding:"6px 10px",fontSize:12}} onClick={()=>askConfirm("Renovar clases",`¿Registrar una nueva renovación de clases para ${c.nombre}?`,null,{label:"Renovar",showVendedor:true,showFecha:true,fechaDefault:toISODate(getToday()),montoDefault:(isCurso(c.servicio)||isOmaha(c.servicio))?svcAmount(c.servicio):c.monto,onConfirmFn:(v,m,f,p)=>renovarRapido(c,v,m,f,p)})}>✔</button>
                            {c.estado_manual==="finalizado"?(
                              <span style={{fontSize:12,color:t.textMuted,fontWeight:700}}>Consolidada</span>
                            ):(
                              <button title="Marcar clases como finalizadas" style={{...btn(false,true),padding:"6px 12px",fontSize:12}} onClick={()=>askConfirm("Finalizar clases",`¿Marcar las clases de ${c.nombre} como finalizadas? El ingreso y el historial se conservan.`,()=>finalizarClases(c),{label:"Finalizar"})}>Finalizar</button>
                            )}
                            <button title="Eliminar" style={{...btn(false),padding:"6px 10px",fontSize:12}} onClick={()=>askConfirm("Eliminar cliente",`¿Eliminar a ${c.nombre}? Se conserva el historial y se puede reactivar.`,()=>eliminarClienteConfirmado(c),{danger:true,label:"Eliminar"})}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!clasesList.length&&<div style={{padding:24,textAlign:"center",color:t.textMuted}}>Sin alumnos registrados.</div>}
              </div>
              <Pagination page={clasPag.page} totalPages={clasPag.totalPages} setPage={clasPag.setPage} sectionRef={clasesRef} t={t}/>
            </div>

            {/* Pendientes de transferencia */}
            {pendientesTransferencia.length>0&&(
              <div ref={pendRef} style={{...S.card,marginBottom:24,border:`1px solid ${t.cardBorder}`,background:t.cardBg}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
                  <h3 style={{margin:0,color:t.text,fontWeight:800,fontSize:17}}>
                    Ventas pendientes de recepción
                    <span style={{marginLeft:10,background:"#f5efdd",color:"#8a5a12",borderRadius:999,fontSize:13,fontWeight:800,padding:"3px 10px",border:"1px solid #e6d4af"}}>{pendientesTransferencia.length}</span>
                  </h3>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                    <button type="button" disabled={procesandoPendientesLote} style={{...btn(false),padding:"7px 12px",fontSize:12,opacity:procesandoPendientesLote?0.5:1}}
                      onClick={alternarTodosPendientes}>{todasPendientesMarcadas?"Deseleccionar todo":"Seleccionar todo"}</button>
                    {pendientesMarcadas.length>0&&<>
                      <span style={{fontSize:12,color:t.textMuted}}><strong>{pendientesMarcadas.length} de {pendientesTransferencia.length} seleccionadas</strong> · USD {pendientesMarcadas.reduce((sum,c)=>sum+safeNum(c.monto),0).toLocaleString("es-AR")} · Tocá una venta para destildarla</span>
                      <button type="button" disabled={procesandoPendientesLote} style={{...btn(false,true),padding:"7px 13px",fontSize:12,opacity:procesandoPendientesLote?0.5:1}}
                        onClick={confirmarPendientesSeleccionadas}>
                        {procesandoPendientesLote?"Registrando...":"Marcar seleccionadas recibidas"}
                      </button>
                    </>}
                  </div>
                </div>
                <div style={{display:"grid",gap:8}}>
                  {pendientesTransferencia.map(c=>{
                    const clave=clavePendiente(c);
                    const marcada=pendientesSeleccionados.includes(clave);
                    return (
                    <div key={clave} role="group" aria-label={`Venta pendiente de ${c.nombre}`}
                      tabIndex={procesandoPendientesLote?-1:0}
                      onClick={()=>{if(!procesandoPendientesLote)alternarPendiente(c);}}
                      onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key===" "||e.key==="Enter")){e.preventDefault();if(!procesandoPendientesLote)alternarPendiente(c);}}}
                      style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",borderRadius:12,background:marcada?(t.dark?"#142438":"#fff7e8"):(t.dark?"#101827":"#ffffff"),border:`1px solid ${marcada?t.accent:t.cardBorder}`,borderLeft:"4px solid #c8911f",gap:10,flexWrap:"wrap",cursor:procesandoPendientesLote?"not-allowed":"pointer"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <input type="checkbox" checked={marcada} disabled={procesandoPendientesLote}
                          onClick={e=>e.stopPropagation()}
                          onChange={()=>alternarPendiente(c)}
                          aria-label={`Seleccionar o desmarcar venta pendiente de ${c.nombre}, ${c.monto} dólares, vendedor ${c.vendedor}`}
                          style={{width:20,height:20,accentColor:t.accent,cursor:"pointer",flexShrink:0}}/>
                        <span>
                          <span style={{fontWeight:700,color:t.text,fontSize:14}}>{c.nombre}</span>
                          <span style={{color:t.textMuted,fontSize:12,marginLeft:10}}>{svcLabel(c.servicio)} · {c.monto} USD</span>
                        </span>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                        <span style={{fontSize:12,fontWeight:700,color:"#8a5a12",padding:"3px 10px",borderRadius:999,background:"#f7f0df",border:"1px solid #e7d8b1"}}>{c.vendedor}</span>
                        <span style={{fontSize:12,color:t.textMuted}}>{formatDate(c.fecha_inicio)}</span>
                        <button type="button" disabled={procesandoPendientesLote} style={{...btn(false,true),padding:"6px 14px",fontSize:12,opacity:procesandoPendientesLote?0.5:1}}
                          onClick={e=>{e.stopPropagation();askConfirm("Marcar como recibido",`¿Confirmás que ${c.vendedor} ya transfirió ${c.monto} USD por ${c.nombre}?`,null,{label:"Recibido ✓",showRecibeFinal:true,onConfirmFn:(recibeFinal)=>marcarTransferido(c.id,c,recibeFinal)});}}>
                          Marcar recibido
                        </button>
                      </div>
                    </div>
                  )})}
                </div>
              </div>
            )}

            {/* Resumen mensual */}
            <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr)",gap:24}}>
              <div style={S.card}>
                <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:16}}>Resumen mensual</h3>
                <div className="sc-table-wrap" style={{overflowX:"auto"}}>
                  <table style={S.table}>
                    <thead><TableHeader cols={["Mes","Plan trader","Plan inversor","Omaha Gold","Omaha Platinum","Clases","Publicidad","Qubits","Total","Tendencia"]} t={t}/></thead>
                    <tbody>
                      {resumenConTrend.map(r=>(
                        <tr key={r.key}>
                          <td style={{...S.td,fontWeight:700}}>{monthLabel(r.key)}</td>
                          <td style={S.td}>USD {r.mensual}</td>
                          <td style={S.td}>USD {r.anual}</td><td style={S.td}>USD {r.omaha_gold}</td><td style={S.td}>USD {r.omaha_platinum}</td>
                          <td style={S.td}>USD {r.clases}</td>
                          <td style={S.td}>USD {r.publicidad}</td>
                          <td style={S.td}>USD {r.qubits}</td>
                          <td style={{...S.td,fontWeight:800,color:t.accent}}>USD {r.total}</td>
                          <td style={S.td}>
                            {r.trend!=null&&<span style={{fontSize:12,fontWeight:700,color:r.trend>0?"#22c55e":r.trend<0?"#ef4444":t.textMuted}}>{r.trend>0?"↑":r.trend<0?"↓":"→"} {Math.abs(r.trend)}%</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div style={S.card}>
                <h3 style={{marginTop:0,color:t.text,fontWeight:800,fontSize:18,marginBottom:16}}>Vista rápida</h3>
                <div style={{display:"grid",gap:16}}>
                  {resumenConTrend.map(r=>{
                    const pct=Math.max((r.total/maxTotal)*100,4);
                    return(
                      <div key={r.key}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:14,color:t.text}}>
                          <span style={{fontWeight:600}}>{monthLabel(r.key)}</span>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            {r.trend!=null&&<span style={{fontSize:11,fontWeight:700,color:r.trend>0?"#22c55e":r.trend<0?"#ef4444":t.textMuted}}>{r.trend>0?"↑":r.trend<0?"↓":"→"}{Math.abs(r.trend)}%</span>}
                            <strong style={{color:t.accent}}>USD {r.total}</strong>
                          </div>
                        </div>
                        <div style={{height:8,background:t.barBg,borderRadius:999,overflow:"hidden"}}>
                          <div style={{width:`${pct}%`,height:"100%",background:t.accentGrad,borderRadius:999}}/>
                        </div>
                        <div style={{marginTop:5,color:t.textMuted,fontSize:12}}>Mensuales: {r.vM} · Anuales: {r.vA} · Clases: {r.vC} · Publicidad: {r.vP} · Omaha: {r.vG+r.vO} (Gold: {r.vG} · Platinum: {r.vO}) · Qubits: {r.vQ}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
