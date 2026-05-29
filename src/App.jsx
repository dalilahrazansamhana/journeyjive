import { useState, useMemo, useEffect, useRef, useCallback } from "react";

// ─── THEME ────────────────────────────────────────────────────────────────────
const T = {
  bg: "#F7F6F2",
  surface: "#FFFFFF",
  border: "#E8E5DE",
  borderStrong: "#D0CCC0",
  text: "#1A1916",
  textMid: "#5C5A54",
  textMute: "#9B9890",
  accent: "#2A5C45",
  accentLight: "#E8F2EC",
  accentText: "#1A3D2E",
  navy: "#1C2B3A",
  navyLight: "#253648",
  gold: "#C9973A",
  goldLight: "#FBF3E4",
  danger: "#C0392B",
  dangerLight: "#FDECEA",
  warning: "#D97706",
  warningLight: "#FEF3C7",
  info: "#1D6FA4",
  infoLight: "#E0F0FB",
  purple: "#6D3A9C",
  purpleLight: "#F3ECF9",
};

const STATUS_MAP = {
  reservation: {
    confirmed:    { label: "Confirmed",    c: T.accent,   bg: T.accentLight },
    pending:      { label: "Pending",      c: T.warning,  bg: T.warningLight },
    "checked-in": { label: "Checked In",   c: T.info,     bg: T.infoLight },
    "checked-out":{ label: "Checked Out",  c: T.textMid,  bg: "#F0EEE8" },
    cancelled:    { label: "Cancelled",    c: T.danger,   bg: T.dangerLight },
  },
  payment: {
    paid:    { label: "Lunas",   c: T.accent,  bg: T.accentLight },
    partial: { label: "DP",      c: T.warning, bg: T.warningLight },
    unpaid:  { label: "Belum",   c: T.danger,  bg: T.dangerLight },
  },
  task: {
    todo:        { label: "To Do",      c: T.textMid,  bg: "#F0EEE8"   },
    "in-progress":{ label: "On Going", c: T.info,     bg: T.infoLight },
    done:        { label: "Done",       c: T.accent,   bg: T.accentLight },
    overdue:     { label: "Overdue",    c: T.danger,   bg: T.dangerLight },
  },
  content: {
    idea:     { label: "Idea",     c: T.textMid, bg: "#F0EEE8"    },
    shooting: { label: "Shooting", c: T.warning, bg: T.warningLight },
    editing:  { label: "Editing",  c: T.info,    bg: T.infoLight  },
    review:   { label: "Review",   c: T.purple,  bg: T.purpleLight },
    approved: { label: "Approved", c: T.accent,  bg: T.accentLight },
    posted:   { label: "Posted",   c: T.textMid, bg: "#F0EEE8"    },
  },
  property: {
    active:      { label: "Aktif",       c: T.accent,  bg: T.accentLight },
    maintenance: { label: "Maintenance", c: T.warning, bg: T.warningLight },
    inactive:    { label: "Nonaktif",    c: T.danger,  bg: T.dangerLight },
  },
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const USERS = [
  { id: "u1", name: "Admin",         email: "admin@journeyjive.id",  role: "admin",       avatar: "AD", color: "#1C2B3A" },
  { id: "u2", name: "Dewi Rahayu",   email: "dewi@journeyjive.id",   role: "reservation", avatar: "DR", color: T.accent },
  { id: "u3", name: "Budi Santoso",  email: "budi@journeyjive.id",   role: "content",     avatar: "BS", color: T.purple },
  { id: "u4", name: "Pak Hendra",    email: "hendra@owner.id",    role: "owner",       avatar: "PH", color: T.gold },
];

const INIT_PROPS = [
  { id:"p1", name:"Villa Canggu Breeze",  location:"Canggu, Bali",    owner:"Pak Hendra", ownerContact:"+62 812-0001-0001", platforms:["Airbnb","Booking.com"], status:"active",      pricingNotes:"Peak: Rp 3.5jt/night · Low: Rp 2.2jt/night", checkInGuide:"Kode pintu: 1234. Handuk di lemari kiri. Pool heater aktif 06–22.", internalNotes:"Owner prefer laporan tiap Senin pagi. Tamu sangat puas dengan kolam.", createdAt:"2024-01-10", bedrooms:3, bathrooms:3, maxGuests:6 },
  { id:"p2", name:"Villa Seminyak Garden",location:"Seminyak, Bali",   owner:"Bu Sari",    ownerContact:"+62 813-0002-0002", platforms:["Airbnb","Direct"],       status:"active",      pricingNotes:"Peak: Rp 4.8jt/night · Low: Rp 3.0jt/night", checkInGuide:"Staff on-site 24 jam. Sarapan tersedia 07.00–10.00.", internalNotes:"Butuh approval owner untuk diskon > 20%.", createdAt:"2024-02-05", bedrooms:4, bathrooms:4, maxGuests:8 },
  { id:"p3", name:"Villa Uluwatu Cliff",  location:"Uluwatu, Bali",    owner:"Mr. James",  ownerContact:"+62 811-0003-0003", platforms:["Airbnb","Expedia","Booking.com"], status:"active", pricingNotes:"Peak: Rp 6.0jt/night · Low: Rp 4.0jt/night", checkInGuide:"Akses via jalur privat. Wajib konfirmasi ETA tamu H-1.", internalNotes:"No smoking policy ketat. Owner di Australia, komunikasi via email.", createdAt:"2024-03-15", bedrooms:5, bathrooms:5, maxGuests:10 },
  { id:"p4", name:"Villa Ubud Forest",    location:"Ubud, Bali",       owner:"Pak Wayan",  ownerContact:"+62 814-0004-0004", platforms:["Airbnb"],                status:"maintenance", pricingNotes:"Peak: Rp 2.8jt/night · Low: Rp 1.8jt/night", checkInGuide:"Kunci di safety box. Password dikirim via WA H-1.", internalNotes:"Renov kamar mandi selesai akhir Juni 2025.", createdAt:"2024-04-20", bedrooms:2, bathrooms:2, maxGuests:4 },
];

const INIT_RES = [
  { id:"r1", propertyId:"p1", guestName:"Sarah Johnson",    guestEmail:"sarah.j@email.com",   checkIn:"2025-05-29", checkOut:"2025-06-02", nights:4, source:"Airbnb",      status:"checked-in", paymentStatus:"paid",    amount:14000000, staffId:"u2", guestNotes:"Honeymoon trip, minta dekorasi bunga & wine.", createdAt:"2025-05-20" },
  { id:"r2", propertyId:"p2", guestName:"Mark & Lisa Chen", guestEmail:"markchen@email.com",  checkIn:"2025-05-30", checkOut:"2025-06-05", nights:6, source:"Direct",      status:"confirmed",  paymentStatus:"partial", amount:18000000, staffId:"u2", guestNotes:"Bawa bayi 6 bulan, butuh baby cot & sterilizer.", createdAt:"2025-05-22" },
  { id:"r3", propertyId:"p3", guestName:"Alex Turner",      guestEmail:"alex.t@email.com",    checkIn:"2025-06-01", checkOut:"2025-06-04", nights:3, source:"Booking.com", status:"pending",    paymentStatus:"unpaid",  amount:18000000, staffId:"u2", guestNotes:"", createdAt:"2025-05-25" },
  { id:"r4", propertyId:"p1", guestName:"Yuki Tanaka",      guestEmail:"yuki@email.com",      checkIn:"2025-06-10", checkOut:"2025-06-15", nights:5, source:"Airbnb",      status:"confirmed",  paymentStatus:"paid",    amount:17500000, staffId:"u2", guestNotes:"Vegetarian, minta rekomendasi restoran.", createdAt:"2025-05-26" },
  { id:"r5", propertyId:"p2", guestName:"David Smith",      guestEmail:"d.smith@email.com",   checkIn:"2025-05-15", checkOut:"2025-05-20", nights:5, source:"Airbnb",      status:"checked-out",paymentStatus:"paid",    amount:15000000, staffId:"u2", guestNotes:"", createdAt:"2025-05-10" },
  { id:"r6", propertyId:"p3", guestName:"Priya Patel",      guestEmail:"priya@email.com",     checkIn:"2025-06-20", checkOut:"2025-06-25", nights:5, source:"Expedia",     status:"confirmed",  paymentStatus:"paid",    amount:24000000, staffId:"u2", guestNotes:"Anniversary trip. Suka wine merah.", createdAt:"2025-05-28" },
  { id:"r7", propertyId:"p2", guestName:"Kenji Watanabe",   guestEmail:"kenji.w@email.com",   checkIn:"2025-06-08", checkOut:"2025-06-12", nights:4, source:"Airbnb",      status:"confirmed",  paymentStatus:"paid",    amount:12000000, staffId:"u2", guestNotes:"", createdAt:"2025-05-27" },
];

const INIT_TASKS = [
  { id:"t1", title:"Update pricing Villa Canggu Q3",        propertyId:"p1", assignedTo:"u2", priority:"high",   status:"overdue",     dueDate:"2025-05-25", description:"Review kompetitor dan update semua OTA platform sebelum peak season Juli." },
  { id:"t2", title:"Foto shoot Villa Seminyak — kamar baru",propertyId:"p2", assignedTo:"u3", priority:"high",   status:"in-progress", dueDate:"2025-06-03", description:"Foto ulang kamar master setelah renovasi. Koordinasi dengan Budi." },
  { id:"t3", title:"Balas review Airbnb — David Smith",     propertyId:"p2", assignedTo:"u2", priority:"normal", status:"todo",        dueDate:"2025-05-31", description:"Review bintang 4, ada keluhan soal AC noise. Respon profesional & empati." },
  { id:"t4", title:"Update SOP check-in Villa Uluwatu",     propertyId:"p3", assignedTo:"u2", priority:"normal", status:"todo",        dueDate:"2025-06-05", description:"Tambahkan prosedur tamu dengan mobil rental dan parkir cliffside." },
  { id:"t5", title:"Koordinasi renovasi Villa Ubud",        propertyId:"p4", assignedTo:"u2", priority:"low",    status:"in-progress", dueDate:"2025-06-20", description:"Koordinasi kontraktor, target selesai akhir Juni. Update owner mingguan." },
  { id:"t6", title:"Laporan bulanan Mei — semua owner",     propertyId:null, assignedTo:"u1", priority:"high",   status:"todo",        dueDate:"2025-06-01", description:"Recap occupancy, revenue, highlight, dan action items bulan Juni." },
  { id:"t7", title:"Pasang smart lock Villa Canggu",        propertyId:"p1", assignedTo:"u2", priority:"normal", status:"done",        dueDate:"2025-05-28", description:"Instalasi Yale smart lock di pintu utama dan pool gate." },
];

const INIT_CONTENT = [
  { id:"c1", propertyId:"p1", title:"Reel — Sunset dari rooftop Canggu",         type:"reel",     status:"shooting", shootDate:"2025-05-31", postingDate:"2025-06-05", platform:"Instagram", assignedTo:"u3", description:"Magic hour drone + handheld. Musik upbeat tropical." },
  { id:"c2", propertyId:"p2", title:"Carousel — Before/After kamar Seminyak",    type:"carousel", status:"editing",  shootDate:"2025-05-28", postingDate:"2025-06-03", platform:"Instagram", assignedTo:"u3", description:"10 foto before/after renovasi kamar master." },
  { id:"c3", propertyId:"p3", title:"Video tour — Villa Uluwatu Cliff",           type:"video",    status:"review",   shootDate:"2025-05-25", postingDate:"2025-06-01", platform:"YouTube",   assignedTo:"u3", description:"Full walkthrough 3–5 menit untuk listing YouTube." },
  { id:"c4", propertyId:"p1", title:"Story — Behind the scenes breakfast",        type:"story",    status:"idea",     shootDate:"2025-06-07", postingDate:"2025-06-08", platform:"Instagram", assignedTo:"u3", description:"Konten otentik persiapan sarapan tamu." },
  { id:"c5", propertyId:"p2", title:"Post — 5 Tips liburan di Seminyak",          type:"post",     status:"approved", shootDate:null,         postingDate:"2025-06-02", platform:"Instagram", assignedTo:"u3", description:"Infografis tips spot terbaik dekat villa." },
  { id:"c6", propertyId:"p3", title:"Reel — Cliff view saat golden hour",         type:"reel",     status:"idea",     shootDate:"2025-06-10", postingDate:"2025-06-15", platform:"Instagram", assignedTo:"u3", description:"Drone shot tebing Uluwatu saat golden hour." },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = (n) => n >= 1000000 ? `Rp ${(n/1000000).toFixed(1)}jt` : `Rp ${n.toLocaleString("id-ID")}`;
const fmtDate = (d) => d ? new Date(d+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}) : "—";
const fmtShort = (d) => d ? new Date(d+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"short"}) : "—";
const TODAY = "2025-05-29";
const isBefore = (d, ref = TODAY) => d < ref;
const isToday = (d) => d === TODAY;
const isSoon = (d) => d > TODAY && d <= "2025-06-02";
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

// ─── PRIMITIVES ───────────────────────────────────────────────────────────────
const Chip = ({ label, color, bg, size = 11 }) => (
  <span style={{ display:"inline-flex", alignItems:"center", padding:"3px 9px", borderRadius:20, fontSize:size, fontWeight:600, color, background:bg, whiteSpace:"nowrap" }}>{label}</span>
);
const StatusChip = ({ type, value }) => {
  const s = STATUS_MAP[type]?.[value] || { label: value, c: T.textMid, bg: "#F0EEE8" };
  return <Chip label={s.label} color={s.c} bg={s.bg} />;
};
const Dot = ({ color, size=8 }) => <span style={{ width:size, height:size, borderRadius:"50%", background:color, display:"inline-block", flexShrink:0 }} />;
const Divider = ({ my=12 }) => <div style={{ height:1, background:T.border, margin:`${my}px 0` }} />;

const Avatar = ({ initials, color, size=32 }) => (
  <div style={{ width:size, height:size, borderRadius:"50%", background:color+"22", color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.35, fontWeight:700, flexShrink:0, letterSpacing:"-0.5px" }}>{initials}</div>
);

const Btn = ({ children, onClick, variant="secondary", size="md", disabled, style={} }) => {
  const base = { display:"inline-flex", alignItems:"center", gap:6, border:"none", cursor: disabled?"not-allowed":"pointer", fontWeight:600, transition:"all .15s", opacity: disabled?0.5:1, ...style };
  const sizes = { sm:{ padding:"5px 12px", fontSize:12, borderRadius:6 }, md:{ padding:"8px 16px", fontSize:13, borderRadius:8 }, lg:{ padding:"11px 22px", fontSize:14, borderRadius:10 } };
  const variants = {
    primary:   { background:T.navy,   color:"#fff",      border:"1px solid "+T.navy },
    secondary: { background:T.surface, color:T.text,     border:"1px solid "+T.border },
    accent:    { background:T.accent,  color:"#fff",      border:"1px solid "+T.accent },
    ghost:     { background:"transparent", color:T.textMid, border:"1px solid transparent" },
    danger:    { background:T.dangerLight, color:T.danger, border:"1px solid "+T.danger+"44" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...sizes[size], ...variants[variant] }}>{children}</button>;
};

const Badge = ({ label, color, bg }) => (
  <span style={{ padding:"2px 8px", borderRadius:4, fontSize:11, fontWeight:600, color, background:bg }}>{label}</span>
);

// ─── FORM COMPONENTS ─────────────────────────────────────────────────────────
const inputBase = { width:"100%", padding:"9px 12px", border:`1px solid ${T.border}`, borderRadius:8, fontSize:13, outline:"none", background:T.surface, boxSizing:"border-box", color:T.text, fontFamily:"inherit" };

const Field = ({ label, hint, children }) => (
  <div style={{ marginBottom:14 }}>
    <div style={{ fontSize:12, fontWeight:600, color:T.textMid, marginBottom:5 }}>{label}</div>
    {children}
    {hint && <div style={{ fontSize:11, color:T.textMute, marginTop:3 }}>{hint}</div>}
  </div>
);

const FInput = ({ label, hint, ...props }) => (
  <Field label={label} hint={hint}>
    <input {...props} style={{ ...inputBase, ...props.style }} />
  </Field>
);
const FSelect = ({ label, hint, children, ...props }) => (
  <Field label={label} hint={hint}>
    <select {...props} style={{ ...inputBase }}>{children}</select>
  </Field>
);
const FTextarea = ({ label, hint, ...props }) => (
  <Field label={label} hint={hint}>
    <textarea {...props} style={{ ...inputBase, resize:"vertical", minHeight:72, ...props.style }} />
  </Field>
);

// ─── MODAL ────────────────────────────────────────────────────────────────────
const Modal = ({ title, subtitle, onClose, width=560, children, footer }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:20, backdropFilter:"blur(2px)" }} onClick={e => e.target===e.currentTarget && onClose()}>
    <div style={{ background:T.surface, borderRadius:14, width:"100%", maxWidth:width, maxHeight:"92vh", overflowY:"auto", boxShadow:"0 24px 80px rgba(0,0,0,0.18)", display:"flex", flexDirection:"column" }}>
      <div style={{ padding:"18px 22px 16px", borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexShrink:0 }}>
        <div>
          <div style={{ fontWeight:700, fontSize:16, color:T.text }}>{title}</div>
          {subtitle && <div style={{ fontSize:12, color:T.textMute, marginTop:2 }}>{subtitle}</div>}
        </div>
        <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:T.textMute, lineHeight:1, padding:"0 2px" }}>✕</button>
      </div>
      <div style={{ padding:"18px 22px", flex:1, overflowY:"auto" }}>{children}</div>
      {footer && <div style={{ padding:"12px 22px 18px", borderTop:`1px solid ${T.border}`, flexShrink:0 }}>{footer}</div>}
    </div>
  </div>
);

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
const Empty = ({ icon, title, desc, action }) => (
  <div style={{ textAlign:"center", padding:"48px 24px", color:T.textMute }}>
    <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
    <div style={{ fontWeight:600, fontSize:15, color:T.textMid, marginBottom:6 }}>{title}</div>
    <div style={{ fontSize:13, marginBottom:action?16:0 }}>{desc}</div>
    {action}
  </div>
);

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
const NAVS = [
  { id:"dashboard",    icon:"⊞",  label:"Dashboard" },
  { id:"properties",   icon:"⌂",  label:"Properties" },
  { id:"reservations", icon:"◫",  label:"Reservations" },
  { id:"tasks",        icon:"⊡",  label:"Tasks" },
  { id:"content",      icon:"◈",  label:"Content" },
  { id:"team",         icon:"◎",  label:"Team" },
];

const Sidebar = ({ active, onNav, user, collapsed, setCollapsed, unread }) => (
  <div style={{ width:collapsed?60:224, background:T.navy, display:"flex", flexDirection:"column", transition:"width .2s ease", flexShrink:0, overflow:"hidden" }}>
    {/* Logo */}
    <div onClick={() => setCollapsed(c=>!c)} style={{ padding:"18px 16px 14px", display:"flex", alignItems:"center", gap:10, cursor:"pointer", borderBottom:`1px solid ${T.navyLight}` }}>
      <div style={{ width:30, height:30, borderRadius:8, background:"linear-gradient(135deg,#2A5C45,#4A9070)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>🏡</div>
      {!collapsed && <div>
        <div style={{ color:"#fff", fontWeight:700, fontSize:15, letterSpacing:"-0.3px" }}>JourneyJive</div>
        <div style={{ color:"#64748b", fontSize:10, letterSpacing:"0.04em" }}>PROPERTY MANAGEMENT</div>
      </div>}
    </div>
    {/* Nav */}
    <nav style={{ flex:1, padding:"10px 8px", overflowY:"auto" }}>
      {NAVS.map(n => {
        const isActive = active===n.id;
        const badge = n.id==="tasks" && unread.tasks>0 ? unread.tasks : n.id==="reservations" && unread.res>0 ? unread.res : 0;
        return (
          <button key={n.id} onClick={()=>onNav(n.id)} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:8, border:"none", cursor:"pointer", background: isActive?"rgba(255,255,255,0.1)":"transparent", color: isActive?"#fff":"#94a3b8", fontSize:13, fontWeight: isActive?600:400, marginBottom:2, transition:"all .15s", textAlign:"left", position:"relative" }}>
            <span style={{ fontSize:17, width:20, textAlign:"center", flexShrink:0 }}>{n.icon}</span>
            {!collapsed && <span style={{ whiteSpace:"nowrap", flex:1 }}>{n.label}</span>}
            {!collapsed && badge>0 && <span style={{ background:T.danger, color:"#fff", borderRadius:10, padding:"1px 6px", fontSize:10, fontWeight:700 }}>{badge}</span>}
            {collapsed && badge>0 && <span style={{ position:"absolute", top:4, right:4, width:8, height:8, background:T.danger, borderRadius:"50%" }} />}
          </button>
        );
      })}
    </nav>
    {/* User */}
    <div style={{ padding:"12px 10px", borderTop:`1px solid ${T.navyLight}` }}>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <Avatar initials={user.avatar} color="#fff" size={32} />
        {!collapsed && <div style={{ overflow:"hidden", flex:1 }}>
          <div style={{ fontSize:12, fontWeight:600, color:"#e2e8f0", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{user.name}</div>
          <div style={{ fontSize:10, color:"#64748b", textTransform:"capitalize" }}>{user.role==="reservation"?"Res. Staff":user.role}</div>
        </div>}
      </div>
    </div>
  </div>
);

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
const PAGE_TITLES = { dashboard:"Dashboard", properties:"Properties", reservations:"Reservations", tasks:"Task Board", content:"Content Pipeline", team:"Team" };

const TopBar = ({ page, onAdd, addLabel, search, setSearch, showSearch }) => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24, gap:12 }}>
    <div>
      <h1 style={{ fontSize:22, fontWeight:700, margin:"0 0 2px", color:T.text, letterSpacing:"-0.5px" }}>{PAGE_TITLES[page]}</h1>
      <div style={{ fontSize:12, color:T.textMute }}>Kamis, 29 Mei 2025</div>
    </div>
    <div style={{ display:"flex", gap:10, alignItems:"center" }}>
      {showSearch && <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari..." style={{ padding:"8px 14px", border:`1px solid ${T.border}`, borderRadius:8, fontSize:13, outline:"none", width:200, background:T.surface, color:T.text }} />}
      {onAdd && <Btn variant="primary" onClick={onAdd}>+ {addLabel}</Btn>}
    </div>
  </div>
);

// ─── STAT CARD ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, subColor, icon, accent }) => (
  <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:"18px 20px", borderTop:`3px solid ${accent||T.border}` }}>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
      <div style={{ fontSize:11, fontWeight:600, color:T.textMute, letterSpacing:"0.04em", textTransform:"uppercase" }}>{label}</div>
      <span style={{ fontSize:20 }}>{icon}</span>
    </div>
    <div style={{ fontSize:30, fontWeight:700, color:T.text, margin:"8px 0 4px", lineHeight:1 }}>{value}</div>
    {sub && <div style={{ fontSize:12, color:subColor||T.textMute }}>{sub}</div>}
  </div>
);

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = ({ props, res, tasks, content }) => {
  const todayCI = res.filter(r=>r.checkIn===TODAY && r.status!=="cancelled");
  const todayCO = res.filter(r=>r.checkOut===TODAY && r.status!=="cancelled");
  const active  = res.filter(r=>r.status==="confirmed"||r.status==="checked-in");
  const pending = tasks.filter(t=>t.status!=="done");
  const overdue = tasks.filter(t=>t.status==="overdue");
  const upcoming = res.filter(r=>r.checkIn>=TODAY && r.status!=="cancelled" && r.status!=="checked-out").sort((a,b)=>a.checkIn.localeCompare(b.checkIn)).slice(0,5);
  const totalRevMay = res.filter(r=>r.checkIn.startsWith("2025-05")).reduce((s,r)=>s+r.amount,0);
  const activeProps = props.filter(p=>p.status==="active");
  const needReview = content.filter(c=>c.status==="review");
  const getProp = id => props.find(p=>p.id===id);

  // Occupancy overview
  const occupancyData = activeProps.map(p => {
    const propRes = res.filter(r=>r.propertyId===p.id && r.status!=="cancelled" && r.status!=="checked-out");
    return { ...p, bookings: propRes.length };
  });

  return (
    <div>
      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:22 }}>
        <StatCard label="Revenue Mei" value={fmt(totalRevMay)} sub={`${res.filter(r=>r.checkIn.startsWith("2025-05")).length} booking`} subColor={T.textMute} icon="💰" accent={T.gold} />
        <StatCard label="Booking Aktif" value={active.length} sub={`${todayCI.length} check-in hari ini`} subColor={T.accent} icon="🏡" accent={T.accent} />
        <StatCard label="Task Pending" value={pending.length} sub={overdue.length>0?`⚠ ${overdue.length} overdue`:"Semua on track"} subColor={overdue.length>0?T.danger:T.accent} icon="✅" accent={overdue.length>0?T.danger:T.accent} />
        <StatCard label="Content Review" value={needReview.length} sub={`${content.filter(c=>c.status!=="posted").length} dalam pipeline`} subColor={T.textMute} icon="📸" accent={T.purple} />
      </div>

      {/* Check-in/out today banner */}
      {(todayCI.length>0 || todayCO.length>0) && (
        <div style={{ background:`linear-gradient(135deg,${T.accent},#3a7a5e)`, borderRadius:12, padding:"14px 20px", marginBottom:22, display:"flex", gap:24, color:"#fff" }}>
          <div>
            <div style={{ fontSize:11, opacity:0.8, fontWeight:600, letterSpacing:"0.05em" }}>CHECK-IN HARI INI</div>
            <div style={{ fontSize:22, fontWeight:700 }}>{todayCI.length} tamu</div>
            {todayCI.map(r=><div key={r.id} style={{ fontSize:12, opacity:0.9 }}>• {r.guestName} — {getProp(r.propertyId)?.name}</div>)}
          </div>
          {todayCO.length>0 && <>
            <div style={{ width:1, background:"rgba(255,255,255,0.2)" }} />
            <div>
              <div style={{ fontSize:11, opacity:0.8, fontWeight:600, letterSpacing:"0.05em" }}>CHECK-OUT HARI INI</div>
              <div style={{ fontSize:22, fontWeight:700 }}>{todayCO.length} tamu</div>
              {todayCO.map(r=><div key={r.id} style={{ fontSize:12, opacity:0.9 }}>• {r.guestName} — {getProp(r.propertyId)?.name}</div>)}
            </div>
          </>}
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1.3fr 1fr", gap:16, marginBottom:16 }}>
        {/* Upcoming check-ins */}
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:18 }}>
          <div style={{ fontWeight:700, fontSize:14, marginBottom:14, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span>🗓 Upcoming Check-ins</span>
            <span style={{ fontSize:11, color:T.textMute, fontWeight:400 }}>{upcoming.length} reservasi</span>
          </div>
          {upcoming.length===0 ? <Empty icon="🏖" title="Tidak ada check-in" desc="Belum ada reservasi mendatang." /> :
          upcoming.map(r=>{
            const p = getProp(r.propertyId);
            const soon = isToday(r.checkIn)||isSoon(r.checkIn);
            return (
              <div key={r.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:`1px solid ${T.bg}` }}>
                <div style={{ width:38, height:38, borderRadius:8, background: soon?T.accentLight:T.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
                  <div style={{ fontSize:14, fontWeight:700, lineHeight:1, color: soon?T.accent:T.textMid }}>{new Date(r.checkIn+"T00:00").getDate()}</div>
                  <div style={{ fontSize:9, color:T.textMute, letterSpacing:"0.03em" }}>{MONTH_NAMES[new Date(r.checkIn+"T00:00").getMonth()]}</div>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, fontSize:13, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.guestName}</div>
                  <div style={{ fontSize:11, color:T.textMute }}>{p?.name} · {r.source}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <StatusChip type="payment" value={r.paymentStatus} />
                  <div style={{ fontSize:10, color:T.textMute, marginTop:2 }}>{r.nights}m</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tasks + Content */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:18, flex:1 }}>
            <div style={{ fontWeight:700, fontSize:14, marginBottom:12 }}>⚡ Task Prioritas</div>
            {pending.slice(0,4).map(t=>(
              <div key={t.id} style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 0", borderBottom:`1px solid ${T.bg}` }}>
                <Dot color={t.priority==="high"?T.danger:t.priority==="normal"?T.warning:T.textMute} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{t.title}</div>
                  <div style={{ fontSize:10, color:T.textMute }}>Due: {fmtShort(t.dueDate)}</div>
                </div>
                <StatusChip type="task" value={t.status} />
              </div>
            ))}
          </div>

          {/* Occupancy mini */}
          <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:18 }}>
            <div style={{ fontWeight:700, fontSize:14, marginBottom:12 }}>📊 Occupancy</div>
            {occupancyData.map(p=>(
              <div key={p.id} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
                  <span style={{ fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:140 }}>{p.name}</span>
                  <span style={{ color:T.textMute }}>{p.bookings} booking</span>
                </div>
                <div style={{ height:5, borderRadius:3, background:T.bg, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${Math.min(100,(p.bookings/4)*100)}%`, background: p.bookings>=3?T.accent:p.bookings>=2?T.warning:T.textMute, borderRadius:3 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content pipeline summary */}
      <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:18 }}>
        <div style={{ fontWeight:700, fontSize:14, marginBottom:14 }}>📸 Content Pipeline</div>
        <div style={{ display:"flex", gap:0, alignItems:"stretch" }}>
          {Object.entries(STATUS_MAP.content).map(([k,v],i,arr)=>{
            const n = content.filter(c=>c.status===k).length;
            return (
              <div key={k} style={{ flex:1, textAlign:"center", display:"flex", alignItems:"center" }}>
                <div style={{ flex:1, padding:"10px 4px", borderRadius:6, background: n>0?v.bg:"transparent", border:`1px solid ${n>0?v.c+"33":T.border}` }}>
                  <div style={{ fontSize:18, fontWeight:700, color:v.c }}>{n}</div>
                  <div style={{ fontSize:10, color:v.c, fontWeight:600 }}>{v.label}</div>
                </div>
                {i<arr.length-1 && <div style={{ fontSize:14, color:T.border, padding:"0 3px" }}>›</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─── PROPERTIES ───────────────────────────────────────────────────────────────
const PLATFORM_COLORS = { Airbnb:{ c:"#C13515",bg:"#FEE8E4" }, "Booking.com":{ c:"#003580",bg:"#E8EEFA" }, Expedia:{ c:"#00355F",bg:"#E0EDF5" }, Direct:{ c:T.accent,bg:T.accentLight }, Other:{ c:T.textMid, bg:"#F0EEE8" } };

const Properties = ({ props, setProps, res }) => {
  const [search, setSearch]     = useState("");
  const [modal, setModal]       = useState(null); // null | "new" | prop object
  const [detail, setDetail]     = useState(null);
  const [form, setForm]         = useState({});
  const f = v => setForm(p=>({...p,...v}));

  const filtered = props.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())||p.location.toLowerCase().includes(search.toLowerCase()));

  const openNew  = () => { setForm({ name:"", location:"", owner:"", ownerContact:"", platforms:"Airbnb", status:"active", pricingNotes:"", checkInGuide:"", internalNotes:"", bedrooms:2, bathrooms:2, maxGuests:4 }); setModal("new"); };
  const openEdit = p  => { setForm({ ...p, platforms: p.platforms.join(", ") }); setModal(p); };

  const save = () => {
    const entry = { ...form, platforms: String(form.platforms).split(",").map(s=>s.trim()).filter(Boolean), bedrooms:+form.bedrooms, bathrooms:+form.bathrooms, maxGuests:+form.maxGuests };
    if (modal==="new") setProps(prev=>[...prev,{ ...entry, id:"p"+Date.now(), createdAt:TODAY }]);
    else setProps(prev=>prev.map(p=>p.id===modal.id?{...p,...entry}:p));
    setModal(null);
  };

  const getPropRes = id => res.filter(r=>r.propertyId===id && r.status!=="cancelled");

  return (
    <div>
      <TopBar page="properties" onAdd={openNew} addLabel="Properti" search={search} setSearch={setSearch} showSearch />

      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:16 }}>
        {filtered.map(p=>{
          const s = STATUS_MAP.property[p.status]||STATUS_MAP.property.active;
          const propRes = getPropRes(p.id);
          const upNext = propRes.filter(r=>r.checkIn>=TODAY).sort((a,b)=>a.checkIn.localeCompare(b.checkIn))[0];
          return (
            <div key={p.id} onClick={()=>setDetail(p)} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:20, cursor:"pointer", transition:"box-shadow .15s" }}
              onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,0.08)"}
              onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
              {/* Header */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:15, fontWeight:700, color:T.text }}>{p.name}</div>
                  <div style={{ fontSize:12, color:T.textMute, marginTop:2 }}>📍 {p.location}</div>
                </div>
                <Chip label={s.label} color={s.c} bg={s.bg} />
              </div>
              {/* Stats row */}
              <div style={{ display:"flex", gap:16, marginBottom:14, padding:"10px 0", borderTop:`1px solid ${T.bg}`, borderBottom:`1px solid ${T.bg}` }}>
                {[{v:p.bedrooms+"",l:"Kamar"},{v:p.bathrooms+"",l:"Kamar Mandi"},{v:p.maxGuests+"",l:"Maks. Tamu"},{v:propRes.length+"",l:"Total Booking"}].map(x=>(
                  <div key={x.l} style={{ textAlign:"center", flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:16, color:T.text }}>{x.v}</div>
                    <div style={{ fontSize:10, color:T.textMute }}>{x.l}</div>
                  </div>
                ))}
              </div>
              {/* Platforms */}
              <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:12 }}>
                {p.platforms.map(pl=>{
                  const pc = PLATFORM_COLORS[pl]||PLATFORM_COLORS.Other;
                  return <span key={pl} style={{ padding:"3px 9px", borderRadius:20, fontSize:11, fontWeight:600, color:pc.c, background:pc.bg }}>{pl}</span>;
                })}
              </div>
              {/* Owner & next booking */}
              <div style={{ fontSize:12, color:T.textMid, marginBottom:8 }}>👤 {p.owner} · {p.ownerContact}</div>
              {upNext && <div style={{ fontSize:11, color:T.textMute, padding:"6px 10px", background:T.bg, borderRadius:6 }}>🗓 Next: {upNext.guestName} ({fmtShort(upNext.checkIn)}→{fmtShort(upNext.checkOut)})</div>}
              {/* Actions */}
              <div style={{ display:"flex", gap:8, marginTop:14 }} onClick={e=>e.stopPropagation()}>
                <Btn size="sm" onClick={()=>openEdit(p)} style={{ flex:1 }}>Edit</Btn>
                <Btn size="sm" variant="danger" onClick={()=>{if(window.confirm("Hapus properti ini?"))setProps(prev=>prev.filter(x=>x.id!==p.id))}}>Hapus</Btn>
              </div>
            </div>
          );
        })}
      </div>
      {filtered.length===0 && <Empty icon="🏡" title="Tidak ada properti" desc="Belum ada properti yang sesuai pencarian." action={<Btn onClick={openNew}>Tambah Properti</Btn>} />}

      {/* Detail drawer */}
      {detail && (
        <Modal title={detail.name} subtitle={detail.location} onClose={()=>setDetail(null)} width={520}
          footer={<div style={{ display:"flex", gap:10 }}><Btn onClick={()=>setDetail(null)} style={{ flex:1 }}>Tutup</Btn><Btn variant="primary" onClick={()=>{openEdit(detail);setDetail(null)}} style={{ flex:1 }}>Edit Properti</Btn></div>}>
          <div style={{ display:"flex", gap:8, marginBottom:14 }}>
            {detail.platforms.map(pl=>{const pc=PLATFORM_COLORS[pl]||PLATFORM_COLORS.Other;return<span key={pl} style={{ padding:"3px 9px",borderRadius:20,fontSize:11,fontWeight:600,color:pc.c,background:pc.bg }}>{pl}</span>;})}
            <Chip label={STATUS_MAP.property[detail.status]?.label||detail.status} color={STATUS_MAP.property[detail.status]?.c||T.textMid} bg={STATUS_MAP.property[detail.status]?.bg||T.bg} />
          </div>
          {[
            { label:"Owner", val:`${detail.owner} · ${detail.ownerContact}` },
            { label:"Kapasitas", val:`${detail.bedrooms} kamar · ${detail.bathrooms} KM mandi · maks. ${detail.maxGuests} tamu` },
          ].map(x=><div key={x.label} style={{ marginBottom:10 }}><div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:2 }}>{x.label}</div><div style={{ fontSize:13,color:T.text }}>{x.val}</div></div>)}
          {[{label:"Pricing Notes",val:detail.pricingNotes},{label:"Check-in Guide",val:detail.checkInGuide},{label:"Internal Notes",val:detail.internalNotes}].map(x=>x.val?(
            <div key={x.label} style={{ marginBottom:10 }}>
              <div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:4 }}>{x.label}</div>
              <div style={{ fontSize:13,color:T.text,padding:"10px 12px",background:T.bg,borderRadius:8,lineHeight:1.6 }}>{x.val}</div>
            </div>
          ):null)}
        </Modal>
      )}

      {/* Edit/New modal */}
      {modal && (
        <Modal title={modal==="new"?"Tambah Properti":"Edit Properti"} onClose={()=>setModal(null)}
          footer={<div style={{ display:"flex",gap:10 }}><Btn onClick={()=>setModal(null)} style={{ flex:1 }}>Batal</Btn><Btn variant="primary" onClick={save} style={{ flex:1 }}>Simpan</Btn></div>}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 14px" }}>
            <div style={{ gridColumn:"1/-1" }}><FInput label="Nama Properti" value={form.name||""} onChange={e=>f({name:e.target.value})} placeholder="Villa Canggu Breeze" /></div>
            <div style={{ gridColumn:"1/-1" }}><FInput label="Lokasi" value={form.location||""} onChange={e=>f({location:e.target.value})} placeholder="Canggu, Bali" /></div>
            <FInput label="Nama Owner" value={form.owner||""} onChange={e=>f({owner:e.target.value})} />
            <FInput label="Kontak Owner" value={form.ownerContact||""} onChange={e=>f({ownerContact:e.target.value})} />
            <div style={{ gridColumn:"1/-1" }}><FInput label="Platform OTA (pisah koma)" value={form.platforms||""} onChange={e=>f({platforms:e.target.value})} placeholder="Airbnb, Booking.com, Direct" /></div>
            <FSelect label="Status" value={form.status||"active"} onChange={e=>f({status:e.target.value})}>
              <option value="active">Aktif</option><option value="maintenance">Maintenance</option><option value="inactive">Nonaktif</option>
            </FSelect>
            <FInput label="Maks. Tamu" type="number" value={form.maxGuests||4} onChange={e=>f({maxGuests:e.target.value})} />
            <FInput label="Kamar Tidur" type="number" value={form.bedrooms||2} onChange={e=>f({bedrooms:e.target.value})} />
            <FInput label="Kamar Mandi" type="number" value={form.bathrooms||2} onChange={e=>f({bathrooms:e.target.value})} />
            <div style={{ gridColumn:"1/-1" }}><FTextarea label="Pricing Notes" value={form.pricingNotes||""} onChange={e=>f({pricingNotes:e.target.value})} /></div>
            <div style={{ gridColumn:"1/-1" }}><FTextarea label="Check-in Guide / SOP" value={form.checkInGuide||""} onChange={e=>f({checkInGuide:e.target.value})} style={{ minHeight:90 }} /></div>
            <div style={{ gridColumn:"1/-1" }}><FTextarea label="Internal Notes" value={form.internalNotes||""} onChange={e=>f({internalNotes:e.target.value})} /></div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─── RESERVATIONS ─────────────────────────────────────────────────────────────
const Reservations = ({ res, setRes, props }) => {
  const [filter, setFilter]   = useState("all");
  const [search, setSearch]   = useState("");
  const [modal, setModal]     = useState(null);
  const [detail, setDetail]   = useState(null);
  const [form, setForm]       = useState({});
  const f = v => setForm(p=>({...p,...v}));

  const getProp = id => props.find(p=>p.id===id);

  const filtered = res.filter(r=>{
    const mf = filter==="all"||r.status===filter;
    const ms = r.guestName.toLowerCase().includes(search.toLowerCase())||getProp(r.propertyId)?.name.toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  }).sort((a,b)=>b.checkIn.localeCompare(a.checkIn));

  const openNew  = () => { setForm({ propertyId:props[0]?.id||"", guestName:"", guestEmail:"", checkIn:TODAY, checkOut:"", source:"Airbnb", status:"pending", paymentStatus:"unpaid", amount:0, guestNotes:"", nights:0 }); setModal("new"); };
  const openEdit = r  => { setForm({...r}); setModal(r); };

  const save = () => {
    const nights = form.checkIn&&form.checkOut ? Math.round((new Date(form.checkOut)-new Date(form.checkIn))/(1000*60*60*24)) : 0;
    const entry = { ...form, amount:+form.amount, nights };
    if (modal==="new") setRes(prev=>[...prev,{ ...entry, id:"r"+Date.now(), staffId:"u2", createdAt:TODAY }]);
    else setRes(prev=>prev.map(r=>r.id===modal.id?{...r,...entry}:r));
    setModal(null);
  };

  const FILTERS = ["all","confirmed","checked-in","pending","checked-out","cancelled"];
  const FILTER_LABELS = { all:"Semua", confirmed:"Confirmed", "checked-in":"Checked In", pending:"Pending", "checked-out":"Checked Out", cancelled:"Cancelled" };

  const totalFiltered = filtered.reduce((s,r)=>s+r.amount,0);

  return (
    <div>
      <TopBar page="reservations" onAdd={openNew} addLabel="Reservasi" search={search} setSearch={setSearch} showSearch />

      {/* Filter tabs */}
      <div style={{ display:"flex", gap:6, marginBottom:16, overflowX:"auto", paddingBottom:4 }}>
        {FILTERS.map(fk=>{
          const count = fk==="all"?res.length:res.filter(r=>r.status===fk).length;
          return (
            <button key={fk} onClick={()=>setFilter(fk)} style={{ padding:"6px 14px", borderRadius:20, border:`1px solid ${filter===fk?T.navy:T.border}`, background: filter===fk?T.navy:T.surface, color: filter===fk?"#fff":T.textMid, fontSize:12, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap", transition:"all .15s" }}>
              {FILTER_LABELS[fk]} {count>0&&<span style={{ opacity:0.7 }}>({count})</span>}
            </button>
          );
        })}
        <div style={{ marginLeft:"auto", fontSize:12, color:T.textMute, alignSelf:"center", whiteSpace:"nowrap" }}>
          Total: <strong style={{ color:T.text }}>{fmt(totalFiltered)}</strong>
        </div>
      </div>

      {/* Table */}
      <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:T.bg }}>
              {["Tamu","Properti","Check-in","Check-out","Malam","Source","Status","Bayar","Total",""].map(h=>(
                <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontWeight:600, fontSize:11, color:T.textMute, borderBottom:`1px solid ${T.border}`, whiteSpace:"nowrap", letterSpacing:"0.03em" }}>{h.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r,i)=>{
              const p = getProp(r.propertyId);
              const isCI = r.checkIn===TODAY;
              return (
                <tr key={r.id} style={{ borderBottom:`1px solid ${T.bg}`, background: isCI?"#FAFFF8":i%2===0?T.surface:"#FAFAF8", cursor:"pointer" }}
                  onClick={()=>setDetail(r)} onMouseEnter={e=>e.currentTarget.style.background=T.bg} onMouseLeave={e=>e.currentTarget.style.background=isCI?"#FAFFF8":i%2===0?T.surface:"#FAFAF8"}>
                  <td style={{ padding:"11px 14px" }}>
                    <div style={{ fontWeight:600, color:T.text }}>{r.guestName}</div>
                    <div style={{ fontSize:11, color:T.textMute }}>{r.guestEmail}</div>
                  </td>
                  <td style={{ padding:"11px 14px", color:T.textMid, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p?.name||"—"}</td>
                  <td style={{ padding:"11px 14px", whiteSpace:"nowrap", fontWeight: isCI?600:400, color: isCI?T.accent:T.text }}>{fmtDate(r.checkIn)}</td>
                  <td style={{ padding:"11px 14px", whiteSpace:"nowrap" }}>{fmtDate(r.checkOut)}</td>
                  <td style={{ padding:"11px 14px", color:T.textMid, textAlign:"center" }}>{r.nights}</td>
                  <td style={{ padding:"11px 14px" }}><span style={{ background: PLATFORM_COLORS[r.source]?.bg||"#F0EEE8", color:PLATFORM_COLORS[r.source]?.c||T.textMid, padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:600 }}>{r.source}</span></td>
                  <td style={{ padding:"11px 14px" }}><StatusChip type="reservation" value={r.status} /></td>
                  <td style={{ padding:"11px 14px" }}><StatusChip type="payment" value={r.paymentStatus} /></td>
                  <td style={{ padding:"11px 14px", fontWeight:700, color:T.text, whiteSpace:"nowrap" }}>{fmt(r.amount)}</td>
                  <td style={{ padding:"11px 14px" }} onClick={e=>{e.stopPropagation();openEdit(r);}}>
                    <Btn size="sm">Edit</Btn>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length===0 && <Empty icon="📅" title="Tidak ada reservasi" desc="Coba ubah filter atau tambah reservasi baru." />}
      </div>

      {/* Detail modal */}
      {detail && (
        <Modal title={detail.guestName} subtitle={`${getProp(detail.propertyId)?.name} · ${fmtDate(detail.checkIn)} → ${fmtDate(detail.checkOut)}`} onClose={()=>setDetail(null)}
          footer={<div style={{ display:"flex",gap:10 }}><Btn onClick={()=>setDetail(null)} style={{ flex:1 }}>Tutup</Btn><Btn variant="primary" onClick={()=>{openEdit(detail);setDetail(null)}} style={{ flex:1 }}>Edit</Btn></div>}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
            {[{l:"Status Reservasi",v:<StatusChip type="reservation" value={detail.status}/>},{l:"Status Pembayaran",v:<StatusChip type="payment" value={detail.paymentStatus}/>},{l:"Sumber",v:detail.source},{l:"Total",v:fmt(detail.amount)},{l:"Check-in",v:fmtDate(detail.checkIn)},{l:"Check-out",v:fmtDate(detail.checkOut)},{l:"Jumlah Malam",v:detail.nights+" malam"},{l:"Email Tamu",v:detail.guestEmail}].map(x=>(
              <div key={x.l}>
                <div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:4 }}>{x.l}</div>
                <div style={{ fontSize:13 }}>{x.v}</div>
              </div>
            ))}
          </div>
          {detail.guestNotes && <><Divider /><div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:4 }}>Catatan Tamu</div><div style={{ fontSize:13,padding:"10px 12px",background:T.bg,borderRadius:8,lineHeight:1.6 }}>{detail.guestNotes}</div></>}
        </Modal>
      )}

      {/* Edit/New form */}
      {modal && (
        <Modal title={modal==="new"?"Tambah Reservasi":"Edit Reservasi"} onClose={()=>setModal(null)}
          footer={<div style={{ display:"flex",gap:10 }}><Btn onClick={()=>setModal(null)} style={{ flex:1 }}>Batal</Btn><Btn variant="primary" onClick={save} style={{ flex:1 }}>Simpan</Btn></div>}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 14px" }}>
            <div style={{ gridColumn:"1/-1" }}>
              <FSelect label="Properti" value={form.propertyId||""} onChange={e=>f({propertyId:e.target.value})}>
                {props.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
              </FSelect>
            </div>
            <FInput label="Nama Tamu" value={form.guestName||""} onChange={e=>f({guestName:e.target.value})} />
            <FInput label="Email Tamu" type="email" value={form.guestEmail||""} onChange={e=>f({guestEmail:e.target.value})} />
            <FInput label="Check-in" type="date" value={form.checkIn||""} onChange={e=>f({checkIn:e.target.value})} />
            <FInput label="Check-out" type="date" value={form.checkOut||""} onChange={e=>f({checkOut:e.target.value})} />
            <FSelect label="Sumber Booking" value={form.source||"Airbnb"} onChange={e=>f({source:e.target.value})}>
              {["Airbnb","Booking.com","Expedia","Direct","Other"].map(s=><option key={s}>{s}</option>)}
            </FSelect>
            <FSelect label="Status" value={form.status||"pending"} onChange={e=>f({status:e.target.value})}>
              {Object.entries(STATUS_MAP.reservation).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
            </FSelect>
            <FSelect label="Status Pembayaran" value={form.paymentStatus||"unpaid"} onChange={e=>f({paymentStatus:e.target.value})}>
              {Object.entries(STATUS_MAP.payment).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
            </FSelect>
            <FInput label="Total (Rp)" type="number" value={form.amount||0} onChange={e=>f({amount:e.target.value})} />
            <div style={{ gridColumn:"1/-1" }}><FTextarea label="Catatan Tamu (alergi, request khusus, dll)" value={form.guestNotes||""} onChange={e=>f({guestNotes:e.target.value})} /></div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─── TASKS ────────────────────────────────────────────────────────────────────
const Tasks = ({ tasks, setTasks, props }) => {
  const [modal, setModal]   = useState(null);
  const [detail, setDetail] = useState(null);
  const [form, setForm]     = useState({});
  const [view, setView]     = useState("board"); // board | list
  const f = v => setForm(p=>({...p,...v}));

  const COLS = [
    { id:"todo",        label:"To Do",      count: tasks.filter(t=>t.status==="todo").length },
    { id:"in-progress", label:"In Progress",count: tasks.filter(t=>t.status==="in-progress").length },
    { id:"overdue",     label:"Overdue",    count: tasks.filter(t=>t.status==="overdue").length },
    { id:"done",        label:"Done",       count: tasks.filter(t=>t.status==="done").length },
  ];

  const getProp = id => id ? props.find(p=>p.id===id) : null;
  const getUser = id => USERS.find(u=>u.id===id);

  const openNew  = () => { setForm({ title:"", propertyId:"", assignedTo:"u2", priority:"normal", status:"todo", dueDate:"", description:"" }); setModal("new"); };
  const openEdit = t  => { setForm({...t}); setModal(t); };
  const save = () => {
    if (modal==="new") setTasks(prev=>[...prev,{ ...form, id:"t"+Date.now() }]);
    else setTasks(prev=>prev.map(t=>t.id===modal.id?{...t,...form}:t));
    setModal(null);
  };
  const move = (task, st) => setTasks(prev=>prev.map(t=>t.id===task.id?{...t,status:st}:t));
  const del  = id => setTasks(prev=>prev.filter(t=>t.id!==id));

  const PRIO_COLORS = { high:T.danger, normal:T.warning, low:T.textMute };
  const PRIO_LABELS = { high:"🔴 High", normal:"🟡 Normal", low:"⚪ Low" };

  const TaskCard = ({ task }) => {
    const p = getProp(task.propertyId);
    const u = getUser(task.assignedTo);
    const st = STATUS_MAP.task[task.status];
    return (
      <div onClick={()=>setDetail(task)} style={{ background:T.surface, border:`1px solid ${T.border}`, borderLeft:`3px solid ${PRIO_COLORS[task.priority]||T.border}`, borderRadius:8, padding:12, cursor:"pointer", transition:"box-shadow .15s" }}
        onMouseEnter={e=>e.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,0.06)"} onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
        <div style={{ fontSize:13, fontWeight:600, color:T.text, marginBottom:6, lineHeight:1.4 }}>{task.title}</div>
        {p && <div style={{ fontSize:11, color:T.textMute, marginBottom:6 }}>🏡 {p.name}</div>}
        {task.dueDate && <div style={{ fontSize:11, color: isBefore(task.dueDate)?T.danger:T.textMute, marginBottom:6 }}>📅 {fmtDate(task.dueDate)}</div>}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:8 }} onClick={e=>e.stopPropagation()}>
          {u && <Avatar initials={u.avatar} color={u.color} size={22} />}
          <div style={{ display:"flex", gap:4 }}>
            {task.status!=="done" && <button onClick={()=>move(task,"done")} style={{ fontSize:10, padding:"2px 8px", border:`1px solid ${T.accentLight}`, borderRadius:4, cursor:"pointer", background:T.accentLight, color:T.accent, fontWeight:600 }}>✓ Done</button>}
            {task.status==="todo" && <button onClick={()=>move(task,"in-progress")} style={{ fontSize:10, padding:"2px 8px", border:`1px solid ${T.infoLight}`, borderRadius:4, cursor:"pointer", background:T.infoLight, color:T.info, fontWeight:600 }}>▶</button>}
            <button onClick={()=>del(task.id)} style={{ fontSize:10, padding:"2px 8px", border:`1px solid ${T.border}`, borderRadius:4, cursor:"pointer", background:T.surface, color:T.textMute }}>✕</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700, margin:"0 0 2px", letterSpacing:"-0.5px" }}>Task Board</h1>
          <div style={{ fontSize:12, color:T.textMute }}>Kamis, 29 Mei 2025</div>
        </div>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <div style={{ display:"flex", border:`1px solid ${T.border}`, borderRadius:8, overflow:"hidden" }}>
            {[{id:"board",icon:"▦"},{id:"list",icon:"☰"}].map(v=>(
              <button key={v.id} onClick={()=>setView(v.id)} style={{ padding:"7px 12px", border:"none", cursor:"pointer", background:view===v.id?T.navy:"transparent", color:view===v.id?"#fff":T.textMid, fontSize:14 }}>{v.icon}</button>
            ))}
          </div>
          <Btn variant="primary" onClick={openNew}>+ Task</Btn>
        </div>
      </div>

      {view==="board" ? (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
          {COLS.map(col=>{
            const colTasks = tasks.filter(t=>t.status===col.id);
            const st = STATUS_MAP.task[col.id];
            return (
              <div key={col.id}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10, padding:"8px 10px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:8 }}>
                  <Dot color={st?.c||T.textMid} />
                  <span style={{ fontWeight:700, fontSize:13, flex:1 }}>{col.label}</span>
                  <span style={{ background:T.bg, color:T.textMid, borderRadius:10, padding:"1px 8px", fontSize:11, fontWeight:600 }}>{col.count}</span>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {colTasks.map(task=><TaskCard key={task.id} task={task} />)}
                  {colTasks.length===0 && <div style={{ fontSize:12, color:T.textMute, textAlign:"center", padding:"20px 0", border:`1px dashed ${T.border}`, borderRadius:8 }}>Kosong</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, overflow:"hidden" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead><tr style={{ background:T.bg }}>{["Judul","Properti","Assignee","Prioritas","Due Date","Status",""].map(h=><th key={h} style={{ padding:"10px 14px", textAlign:"left", fontWeight:600, fontSize:11, color:T.textMute, borderBottom:`1px solid ${T.border}`, letterSpacing:"0.03em" }}>{h.toUpperCase()}</th>)}</tr></thead>
            <tbody>
              {tasks.map(t=>{
                const p=getProp(t.propertyId); const u=getUser(t.assignedTo);
                return (
                  <tr key={t.id} style={{ borderBottom:`1px solid ${T.bg}`, cursor:"pointer" }} onClick={()=>setDetail(t)}>
                    <td style={{ padding:"10px 14px", fontWeight:600 }}>{t.title}</td>
                    <td style={{ padding:"10px 14px", color:T.textMid }}>{p?.name||"General"}</td>
                    <td style={{ padding:"10px 14px" }}>{u&&<div style={{ display:"flex",alignItems:"center",gap:6 }}><Avatar initials={u.avatar} color={u.color} size={22}/><span style={{ fontSize:12 }}>{u.name}</span></div>}</td>
                    <td style={{ padding:"10px 14px" }}><span style={{ fontSize:12,fontWeight:600,color:PRIO_COLORS[t.priority] }}>{PRIO_LABELS[t.priority]}</span></td>
                    <td style={{ padding:"10px 14px", whiteSpace:"nowrap", color:isBefore(t.dueDate)?T.danger:T.textMid }}>{fmtDate(t.dueDate)}</td>
                    <td style={{ padding:"10px 14px" }}><StatusChip type="task" value={t.status} /></td>
                    <td style={{ padding:"10px 14px" }} onClick={e=>{e.stopPropagation();openEdit(t);}}><Btn size="sm">Edit</Btn></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail modal */}
      {detail && (
        <Modal title={detail.title} subtitle={getProp(detail.propertyId)?.name||"General task"} onClose={()=>setDetail(null)}
          footer={<div style={{ display:"flex",gap:10 }}><Btn onClick={()=>setDetail(null)} style={{ flex:1 }}>Tutup</Btn><Btn variant="primary" onClick={()=>{openEdit(detail);setDetail(null)}} style={{ flex:1 }}>Edit</Btn></div>}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
            {[{l:"Status",v:<StatusChip type="task" value={detail.status}/>},{l:"Prioritas",v:<span style={{ fontWeight:600,color:PRIO_COLORS[detail.priority] }}>{PRIO_LABELS[detail.priority]}</span>},{l:"Due Date",v:fmtDate(detail.dueDate)},{l:"Assignee",v:getUser(detail.assignedTo)?.name||"—"}].map(x=>(
              <div key={x.l}><div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:4 }}>{x.l}</div><div style={{ fontSize:13 }}>{x.v}</div></div>
            ))}
          </div>
          {detail.description&&<><Divider /><div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:4 }}>Deskripsi</div><div style={{ fontSize:13,padding:"10px 12px",background:T.bg,borderRadius:8,lineHeight:1.6 }}>{detail.description}</div></>}
          <Divider />
          <div style={{ display:"flex",gap:8 }}>
            {detail.status!=="done"&&<Btn variant="accent" onClick={()=>{move(detail,"done");setDetail(null)}}>✓ Mark as Done</Btn>}
            {detail.status==="todo"&&<Btn onClick={()=>{move(detail,"in-progress");setDetail(null)}}>▶ Start Task</Btn>}
          </div>
        </Modal>
      )}

      {/* Form modal */}
      {modal && (
        <Modal title={modal==="new"?"Tambah Task":"Edit Task"} onClose={()=>setModal(null)}
          footer={<div style={{ display:"flex",gap:10 }}><Btn onClick={()=>setModal(null)} style={{ flex:1 }}>Batal</Btn><Btn variant="primary" onClick={save} style={{ flex:1 }}>Simpan</Btn></div>}>
          <FInput label="Judul Task" value={form.title||""} onChange={e=>f({title:e.target.value})} />
          <FSelect label="Properti (opsional)" value={form.propertyId||""} onChange={e=>f({propertyId:e.target.value})}>
            <option value="">— General —</option>
            {props.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </FSelect>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
            <FSelect label="Assignee" value={form.assignedTo||"u2"} onChange={e=>f({assignedTo:e.target.value})}>
              {USERS.filter(u=>u.role!=="owner").map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
            </FSelect>
            <FSelect label="Prioritas" value={form.priority||"normal"} onChange={e=>f({priority:e.target.value})}>
              <option value="high">High</option><option value="normal">Normal</option><option value="low">Low</option>
            </FSelect>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
            <FSelect label="Status" value={form.status||"todo"} onChange={e=>f({status:e.target.value})}>
              {Object.entries(STATUS_MAP.task).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
            </FSelect>
            <FInput label="Due Date" type="date" value={form.dueDate||""} onChange={e=>f({dueDate:e.target.value})} />
          </div>
          <FTextarea label="Deskripsi" value={form.description||""} onChange={e=>f({description:e.target.value})} />
        </Modal>
      )}
    </div>
  );
};

// ─── CONTENT ──────────────────────────────────────────────────────────────────
const Content = ({ content, setContent, props }) => {
  const [filter, setFilter] = useState("all");
  const [modal, setModal]   = useState(null);
  const [detail, setDetail] = useState(null);
  const [form, setForm]     = useState({});
  const f = v => setForm(p=>({...p,...v}));

  const getProp = id => props.find(p=>p.id===id);
  const STAGES  = Object.keys(STATUS_MAP.content);
  const filtered = content.filter(c=>filter==="all"||c.status===filter);

  const openNew  = () => { setForm({ propertyId:props[0]?.id||"", title:"", type:"post", status:"idea", shootDate:"", postingDate:"", platform:"Instagram", description:"" }); setModal("new"); };
  const openEdit = c  => { setForm({...c}); setModal(c); };
  const save = () => {
    if (modal==="new") setContent(prev=>[...prev,{ ...form, id:"c"+Date.now(), assignedTo:"u3" }]);
    else setContent(prev=>prev.map(c=>c.id===modal.id?{...c,...form}:c));
    setModal(null);
  };
  const advance = item => {
    const next = STAGES[STAGES.indexOf(item.status)+1];
    if (next) setContent(prev=>prev.map(c=>c.id===item.id?{...c,status:next}:c));
  };

  const TYPE_ICONS = { post:"📝", reel:"🎬", story:"📖", carousel:"🖼", video:"🎥" };

  return (
    <div>
      <TopBar page="content" onAdd={openNew} addLabel="Konten" />

      {/* Pipeline bar */}
      <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:18, marginBottom:20 }}>
        <div style={{ fontWeight:700, fontSize:13, marginBottom:12, color:T.textMid, letterSpacing:"0.03em" }}>PIPELINE OVERVIEW</div>
        <div style={{ display:"flex", alignItems:"center", gap:2 }}>
          {STAGES.map((stage,i)=>{
            const s = STATUS_MAP.content[stage];
            const n = content.filter(c=>c.status===stage).length;
            const active = filter===stage;
            return (
              <div key={stage} style={{ flex:1, display:"flex", alignItems:"center" }}>
                <div onClick={()=>setFilter(f=>f===stage?"all":stage)} style={{ flex:1, padding:"10px 6px", textAlign:"center", borderRadius:8, cursor:"pointer", background: active?s.bg:n>0?s.bg+"55":"transparent", border:`1px solid ${active?s.c:n>0?s.c+"44":T.border}`, transition:"all .15s" }}>
                  <div style={{ fontSize:20, fontWeight:700, color:s.c }}>{n}</div>
                  <div style={{ fontSize:10, fontWeight:700, color:s.c, letterSpacing:"0.03em" }}>{s.label.toUpperCase()}</div>
                </div>
                {i<STAGES.length-1 && <div style={{ color:T.border, fontSize:18, padding:"0 2px" }}>›</div>}
              </div>
            );
          })}
        </div>
        {filter!=="all" && <div style={{ marginTop:10, fontSize:12, color:T.textMute, textAlign:"center" }}>
          Menampilkan: <strong style={{ color:T.text }}>{STATUS_MAP.content[filter]?.label}</strong> · <span style={{ cursor:"pointer", color:T.info }} onClick={()=>setFilter("all")}>Lihat semua</span>
        </div>}
      </div>

      {/* Cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:14 }}>
        {filtered.map(c=>{
          const p = getProp(c.propertyId);
          const s = STATUS_MAP.content[c.status];
          const canAdvance = STAGES.indexOf(c.status) < STAGES.length-1;
          const nextLabel = canAdvance ? STATUS_MAP.content[STAGES[STAGES.indexOf(c.status)+1]]?.label : null;
          return (
            <div key={c.id} onClick={()=>setDetail(c)} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:18, cursor:"pointer", transition:"box-shadow .15s" }}
              onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,0.07)"} onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, flex:1 }}>
                  <span style={{ fontSize:20 }}>{TYPE_ICONS[c.type]||"📄"}</span>
                  <div style={{ fontSize:14, fontWeight:700, color:T.text, lineHeight:1.3 }}>{c.title}</div>
                </div>
                <Chip label={s.label} color={s.c} bg={s.bg} />
              </div>
              <div style={{ display:"flex", gap:6, marginBottom:10 }}>
                <span style={{ padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:600, background:T.infoLight, color:T.info }}>{c.platform}</span>
                <span style={{ padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:600, background:T.purpleLight, color:T.purple }}>{c.type}</span>
                {p && <span style={{ padding:"2px 8px", borderRadius:20, fontSize:11, background:T.bg, color:T.textMid }}>{p.name.split(" ").slice(0,2).join(" ")}</span>}
              </div>
              {c.description && <div style={{ fontSize:12, color:T.textMid, marginBottom:10, lineHeight:1.5 }}>{c.description}</div>}
              <div style={{ fontSize:11, color:T.textMute, marginBottom:12 }}>
                {c.shootDate && <span>📷 Shoot: {fmtShort(c.shootDate)} · </span>}
                📅 Post: {fmtDate(c.postingDate)}
              </div>
              <div style={{ display:"flex", gap:8 }} onClick={e=>e.stopPropagation()}>
                {canAdvance && <button onClick={()=>advance(c)} style={{ flex:1, padding:"7px", background:s.bg, border:`1px solid ${s.c}44`, borderRadius:7, fontSize:12, cursor:"pointer", color:s.c, fontWeight:700, transition:"all .15s" }}>→ {nextLabel}</button>}
                <Btn size="sm" onClick={()=>openEdit(c)}>Edit</Btn>
              </div>
            </div>
          );
        })}
      </div>
      {filtered.length===0 && <Empty icon="📸" title="Tidak ada konten" desc="Belum ada konten dalam stage ini." action={<Btn onClick={openNew}>Tambah Konten</Btn>} />}

      {/* Detail */}
      {detail && (
        <Modal title={detail.title} subtitle={`${detail.type} · ${detail.platform}`} onClose={()=>setDetail(null)}
          footer={<div style={{ display:"flex",gap:10 }}><Btn onClick={()=>setDetail(null)} style={{ flex:1 }}>Tutup</Btn><Btn variant="primary" onClick={()=>{openEdit(detail);setDetail(null)}} style={{ flex:1 }}>Edit</Btn></div>}>
          <div style={{ display:"flex",gap:8,marginBottom:14 }}>
            <Chip label={STATUS_MAP.content[detail.status]?.label} color={STATUS_MAP.content[detail.status]?.c} bg={STATUS_MAP.content[detail.status]?.bg} />
            <span style={{ padding:"3px 9px",borderRadius:20,fontSize:11,fontWeight:600,background:T.infoLight,color:T.info }}>{detail.platform}</span>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12 }}>
            {[{l:"Properti",v:getProp(detail.propertyId)?.name||"—"},{l:"Tipe",v:detail.type},{l:"Tanggal Shoot",v:fmtDate(detail.shootDate)},{l:"Tanggal Posting",v:fmtDate(detail.postingDate)}].map(x=>(
              <div key={x.l}><div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:4 }}>{x.l}</div><div style={{ fontSize:13 }}>{x.v}</div></div>
            ))}
          </div>
          {detail.description&&<><Divider /><div style={{ fontSize:11,fontWeight:600,color:T.textMute,marginBottom:4 }}>Brief / Deskripsi</div><div style={{ fontSize:13,padding:"10px 12px",background:T.bg,borderRadius:8,lineHeight:1.6 }}>{detail.description}</div></>}
          {STAGES.indexOf(detail.status)<STAGES.length-1&&<><Divider /><Btn variant="accent" onClick={()=>{advance(detail);setDetail(null)}}>→ Pindah ke {STATUS_MAP.content[STAGES[STAGES.indexOf(detail.status)+1]]?.label}</Btn></>}
        </Modal>
      )}

      {/* Form */}
      {modal && (
        <Modal title={modal==="new"?"Tambah Konten":"Edit Konten"} onClose={()=>setModal(null)}
          footer={<div style={{ display:"flex",gap:10 }}><Btn onClick={()=>setModal(null)} style={{ flex:1 }}>Batal</Btn><Btn variant="primary" onClick={save} style={{ flex:1 }}>Simpan</Btn></div>}>
          <FSelect label="Properti" value={form.propertyId||""} onChange={e=>f({propertyId:e.target.value})}>
            {props.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </FSelect>
          <FInput label="Judul Konten" value={form.title||""} onChange={e=>f({title:e.target.value})} />
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
            <FSelect label="Tipe" value={form.type||"post"} onChange={e=>f({type:e.target.value})}>
              {["post","reel","story","carousel","video"].map(t=><option key={t}>{t}</option>)}
            </FSelect>
            <FSelect label="Platform" value={form.platform||"Instagram"} onChange={e=>f({platform:e.target.value})}>
              {["Instagram","TikTok","YouTube","Facebook","Twitter"].map(p=><option key={p}>{p}</option>)}
            </FSelect>
          </div>
          <FSelect label="Status Pipeline" value={form.status||"idea"} onChange={e=>f({status:e.target.value})}>
            {Object.entries(STATUS_MAP.content).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
          </FSelect>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
            <FInput label="Tanggal Shooting" type="date" value={form.shootDate||""} onChange={e=>f({shootDate:e.target.value})} />
            <FInput label="Tanggal Posting" type="date" value={form.postingDate||""} onChange={e=>f({postingDate:e.target.value})} />
          </div>
          <FTextarea label="Deskripsi / Brief" value={form.description||""} onChange={e=>f({description:e.target.value})} style={{ minHeight:90 }} />
        </Modal>
      )}
    </div>
  );
};

// ─── TEAM ─────────────────────────────────────────────────────────────────────
const ROLE_META = {
  admin:       { label:"Administrator",     desc:"Full access ke semua modul", color:T.navy,   icon:"🛡" },
  reservation: { label:"Reservation Staff", desc:"Kelola reservasi & tamu",    color:T.accent, icon:"📅" },
  content:     { label:"Content Creator",   desc:"Kelola konten & media",       color:T.purple, icon:"📸" },
  owner:       { label:"Property Owner",    desc:"View only properti sendiri",  color:T.gold,   icon:"🏡" },
};

const ACCESS_MATRIX = [
  { feature:"Dashboard",        admin:"✅ Full",    reservation:"✅ Full",    content:"✅ Full",   owner:"👁 Properti sendiri" },
  { feature:"Properti",         admin:"✅ Full",    reservation:"👁 View",    content:"👁 View",   owner:"👁 Properti sendiri" },
  { feature:"Reservasi",        admin:"✅ Full",    reservation:"✅ Full",    content:"❌",        owner:"👁 Properti sendiri" },
  { feature:"Tasks",            admin:"✅ Full",    reservation:"✅ Own tasks",content:"✅ Own tasks",owner:"❌" },
  { feature:"Konten",           admin:"✅ Full",    reservation:"❌",          content:"✅ Full",   owner:"❌" },
  { feature:"Team & Settings",  admin:"✅ Full",    reservation:"❌",          content:"❌",        owner:"❌" },
  { feature:"Hapus Data",       admin:"✅ Full",    reservation:"❌",          content:"❌",        owner:"❌" },
];

const Team = () => (
  <div>
    <div style={{ marginBottom:24 }}>
      <h1 style={{ fontSize:22, fontWeight:700, margin:"0 0 2px", letterSpacing:"-0.5px" }}>Team</h1>
      <div style={{ fontSize:12, color:T.textMute }}>Kamis, 29 Mei 2025</div>
    </div>

    <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:14, marginBottom:24 }}>
      {USERS.map(u=>{
        const rm = ROLE_META[u.role]||ROLE_META.owner;
        return (
          <div key={u.id} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:20, display:"flex", alignItems:"center", gap:16 }}>
            <Avatar initials={u.avatar} color={rm.color} size={52} />
            <div style={{ flex:1 }}>
              <div style={{ fontSize:16, fontWeight:700, color:T.text }}>{u.name}</div>
              <div style={{ fontSize:12, color:T.textMute, marginBottom:8 }}>{u.email}</div>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <span style={{ fontSize:16 }}>{rm.icon}</span>
                <span style={{ fontSize:12, fontWeight:600, color:rm.color }}>{rm.label}</span>
              </div>
              <div style={{ fontSize:11, color:T.textMute, marginTop:2 }}>{rm.desc}</div>
            </div>
          </div>
        );
      })}
    </div>

    <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, overflow:"hidden" }}>
      <div style={{ padding:"14px 20px", fontWeight:700, fontSize:14, borderBottom:`1px solid ${T.border}` }}>Hak Akses per Role</div>
      <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
        <thead>
          <tr style={{ background:T.bg }}>
            <th style={{ padding:"10px 16px", textAlign:"left", fontWeight:600, color:T.textMute, borderBottom:`1px solid ${T.border}`, width:"20%" }}>FITUR</th>
            {["admin","reservation","content","owner"].map(r=>(
              <th key={r} style={{ padding:"10px 14px", textAlign:"left", fontWeight:600, color:ROLE_META[r].color, borderBottom:`1px solid ${T.border}` }}>{ROLE_META[r].icon} {ROLE_META[r].label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ACCESS_MATRIX.map((row,i)=>(
            <tr key={row.feature} style={{ borderBottom:`1px solid ${T.bg}`, background: i%2===0?T.surface:"#FAFAF8" }}>
              <td style={{ padding:"10px 16px", fontWeight:600, color:T.text }}>{row.feature}</td>
              <td style={{ padding:"10px 14px", color:T.textMid }}>{row.admin}</td>
              <td style={{ padding:"10px 14px", color:T.textMid }}>{row.reservation}</td>
              <td style={{ padding:"10px 14px", color:T.textMid }}>{row.content}</td>
              <td style={{ padding:"10px 14px", color:T.textMid }}>{row.owner}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]           = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [props, setProps]         = useState(INIT_PROPS);
  const [res, setRes]             = useState(INIT_RES);
  const [tasks, setTasks]         = useState(INIT_TASKS);
  const [content, setContent]     = useState(INIT_CONTENT);

  const currentUser = USERS[0];

  const unread = {
    tasks: tasks.filter(t=>t.status==="overdue").length,
    res:   res.filter(r=>r.status==="pending").length,
  };

  const pages = {
    dashboard:    <Dashboard   props={props}  res={res}     tasks={tasks}  content={content} />,
    properties:   <Properties  props={props}  setProps={setProps} res={res} />,
    reservations: <Reservations res={res}    setRes={setRes}   props={props} />,
    tasks:        <Tasks        tasks={tasks} setTasks={setTasks} props={props} />,
    content:      <Content      content={content} setContent={setContent} props={props} />,
    team:         <Team />,
  };

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif", background:T.bg, overflow:"hidden", color:T.text }}>
      <Sidebar active={page} onNav={setPage} user={currentUser} collapsed={collapsed} setCollapsed={setCollapsed} unread={unread} />
      <main style={{ flex:1, overflowY:"auto", padding:"28px 32px" }}>
        {pages[page]}
      </main>
    </div>
  );
}