import { useState, useEffect, useRef } from "react";
//import { MapPage, EmergencyPage } from "./pages/MapAndEmergency";

/* ── Design tokens ─────────────────────────────────────── */
const C = {
  orange:"#FF6B35", orange2:"#E85D25", pale:"#FFF3ED",
  bg:"#F7F8FA", card:"#FFFFFF", text:"#1C1C2E",
  sub:"#8B95A5", border:"#EAECF0",
  green:"#12B76A", red:"#F04438", blue:"#2E90FA",
  gold:"#F79009", navy:"#0F172A", navyMid:"#1E293B",
};

/* ── Shared atoms ──────────────────────────────────────── */
const Badge = ({ color, children }) => {
  const m = {
    green:{ bg:"#ECFDF3", tx:C.green },
    red:  { bg:"#FEF3F2", tx:C.red   },
    orange:{ bg:"#FFF3ED", tx:C.orange },
    blue: { bg:"#EFF8FF", tx:C.blue  },
    gold: { bg:"#FFFBEB", tx:C.gold  },
    gray: { bg:"#F2F4F7", tx:C.sub   },
  };
  const s = m[color] || m.gray;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", padding:"3px 10px",
      borderRadius:20, fontSize:11, fontWeight:700, background:s.bg, color:s.tx, whiteSpace:"nowrap" }}>
      {children}
    </span>
  );
};

const Av = ({ emoji, size=44, bg="#FFE4D6" }) => (
  <div style={{ width:size, height:size, borderRadius:"50%", background:bg, flexShrink:0,
    display:"flex", alignItems:"center", justifyContent:"center", fontSize:size * 0.42 }}>
    {emoji}
  </div>
);

const Btn = ({ children, onClick, variant="primary", small=false, full=false, style }) => {
  const v = {
    primary: { bg:C.orange,    color:"#fff", border:"none" },
    ghost:   { bg:"transparent", color:C.orange, border:"1.5px solid "+C.orange },
    dark:    { bg:C.navyMid,   color:"#fff", border:"none" },
    subtle:  { bg:C.bg,        color:C.text, border:"none" },
  }[variant] || { bg:C.orange, color:"#fff", border:"none" };
  return (
    <button onClick={onClick} style={{
      padding: small ? "7px 14px" : "13px 24px",
      background:v.bg, color:v.color, border:v.border,
      borderRadius:12, fontSize:small?12:14, fontWeight:700,
      cursor:"pointer", fontFamily:"inherit",
      display:"inline-flex", alignItems:"center", gap:6,
      whiteSpace:"nowrap", width:full?"100%":"auto",
      justifyContent:full?"center":"flex-start", ...style,
    }}>
      {children}
    </button>
  );
};

const BottomNav = ({ items, active, onSelect }) => (
  <div style={{ borderTop:"1px solid "+C.border, background:"rgba(255,255,255,0.97)",
    display:"flex", padding:"6px 0 20px", flexShrink:0 }}>
    {items.map(item => (
      <button key={item.id} onClick={() => onSelect(item.id)} style={{
        flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3,
        padding:"6px 4px", border:"none", background:"none", cursor:"pointer", fontFamily:"inherit",
      }}>
        <span style={{ fontSize:20 }}>{item.icon}</span>
        <span style={{ fontSize:9, fontWeight:600, color: active===item.id ? C.orange : C.sub }}>
          {item.label}
        </span>
      </button>
    ))}
  </div>
);

const Phone = ({ children, dark=false }) => (
  <div style={{
    width:360, background:dark?"#0A0A0A":C.bg, borderRadius:44,
    border:"10px solid "+(dark?"#2a2a2a":"#ccc"),
    boxShadow:"0 40px 80px rgba(0,0,0,0.3)",
    overflow:"hidden", display:"flex", flexDirection:"column",
    maxHeight:720, flexShrink:0,
  }}>
    <div style={{ height:44, display:"flex", alignItems:"center", justifyContent:"center",
      background:dark?"#0A0A0A":C.bg, flexShrink:0 }}>
      <div style={{ width:96, height:26, background:"#000", borderRadius:18 }} />
    </div>
    <div style={{ display:"flex", justifyContent:"space-between", padding:"0 20px 6px",
      fontSize:11, flexShrink:0, color:dark?"#555":C.sub }}>
      <span style={{ fontWeight:700, color:dark?"#fff":C.text }}>9:41</span>
      <span>WiFi 🔋</span>
    </div>
    <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column" }}>
      {children}
    </div>
  </div>
);

const GH = ({ children, dark=false }) => (
  <div style={{
    background: dark
      ? "linear-gradient(135deg,#1E293B,#0F172A)"
      : "linear-gradient(135deg,"+C.orange+","+C.orange2+")",
    padding:"14px 18px 18px", color:"#fff", flexShrink:0,
  }}>{children}</div>
);

/* ── Leaflet map loader ────────────────────────────────── */
function useLeaflet() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.L) { setReady(true); return; }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => setReady(true);
    document.head.appendChild(script);
  }, []);
  return ready;
}

function MapPlaceholder() {
  return (
    <div style={{ width:"100%", height:"100%", background:"#e8edf2", display:"flex",
      flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, borderRadius:"inherit" }}>
      <div style={{ fontSize:36 }}>🗺️</div>
      <div style={{ fontSize:13, color:"#888", fontWeight:600 }}>กำลังโหลดแผนที่...</div>
    </div>
  );
}

/* ── Map: User (find companions) ─────────────────────── */
function UserMap({ style }) {
  const mapRef = useRef(null);
  const instRef = useRef(null);
  const leafletReady = useLeaflet();

  useEffect(() => {
    if (!leafletReady || !mapRef.current || instRef.current) return;
    const L = window.L;
    const map = L.map(mapRef.current, { center:[13.7563,100.5018], zoom:14, zoomControl:true });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom:19 }).addTo(map);
    instRef.current = map;

    // User location
    const userIcon = L.divIcon({
      html: '<div style="width:36px;height:36px;background:#FF6B35;border-radius:50%;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 10px rgba(0,0,0,0.3)">👵</div>',
      iconSize:[36,36], iconAnchor:[18,18], className:"",
    });
    L.marker([13.7563,100.5018], { icon:userIcon })
      .addTo(map)
      .bindPopup("<b>ตำแหน่งของคุณ</b><br>บ้านสมศรี ใจงาม");

    // Radius
    L.circle([13.7563,100.5018], {
      radius:1500, color:C.orange, fillColor:C.orange,
      fillOpacity:0.07, weight:1.5, dashArray:"8 5",
    }).addTo(map);

    // Companions
    const companions = [
      { lat:13.7620, lng:100.5060, name:"มาลี รักดี",  rating:4.97, dist:"0.3 กม.", svc:"🏥 โรงพยาบาล", online:true  },
      { lat:13.7490, lng:100.4980, name:"สมชาย ใจดี",  rating:4.85, dist:"0.7 กม.", svc:"💊 รับยา",     online:true  },
      { lat:13.7610, lng:100.5150, name:"วิภา สุขใจ",   rating:4.92, dist:"1.1 กม.", svc:"🎭 กิจกรรม",  online:false },
      { lat:13.7440, lng:100.5130, name:"สุชาติ ดีใจ",  rating:4.78, dist:"1.4 กม.", svc:"🛍️ ช้อปปิ้ง", online:true  },
      { lat:13.7660, lng:100.4910, name:"รัตนา สุขสม",  rating:4.88, dist:"1.8 กม.", svc:"🚶 เดินเล่น", online:true  },
    ];

    companions.forEach(c => {
      const col = c.online ? "#12B76A" : "#F79009";
      const icon = L.divIcon({
        html: '<div style="width:30px;height:30px;background:'+col+';border:2.5px solid #fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,0.25)">🧑</div>',
        iconSize:[30,30], iconAnchor:[15,15], className:"",
      });
      L.marker([c.lat, c.lng], { icon })
        .addTo(map)
        .bindPopup(
          "<div style='font-family:sans-serif;min-width:150px;line-height:1.6'>" +
          "<b style='font-size:13px'>" + c.name + "</b><br>" +
          "<span style='color:#888;font-size:11px'>⭐ " + c.rating + " · " + c.dist + "</span><br>" +
          "<span style='color:#FF6B35;font-size:12px'>" + c.svc + "</span><br>" +
          "<span style='color:" + col + ";font-size:11px;font-weight:700'>" + (c.online ? "● ว่างรับงาน" : "● ไม่ว่าง") + "</span>" +
          (c.online ? "<br><button onclick='void(0)' style='margin-top:6px;width:100%;padding:6px;background:#FF6B35;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;font-size:12px'>จองเลย</button>" : "") +
          "</div>"
        );
    });

    return () => { map.remove(); instRef.current = null; };
  }, [leafletReady]);

  return (
    <div style={{ position:"relative", ...style }}>
      {!leafletReady && <MapPlaceholder />}
      <div ref={mapRef} style={{ width:"100%", height:"100%", opacity: leafletReady ? 1 : 0 }} />
      {leafletReady && (
        <>
          <div style={{ position:"absolute", top:10, left:10, right:10, display:"flex", gap:5,
            zIndex:1000, overflowX:"auto", flexWrap:"nowrap" }}>
            {["ทั้งหมด","🏥 รพ.","💊 ยา","🎭 กิจกรรม","🛍️ ช้อปปิ้ง"].map((f,i) => (
              <span key={f} style={{ padding:"5px 12px",
                background:i===0?"#FF6B35":"rgba(255,255,255,0.96)",
                color:i===0?"#fff":"#333", borderRadius:20, fontSize:11,
                fontWeight:700, whiteSpace:"nowrap",
                boxShadow:"0 2px 8px rgba(0,0,0,0.12)", cursor:"pointer" }}>
                {f}
              </span>
            ))}
          </div>
          <div style={{ position:"absolute", bottom:10, left:10,
            background:"rgba(255,255,255,0.95)", borderRadius:12,
            padding:"8px 12px", fontSize:10, zIndex:1000,
            boxShadow:"0 2px 8px rgba(0,0,0,0.1)", lineHeight:1.9 }}>
            <div><span style={{ color:"#FF6B35" }}>●</span> คุณอยู่ที่นี่</div>
            <div><span style={{ color:C.green }}>●</span> Companion ว่าง</div>
            <div><span style={{ color:C.gold }}>●</span> ไม่ว่าง</div>
          </div>
        </>
      )}
    </div>
  );
}

/* ── Map: Companion (job route) ──────────────────────── */
function CompanionMap({ style }) {
  const mapRef = useRef(null);
  const instRef = useRef(null);
  const leafletReady = useLeaflet();

  useEffect(() => {
    if (!leafletReady || !mapRef.current || instRef.current) return;
    const L = window.L;
    const pickup = [13.7563, 100.5018];
    const dest   = [13.7420, 100.5330];
    const compPos = [13.7600, 100.4960];

    const map = L.map(mapRef.current, { center:[13.752,100.512], zoom:13, zoomControl:true });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom:19 }).addTo(map);
    instRef.current = map;

    const mkIcon = (emoji, color) => L.divIcon({
      html: '<div style="width:34px;height:34px;background:'+color+';border:3px solid #fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,0.3)">'+emoji+'</div>',
      iconSize:[34,34], iconAnchor:[17,17], className:"",
    });

    // Companion current position
    L.marker(compPos, { icon: mkIcon("🌸","#FF6B35") })
      .addTo(map).bindPopup("<b>ตำแหน่งของคุณ</b><br>มาลี รักดี · กำลังเดินทาง");

    // Pickup
    L.marker(pickup, { icon: mkIcon("👵","#12B76A") })
      .addTo(map).bindPopup("<b>📍 จุดรับลูกค้า</b><br>สมศรี ใจงาม · สุขุมวิท 22");

    // Destination
    L.marker(dest, { icon: mkIcon("🏥","#F04438") })
      .addTo(map).bindPopup("<b>🏥 ปลายทาง</b><br>โรงพยาบาลจุฬาลงกรณ์");

    // Route polyline (companion → pickup → dest)
    L.polyline([compPos, pickup], {
      color:"#FF6B35", weight:4, opacity:0.9, dashArray:"10 6",
    }).addTo(map);
    L.polyline([pickup, dest], {
      color:"#12B76A", weight:4, opacity:0.7,
    }).addTo(map);

    map.fitBounds([compPos, dest], { padding:[32,32] });

    return () => { map.remove(); instRef.current = null; };
  }, [leafletReady]);

  return (
    <div style={{ position:"relative", ...style }}>
      {!leafletReady && <MapPlaceholder />}
      <div ref={mapRef} style={{ width:"100%", height:"100%", opacity: leafletReady ? 1 : 0 }} />
      {leafletReady && (
        <>
          <div style={{ position:"absolute", top:10, left:"50%", transform:"translateX(-50%)",
            background:"rgba(18,183,106,0.92)", color:"#fff", borderRadius:20,
            padding:"6px 16px", fontSize:12, fontWeight:700,
            boxShadow:"0 2px 12px rgba(0,0,0,0.25)", zIndex:1000, whiteSpace:"nowrap" }}>
            ⏱️ ถึงจุดรับในประมาณ 5 นาที
          </div>
          <div style={{ position:"absolute", bottom:10, left:10,
            background:"rgba(255,255,255,0.95)", borderRadius:12,
            padding:"8px 12px", fontSize:10, zIndex:1000,
            boxShadow:"0 2px 8px rgba(0,0,0,0.1)", lineHeight:1.9 }}>
            <div><span style={{ color:C.orange }}>● - -</span> กำลังไปรับ</div>
            <div><span style={{ color:C.green }}>●——</span> เส้นทางหลัก</div>
            <div><span style={{ color:C.red }}>🏥</span> ปลายทาง</div>
          </div>
        </>
      )}
    </div>
  );
}

/* ── Map: Admin (live overview) ─────────────────────── */
function AdminMap({ style }) {
  const mapRef = useRef(null);
  const instRef = useRef(null);
  const leafletReady = useLeaflet();

  useEffect(() => {
    if (!leafletReady || !mapRef.current || instRef.current) return;
    const L = window.L;
    const map = L.map(mapRef.current, { center:[13.7563,100.5018], zoom:13, zoomControl:true });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom:19 }).addTo(map);
    instRef.current = map;

    const mkIcon = (emoji, color, size=32) => L.divIcon({
      html: '<div style="width:'+size+'px;height:'+size+'px;background:'+color+';border:2.5px solid #fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:'+(size*0.45)+'px;box-shadow:0 2px 8px rgba(0,0,0,0.3)">'+emoji+'</div>',
      iconSize:[size,size], iconAnchor:[size/2,size/2], className:"",
    });

    // All companions
    const companions = [
      { pos:[13.7620,100.5060], name:"มาลี รักดี",  status:"งาน",   job:"🏥 พาไปโรงพยาบาล", rating:4.97 },
      { pos:[13.7490,100.4980], name:"สมชาย ใจดี",  status:"ว่าง",  job:null,                rating:4.85 },
      { pos:[13.7610,100.5150], name:"วิภา สุขใจ",   status:"งาน",   job:"🎭 พากิจกรรม",     rating:4.92 },
      { pos:[13.7440,100.5130], name:"สุชาติ ดีใจ",  status:"ว่าง",  job:null,                rating:4.78 },
      { pos:[13.7660,100.4910], name:"รัตนา สุขสม",  status:"งาน",   job:"🛍️ ช้อปปิ้ง",     rating:4.88 },
    ];

    companions.forEach(c => {
      const col = c.status === "งาน" ? C.orange : C.green;
      L.marker(c.pos, { icon: mkIcon("🧑", col) })
        .addTo(map)
        .bindPopup(
          "<div style='font-family:sans-serif;min-width:160px;line-height:1.7'>" +
          "<b style='font-size:13px'>" + c.name + "</b><br>" +
          "<span style='color:#888;font-size:11px'>⭐ " + c.rating + "</span><br>" +
          "<span style='color:" + col + ";font-size:11px;font-weight:700'>● " + c.status + "</span>" +
          (c.job ? "<br><span style='color:#555;font-size:11px'>" + c.job + "</span>" : "") +
          "</div>"
        );
    });

    // Active jobs — routes
    const routes = [
      { from:[13.7620,100.5060], to:[13.7420,100.5330], label:"BK-001", col:"#2E90FA" },
      { from:[13.7660,100.4910], to:[13.7510,100.5200], label:"BK-004", col:"#A855F7" },
    ];
    routes.forEach(r => {
      L.polyline([r.from, r.to], {
        color:r.col, weight:3, opacity:0.75, dashArray:"8 5",
      }).addTo(map).bindPopup("<b>" + r.label + "</b> — กำลังเดินทาง");
    });

    // Users (destinations)
    const destinations = [
      { pos:[13.7420,100.5330], label:"🏥 รพ.จุฬา" },
      { pos:[13.7510,100.5200], label:"🛍️ CentralWorld" },
    ];
    destinations.forEach(d => {
      L.marker(d.pos, { icon: mkIcon("📍","#F04438",28) })
        .addTo(map).bindPopup("<b>" + d.label + "</b>");
    });

    return () => { map.remove(); instRef.current = null; };
  }, [leafletReady]);

  return (
    <div style={{ position:"relative", ...style }}>
      {!leafletReady && <MapPlaceholder />}
      <div ref={mapRef} style={{ width:"100%", height:"100%", opacity: leafletReady ? 1 : 0 }} />
      {leafletReady && (
        <div style={{ position:"absolute", bottom:12, left:12,
          background:"rgba(15,23,42,0.92)", borderRadius:12,
          padding:"10px 14px", fontSize:11, zIndex:1000,
          boxShadow:"0 2px 12px rgba(0,0,0,0.3)", lineHeight:2, color:"#fff" }}>
          <div><span style={{ color:C.orange }}>●</span> Companion กำลังงาน</div>
          <div><span style={{ color:C.green }}>●</span> Companion ว่าง</div>
          <div><span style={{ color:"#2E90FA" }}>- -</span> เส้นทางงาน</div>
          <div><span style={{ color:C.red }}>📍</span> จุดหมาย</div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   LANDING PAGE
═══════════════════════════════════════════════ */
function Landing({ go }) {
  return (
    <div style={{ minHeight:"100vh", fontFamily:"inherit", background:"#FFF9F6" }}>
      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:100,
        background:"rgba(255,255,255,0.96)", backdropFilter:"blur(20px)",
        borderBottom:"1px solid "+C.border, padding:"0 32px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"flex",
          alignItems:"center", justifyContent:"space-between", height:62 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, background:C.orange, borderRadius:10,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🌸</div>
            <span style={{ fontSize:20, fontWeight:900, color:C.text }}>
              Take<span style={{ color:C.orange }}>Care+</span>
            </span>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <Btn variant="ghost" small onClick={() => go("user")}>👵 ผู้ใช้บริการ</Btn>
            <Btn variant="ghost" small onClick={() => go("companion")}>🌸 Companion</Btn>
            <Btn small onClick={() => go("admin")}>🔐 Admin</Btn>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ background:"linear-gradient(150deg,#FFF3ED,#FFF9F6 55%,#FFF0E5)", padding:"80px 32px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"flex", alignItems:"center", gap:60, flexWrap:"wrap" }}>
          <div style={{ flex:"1 1 380px" }}>
            <div style={{ display:"inline-flex", alignItems:"center", gap:8,
              background:C.pale, border:"1px solid #FFD5BF", borderRadius:30,
              padding:"5px 14px", fontSize:12, fontWeight:700, color:C.orange, marginBottom:24 }}>
              🌸 บริการดูแลผู้สูงอายุ — ครบวงจร
            </div>
            <h1 style={{ fontSize:50, fontWeight:900, lineHeight:1.15, color:C.text, marginBottom:20 }}>
              เพื่อนแท้<br /><span style={{ color:C.orange }}>ผู้สูงวัย</span><br />ที่คุณวางใจได้
            </h1>
            <p style={{ fontSize:16, color:C.sub, lineHeight:1.85, marginBottom:32, maxWidth:440 }}>
              บริการพาผู้สูงอายุไปโรงพยาบาล รับยา และพากิจกรรม โดย Companion ที่ผ่านการตรวจสอบประวัติอาชญากรรมทุกคน พร้อมระบบติดตาม GPS แบบ real-time
            </p>
            <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
              <Btn onClick={() => go("user")} style={{ fontSize:15, padding:"14px 28px", borderRadius:16 }}>
                📱 เริ่มใช้งาน →
              </Btn>
              <Btn variant="ghost" onClick={() => go("companion")} style={{ fontSize:15, padding:"14px 28px", borderRadius:16 }}>
                💼 สมัคร Companion
              </Btn>
            </div>
            <div style={{ display:"flex", gap:32, marginTop:32 }}>
              {[["500+","Companion"],["4.9★","คะแนน"],["10K+","ผู้ใช้"]].map(([v,l]) => (
                <div key={l}>
                  <div style={{ fontSize:22, fontWeight:900, color:C.orange }}>{v}</div>
                  <div style={{ fontSize:11, color:C.sub, marginTop:2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Phone mock */}
          <div style={{ position:"relative" }}>
            <div style={{ width:230, background:"#fff", borderRadius:34,
              border:"8px solid #222", boxShadow:"0 30px 60px rgba(0,0,0,0.2)", overflow:"hidden" }}>
              <div style={{ height:32, background:"#111", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <div style={{ width:68, height:18, background:"#000", borderRadius:10 }} />
              </div>
              <div style={{ background:"linear-gradient(135deg,"+C.orange+","+C.orange2+")", padding:"14px 14px 18px" }}>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.7)" }}>สวัสดี คุณสมศรี 👋</div>
                <div style={{ fontSize:15, fontWeight:800, color:"#fff", marginTop:2 }}>ต้องการอะไร?</div>
                <div style={{ background:"rgba(255,255,255,0.2)", borderRadius:10, padding:"7px 12px",
                  marginTop:8, fontSize:11, color:"rgba(255,255,255,0.65)" }}>
                  🔍 ค้นหาบริการ...
                </div>
              </div>
              {[["🏥","พาไปโรงพยาบาล","฿150/ชม."],["🗺️","แผนที่ Companion","GPS live"],["💊","รับยา","฿100/ครั้ง"]].map(([ico,nm,pr]) => (
                <div key={nm} style={{ display:"flex", alignItems:"center", gap:10,
                  padding:"10px 14px", borderBottom:"1px solid "+C.border }}>
                  <span style={{ fontSize:20 }}>{ico}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12, fontWeight:700, color:C.text }}>{nm}</div>
                    <div style={{ fontSize:10, color:C.orange }}>{pr}</div>
                  </div>
                  <span style={{ fontSize:11, color:C.sub }}>→</span>
                </div>
              ))}
              <div style={{ display:"flex", justifyContent:"space-around", padding:"10px 0", borderTop:"1px solid "+C.border }}>
                {["🏠","🗺️","📅","❤️","👤"].map(i => <span key={i} style={{ fontSize:16 }}>{i}</span>)}
              </div>
            </div>
            <div style={{ position:"absolute", top:-12, right:-14, background:C.green, color:"#fff",
              borderRadius:14, padding:"7px 12px", fontSize:11, fontWeight:700,
              boxShadow:"0 4px 16px rgba(18,183,106,0.4)" }}>
              🛡️ ตรวจสอบแล้ว
            </div>
            <div style={{ position:"absolute", bottom:20, left:-20, background:"#fff", color:C.text,
              borderRadius:14, padding:"8px 12px", fontSize:11, fontWeight:700,
              boxShadow:"0 4px 16px rgba(0,0,0,0.15)", border:"1px solid "+C.border }}>
              📍 GPS Live Tracking
            </div>
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ padding:"80px 32px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:48 }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.orange, letterSpacing:3, marginBottom:8 }}>HOW IT WORKS</div>
            <h2 style={{ fontSize:34, fontWeight:900, color:C.text }}>ใช้งานง่าย 3 ขั้นตอน</h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
            {[
              ["🗺️","เปิดแผนที่","เห็น Companion ใกล้บ้านแบบ real-time พร้อมสถานะว่าง/ไม่ว่าง"],
              ["📅","จองทันที","เลือก Companion ที่ชอบ เลือกบริการ จ่ายเงินผ่านแอป"],
              ["🚗","ติดตาม GPS","ครอบครัวดูตำแหน่ง Companion ได้ตลอดเวลา มีปุ่ม SOS"],
            ].map(([ico,title,desc], i) => (
              <div key={title} style={{ background:C.card, borderRadius:22, padding:28,
                boxShadow:"0 2px 16px rgba(0,0,0,0.06)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:14, right:18, fontSize:44, opacity:0.05, fontWeight:900, color:C.orange }}>{i+1}</div>
                <div style={{ fontSize:38, marginBottom:14 }}>{ico}</div>
                <div style={{ fontSize:17, fontWeight:800, color:C.text, marginBottom:8 }}>{title}</div>
                <div style={{ fontSize:13, color:C.sub, lineHeight:1.7 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SAFETY */}
      <div style={{ background:C.navy, padding:"80px 32px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:48 }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.orange, letterSpacing:3, marginBottom:8 }}>SAFETY FIRST</div>
            <h2 style={{ fontSize:34, fontWeight:900, color:"#fff" }}>ปลอดภัยทุกขั้นตอน</h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
            {[
              ["🛡️","ตรวจประวัติอาชญากรรม","ตรวจสอบกับฐานข้อมูลตำรวจแห่งชาติ ทุก 3 เดือน"],
              ["📍","GPS real-time","ครอบครัวดูตำแหน่ง Companion ได้ตลอดเวลา"],
              ["⭐","ระบบรีวิวจริง","รีวิวจากผู้ใช้จริง โปร่งใส ตรวจสอบได้"],
              ["🚨","ปุ่ม SOS ฉุกเฉิน","กดปุ่มเดียว แจ้งตำแหน่งและครอบครัวทันที"],
              ["💳","ชำระเงินปลอดภัย","ผ่าน Omise รองรับบัตรและ PromptPay"],
              ["🏥","เชื่อมข้อมูลสุขภาพ","บันทึกยา นัดแพทย์ ส่งข้อมูลล่วงหน้าให้ Companion"],
            ].map(([ico,t,d]) => (
              <div key={t} style={{ background:"rgba(255,255,255,0.05)",
                border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:22 }}>
                <div style={{ fontSize:28, marginBottom:10 }}>{ico}</div>
                <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:6 }}>{t}</div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,0.45)", lineHeight:1.7 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding:"80px 32px", textAlign:"center" }}>
        <h2 style={{ fontSize:38, fontWeight:900, color:C.text, marginBottom:14 }}>เลือกบทบาทของคุณ</h2>
        <p style={{ fontSize:15, color:C.sub, marginBottom:36 }}>คลิกเพื่อเข้าใช้งาน</p>
        <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
          <Btn onClick={() => go("user")} style={{ fontSize:15, padding:"14px 32px", borderRadius:16 }}>👵 ผู้ใช้บริการ</Btn>
          <Btn variant="ghost" onClick={() => go("companion")} style={{ fontSize:15, padding:"14px 32px", borderRadius:16 }}>🌸 Companion</Btn>
          <Btn variant="dark" onClick={() => go("admin")} style={{ fontSize:15, padding:"14px 32px", borderRadius:16 }}>🔐 Admin Panel</Btn>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   USER APP
═══════════════════════════════════════════════ */
function UserApp({ back }) {
  const [tab, setTab] = useState("home");
  const nav = [
    { id:"home",     icon:"🏠", label:"หน้าแรก" },
    { id:"map",      icon:"🗺️", label:"แผนที่"  },
    { id:"bookings", icon:"📅", label:"การจอง"  },
    { id:"health",   icon:"❤️", label:"สุขภาพ"  },
    { id:"profile",  icon:"👤", label:"โปรไฟล์"  },
  ];
  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1a1a2e,#16213e)",
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      padding:"24px 16px", gap:20 }}>
      <div style={{ display:"flex", alignItems:"center", gap:14 }}>
        <button onClick={back} style={{ background:"rgba(255,255,255,0.12)", border:"none",
          borderRadius:10, padding:"7px 14px", color:"#fff", fontSize:13,
          cursor:"pointer", fontFamily:"inherit" }}>← กลับ</button>
        <span style={{ fontSize:11, letterSpacing:3, color:"rgba(255,255,255,0.35)", textTransform:"uppercase" }}>
          User App — ผู้ใช้บริการ
        </span>
      </div>
      <Phone>
        {tab === "home"     && <UHome onMap={() => setTab("map")} />}
        {tab === "map"      && <UMapScreen />}
        {tab === "bookings" && <UBookings />}
        {tab === "health"   && <UHealth />}
        {tab === "profile"  && <UProfile />}
        <BottomNav items={nav} active={tab} onSelect={setTab} />
      </Phone>
    </div>
  );
}

function UHome({ onMap }) {
  const services = [
    { ico:"🏥", name:"โรงพยาบาล", price:"฿150/ชม." },
    { ico:"💊", name:"รับยา",      price:"฿100/ครั้ง" },
    { ico:"🎭", name:"กิจกรรม",   price:"฿120/ชม." },
    { ico:"🛍️", name:"ช้อปปิ้ง", price:"฿90/ชม."  },
    { ico:"🚶", name:"เดินเล่น",  price:"฿80/ชม."  },
    { ico:"🤝", name:"งานสังคม", price:"฿130/ชม." },
  ];
  const comps = [
    { n:"มาลี รักดี",  r:4.97, d:"0.3", s:"🟢 ว่าง",    e:"👩",   bg:"#FFE4D6" },
    { n:"สมชาย ใจดี",  r:4.85, d:"0.7", s:"🟢 ว่าง",    e:"👨",   bg:"#DBEAFE" },
    { n:"วิภา สุขใจ",  r:4.92, d:"1.1", s:"🟡 บ่ายนี้", e:"👩‍⚕️", bg:"#D1FAE5" },
  ];
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)" }}>สวัสดี คุณสมศรี 👋</div>
            <div style={{ fontSize:19, fontWeight:800 }}>ต้องการอะไร?</div>
          </div>
          <Av emoji="👵" size={38} bg="rgba(255,255,255,0.2)" />
        </div>
        {/* Map banner */}
        <div onClick={onMap} style={{ background:"rgba(255,255,255,0.18)", borderRadius:12,
          padding:"10px 14px", display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
          <span style={{ fontSize:20 }}>🗺️</span>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:12, fontWeight:700 }}>ดู Companion บนแผนที่</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.7)" }}>4 คนว่างใกล้คุณตอนนี้</div>
          </div>
          <span style={{ fontSize:14, opacity:0.8 }}>→</span>
        </div>
      </GH>

      <div style={{ padding:"14px 14px 8px" }}>
        <div style={{ fontWeight:700, fontSize:14, color:C.text, marginBottom:10 }}>บริการทั้งหมด</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {services.map(s => (
            <div key={s.name} style={{ background:C.card, borderRadius:14, padding:"14px 10px",
              textAlign:"center", boxShadow:"0 2px 8px rgba(0,0,0,0.06)", cursor:"pointer" }}>
              <div style={{ fontSize:26, marginBottom:5 }}>{s.ico}</div>
              <div style={{ fontSize:12, fontWeight:700, color:C.text }}>{s.name}</div>
              <div style={{ fontSize:10, color:C.orange, marginTop:3 }}>{s.price}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:"6px 14px 12px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <span style={{ fontWeight:700, fontSize:14, color:C.text }}>เพื่อนใกล้บ้าน</span>
          <span style={{ fontSize:11, color:C.orange }}>ดูบนแผนที่ 🗺️</span>
        </div>
        <div style={{ background:C.card, borderRadius:16, overflow:"hidden", boxShadow:"0 2px 10px rgba(0,0,0,0.06)" }}>
          {comps.map((c, i) => (
            <div key={c.n} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 12px",
              borderBottom: i < comps.length-1 ? "1px solid "+C.border : "none" }}>
              <Av emoji={c.e} size={42} bg={c.bg} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:700, color:C.text }}>{c.n}</div>
                <div style={{ fontSize:10, color:C.sub, marginTop:2 }}>⭐ {c.r} · {c.d} กม.</div>
                <div style={{ fontSize:10, color:C.green, marginTop:2 }}>{c.s}</div>
              </div>
              <Btn small>จอง</Btn>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:"0 14px 18px" }}>
        <div style={{ background:"linear-gradient(135deg,"+C.red+",#c0392b)", borderRadius:16,
          padding:"12px 18px", display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
          <span style={{ fontSize:26 }}>🆘</span>
          <div>
            <div style={{ fontSize:14, fontWeight:800, color:"#fff" }}>ปุ่มฉุกเฉิน SOS</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)" }}>กดค้าง 3 วินาที เพื่อแจ้งเหตุ</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UMapScreen() {
  const comps = [
    { name:"มาลี รักดี",  r:4.97, d:"0.3", svc:"🏥 โรงพยาบาล", ok:true,  e:"👩",   bg:"#FFE4D6" },
    { name:"สมชาย ใจดี",  r:4.85, d:"0.7", svc:"💊 รับยา",     ok:true,  e:"👨",   bg:"#DBEAFE" },
    { name:"วิภา สุขใจ",  r:4.92, d:"1.1", svc:"🎭 กิจกรรม",  ok:false, e:"👩‍⚕️", bg:"#D1FAE5" },
    { name:"สุชาติ ดีใจ",  r:4.78, d:"1.4", svc:"🛍️ ช้อปปิ้ง", ok:true,  e:"👴",   bg:"#FEF9C3" },
  ];
  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
      {/* Search */}
      <div style={{ padding:"10px 14px", background:C.card, borderBottom:"1px solid "+C.border, flexShrink:0 }}>
        <div style={{ background:C.bg, borderRadius:12, padding:"9px 12px",
          display:"flex", gap:8, alignItems:"center", fontSize:12, color:C.sub }}>
          🔍 ค้นหาบริการหรือสถานที่...
        </div>
      </div>

      {/* Map */}
      <div style={{ flex:"0 0 300px", position:"relative" }}>
        <UserMap style={{ height:"100%", width:"100%" }} />
      </div>

      {/* Companion list */}
      <div style={{ flex:1, overflowY:"auto", background:C.card }}>
        <div style={{ display:"flex", gap:8, padding:"8px 14px", borderBottom:"1px solid "+C.border }}>
          {["ทั้งหมด","🟢 ว่าง","🏥 รพ.","💊 ยา","🎭 กิจ"].map((f,i) => (
            <span key={f} style={{ padding:"5px 12px",
              background:i===0?C.orange:C.bg, color:i===0?"#fff":C.text,
              borderRadius:20, fontSize:10, fontWeight:700, whiteSpace:"nowrap",
              border:"1px solid "+C.border, cursor:"pointer" }}>
              {f}
            </span>
          ))}
        </div>
        <div style={{ padding:"8px 0 4px 14px", fontSize:13, fontWeight:700, color:C.text }}>
          Companion ใกล้คุณ ({comps.filter(c=>c.ok).length} คนว่าง)
        </div>
        {comps.map((c,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px",
            borderBottom:"1px solid "+C.border, cursor:"pointer" }}>
            <Av emoji={c.e} size={40} bg={c.bg} />
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:700, color:C.text }}>{c.name}</div>
              <div style={{ fontSize:10, color:C.sub, marginTop:1 }}>⭐ {c.r} · {c.d} กม. · {c.svc}</div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
              <Badge color={c.ok?"green":"gray"}>{c.ok?"ว่าง":"ไม่ว่าง"}</Badge>
              {c.ok && <Btn small style={{ fontSize:10, padding:"4px 10px" }}>จอง</Btn>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UBookings() {
  const list = [
    { svc:"🏥 พาไปโรงพยาบาล", date:"พรุ่งนี้ 09:00 น.",  comp:"มาลี รักดี",  price:"฿450", st:"upcoming" },
    { svc:"💊 รับยา",           date:"25 ก.พ. 14:00 น.", comp:"สมชาย ใจดี", price:"฿100", st:"done" },
    { svc:"🎭 พากิจกรรม",      date:"20 ก.พ. 09:00 น.", comp:"วิภา สุขใจ",  price:"฿480", st:"done" },
  ];
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH><div style={{ fontSize:18, fontWeight:800 }}>การจองของฉัน 📅</div></GH>
      <div style={{ display:"flex", gap:8, padding:"12px 14px" }}>
        {["ทั้งหมด","กำลังมา","เสร็จแล้ว"].map((t,i) => (
          <span key={t} style={{ padding:"6px 14px",
            background:i===0?C.orange:C.card, color:i===0?"#fff":C.sub,
            borderRadius:20, fontSize:11, fontWeight:700,
            border:i===0?"none":"1px solid "+C.border, cursor:"pointer" }}>
            {t}
          </span>
        ))}
      </div>
      <div style={{ padding:"0 14px 18px", display:"flex", flexDirection:"column", gap:10 }}>
        {list.map((b,i) => (
          <div key={i} style={{ background:C.card, borderRadius:18, padding:16, boxShadow:"0 1px 10px rgba(0,0,0,0.07)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <div>
                <div style={{ fontSize:13, fontWeight:700, color:C.text }}>{b.svc}</div>
                <div style={{ fontSize:11, color:C.sub, marginTop:2 }}>{b.date}</div>
              </div>
              <Badge color={b.st==="upcoming"?"orange":"green"}>
                {b.st==="upcoming"?"กำลังมา":"เสร็จแล้ว"}
              </Badge>
            </div>
            <div style={{ background:C.bg, borderRadius:10, padding:"9px 11px",
              display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
              <span style={{ fontSize:18 }}>👩</span>
              <span style={{ fontSize:12, fontWeight:600, color:C.text, flex:1 }}>{b.comp}</span>
              {b.st==="upcoming" && <Btn small>โทร 📞</Btn>}
              {b.st==="done"     && <Btn small variant="ghost">รีวิว ⭐</Btn>}
            </div>
            <div style={{ textAlign:"right", fontSize:15, fontWeight:800, color:C.orange }}>{b.price}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UHealth() {
  const meds = [
    { n:"Metformin 500mg",   t:"08:00 หลังอาหาร",  done:false, ico:"💊", bg:"#FFF0E8" },
    { n:"Atorvastatin 10mg", t:"20:00 ก่อนนอน",     done:true,  ico:"💉", bg:"#F0FDF4" },
    { n:"Amlodipine 5mg",    t:"12:00 หลังอาหาร",  done:false, ico:"🧪", bg:"#EFF6FF" },
  ];
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH><div style={{ fontSize:18, fontWeight:800 }}>ข้อมูลสุขภาพ ❤️</div></GH>
      <div style={{ padding:"12px 14px 0", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        {[
          { ico:"🫀", val:"120/80", unit:"mmHg · ความดัน", st:"ปกติ",   ok:true  },
          { ico:"🩸", val:"98",     unit:"mg/dL · น้ำตาล", st:"ปกติ",   ok:true  },
          { ico:"⚖️", val:"62",     unit:"กก. · น้ำหนัก",  st:"ควบคุม", ok:false },
          { ico:"🚶", val:"3,240",  unit:"ก้าว · วันนี้",   st:"เป้า 5K",ok:false },
        ].map(m => (
          <div key={m.unit} style={{ background:C.card, borderRadius:18, padding:12,
            boxShadow:"0 1px 10px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize:18, marginBottom:5 }}>{m.ico}</div>
            <div style={{ fontSize:18, fontWeight:800, color:C.text, lineHeight:1 }}>{m.val}</div>
            <div style={{ fontSize:10, color:C.sub, marginTop:3 }}>{m.unit}</div>
            <div style={{ fontSize:11, fontWeight:600, color:m.ok?C.green:C.gold, marginTop:4 }}>● {m.st}</div>
          </div>
        ))}
      </div>
      <div style={{ padding:"12px 14px 0" }}>
        <div style={{ fontWeight:700, fontSize:14, color:C.text, marginBottom:8 }}>ยาประจำวันนี้</div>
        {meds.map(m => (
          <div key={m.n} style={{ background:C.card, borderRadius:12, padding:11,
            display:"flex", alignItems:"center", gap:10, marginBottom:8,
            boxShadow:"0 1px 6px rgba(0,0,0,0.05)" }}>
            <div style={{ width:38, height:38, borderRadius:10, background:m.bg,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:17 }}>{m.ico}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:12, fontWeight:700, color:C.text }}>{m.n}</div>
              <div style={{ fontSize:10, color:C.sub }}>{m.t}</div>
            </div>
            <div style={{ width:24, height:24, borderRadius:"50%",
              background:m.done?C.green:C.border,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:12, color:m.done?"#fff":C.sub }}>
              {m.done?"✓":"○"}
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding:"10px 14px 18px" }}>
        <div style={{ background:"linear-gradient(135deg,#FFF8F5,#fff)",
          border:"1.5px solid #FFD5BF", borderRadius:16, padding:14 }}>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <div>
              <div style={{ fontSize:11, color:C.sub }}>รพ.จุฬาลงกรณ์ · อายุรกรรม</div>
              <div style={{ fontSize:17, fontWeight:800, color:C.text, marginTop:4 }}>พรุ่งนี้ 10:30 น.</div>
            </div>
            <span style={{ fontSize:28 }}>🏥</span>
          </div>
          <Btn full style={{ marginTop:10, borderRadius:10 }}>🚗 จ้าง Companion พาไป</Btn>
        </div>
      </div>
    </div>
  );
}

function UProfile() {
  const items = [
    "❤️ ข้อมูลสุขภาพ","👨‍👩‍👧 ผู้ติดต่อฉุกเฉิน",
    "💳 วิธีชำระเงิน","🔔 การแจ้งเตือน",
    "🔒 ความเป็นส่วนตัว","🆘 ศูนย์ช่วยเหลือ",
  ];
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH><div style={{ height:36 }} /></GH>
      <div style={{ padding:"0 14px" }}>
        <div style={{ display:"flex", gap:12, alignItems:"flex-end", margin:"-28px 0 16px" }}>
          <div style={{ width:68, height:68, borderRadius:"50%", background:"#fff",
            border:"3px solid #fff", display:"flex", alignItems:"center",
            justifyContent:"center", fontSize:32, boxShadow:"0 4px 14px rgba(0,0,0,0.15)" }}>👵</div>
          <div style={{ paddingBottom:4 }}>
            <div style={{ fontSize:17, fontWeight:800, color:C.text }}>สมศรี ใจงาม</div>
            <div style={{ fontSize:11, color:C.sub }}>อายุ 72 ปี · กรุงเทพมหานคร</div>
          </div>
        </div>
        {items.map(m => {
          const [icon, ...rest] = m.split(" ");
          return (
            <div key={m} style={{ background:C.card, borderRadius:12, padding:"12px 14px",
              display:"flex", alignItems:"center", gap:10, marginBottom:8,
              boxShadow:"0 1px 5px rgba(0,0,0,0.05)", cursor:"pointer" }}>
              <span style={{ fontSize:18 }}>{icon}</span>
              <span style={{ flex:1, fontSize:13, fontWeight:600, color:C.text }}>{rest.join(" ")}</span>
              <span style={{ color:C.border, fontSize:16 }}>›</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   COMPANION APP
═══════════════════════════════════════════════ */
function CompanionApp({ back }) {
  const [tab, setTab] = useState("home");
  const nav = [
    { id:"home",     icon:"🏠", label:"หน้าแรก" },
    { id:"map",      icon:"🗺️", label:"แผนที่"  },
    { id:"jobs",     icon:"📋", label:"งาน"     },
    { id:"earnings", icon:"💰", label:"รายได้"  },
    { id:"profile",  icon:"👤", label:"โปรไฟล์"  },
  ];
  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#0F172A,#1E293B)",
      display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"center", padding:"24px 16px", gap:20 }}>
      <div style={{ display:"flex", alignItems:"center", gap:14 }}>
        <button onClick={back} style={{ background:"rgba(255,255,255,0.1)", border:"none",
          borderRadius:10, padding:"7px 14px", color:"#fff", fontSize:13,
          cursor:"pointer", fontFamily:"inherit" }}>← กลับ</button>
        <span style={{ fontSize:11, letterSpacing:3, color:"rgba(255,255,255,0.35)", textTransform:"uppercase" }}>
          Companion App
        </span>
      </div>
      <Phone dark>
        {tab === "home"     && <CHome />}
        {tab === "map"      && <CMapScreen />}
        {tab === "jobs"     && <CJobs />}
        {tab === "earnings" && <CEarnings />}
        {tab === "profile"  && <CProfile />}
        <BottomNav items={nav} active={tab} onSelect={setTab} />
      </Phone>
    </div>
  );
}

function CHome() {
  const [online, setOnline] = useState(true);
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH dark>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <div>
            <div style={{ fontSize:11, color:"#64748B" }}>สวัสดีตอนเช้า 🌸</div>
            <div style={{ fontSize:19, fontWeight:800, color:"#fff" }}>มาลี รักดี</div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
            <div onClick={() => setOnline(!online)} style={{ width:52, height:26,
              background:online?C.green:"#374151", borderRadius:13,
              position:"relative", cursor:"pointer" }}>
              <div style={{ position:"absolute", top:2, left:online?28:2, width:22, height:22,
                background:"#fff", borderRadius:11, transition:"left 0.25s" }} />
            </div>
            <span style={{ fontSize:9, color:online?C.green:"#64748B", fontWeight:700 }}>
              {online?"ออนไลน์":"ออฟไลน์"}
            </span>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {[["฿1,200","วันนี้"],["4.97⭐","คะแนน"],["312","งาน"]].map(([v,l]) => (
            <div key={l} style={{ flex:1, background:"rgba(255,255,255,0.07)",
              borderRadius:12, padding:"10px 8px", textAlign:"center" }}>
              <div style={{ fontSize:14, fontWeight:800, color:"#fff" }}>{v}</div>
              <div style={{ fontSize:10, color:"#64748B", marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </GH>

      {online && (
        <div style={{ margin:"12px 14px", background:"linear-gradient(135deg,#1E3A5F,#1E293B)",
          border:"1px solid #2E4A7A", borderRadius:16, padding:14 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <div style={{ fontSize:13, fontWeight:800, color:"#fff" }}>🔔 คำขอใหม่!</div>
            <Badge color="orange">เร่งด่วน</Badge>
          </div>
          <div style={{ fontSize:12, color:"#94A3B8", marginBottom:3 }}>🏥 พาไปโรงพยาบาล · 3 ชั่วโมง</div>
          <div style={{ fontSize:11, color:"#64748B", marginBottom:12 }}>📍 ห่าง 0.3 กม. · รพ.จุฬาฯ</div>
          <div style={{ display:"flex", gap:8 }}>
            <Btn small style={{ flex:1, justifyContent:"center", background:C.green, borderRadius:10 }}>✓ รับงาน</Btn>
            <Btn small style={{ flex:1, justifyContent:"center", background:"#374151", color:"#fff", borderRadius:10 }}>✕ ปฏิเสธ</Btn>
          </div>
        </div>
      )}

      <div style={{ padding:"8px 14px 18px" }}>
        <div style={{ fontWeight:700, fontSize:14, color:"#fff", marginBottom:8 }}>กำหนดการวันนี้</div>
        {[
          { t:"09:00", svc:"🏥 พาไปโรงพยาบาล", cl:"คุณสมศรี ใจงาม",  pr:"฿450", st:"กำลังมา" },
          { t:"14:00", svc:"💊 รับยา",           cl:"คุณประยงค์ ดีใจ", pr:"฿100", st:"รอ" },
        ].map((j,i) => (
          <div key={i} style={{ background:"#1E293B", borderRadius:12, padding:12,
            marginBottom:8, display:"flex", gap:10, alignItems:"center" }}>
            <div style={{ minWidth:42, textAlign:"center" }}>
              <div style={{ fontSize:13, fontWeight:800, color:C.orange }}>{j.t}</div>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:12, fontWeight:700, color:"#fff" }}>{j.svc}</div>
              <div style={{ fontSize:10, color:"#64748B" }}>{j.cl}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:13, fontWeight:800, color:C.green }}>{j.pr}</div>
              <Badge color={j.st==="กำลังมา"?"orange":"gray"}>{j.st}</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CMapScreen() {
  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", background:"#0F172A" }}>
      <div style={{ padding:"10px 14px", background:"#1E293B",
        borderBottom:"1px solid rgba(255,255,255,0.06)", flexShrink:0 }}>
        <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:2 }}>🗺️ แผนที่เส้นทาง</div>
        <div style={{ fontSize:11, color:"#64748B" }}>งานกำลังดำเนิน · BK-001 · สมศรี ใจงาม</div>
      </div>
      <div style={{ flex:1, position:"relative", minHeight:0 }}>
        <CompanionMap style={{ height:"100%", width:"100%" }} />
      </div>
      <div style={{ background:"#1E293B", borderTop:"1px solid rgba(255,255,255,0.06)",
        padding:"12px 14px", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
          <Av emoji="👵" size={44} bg="rgba(255,107,53,0.2)" />
          <div style={{ flex:1 }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#fff" }}>สมศรี ใจงาม</div>
            <div style={{ fontSize:11, color:"#64748B" }}>🏥 พาไปโรงพยาบาลจุฬาฯ · 3 ชั่วโมง</div>
          </div>
          <div style={{ fontSize:15, fontWeight:800, color:C.green }}>฿450</div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
          <div style={{ background:"rgba(255,255,255,0.06)", borderRadius:12, padding:"10px 12px" }}>
            <div style={{ fontSize:10, color:"#64748B" }}>จุดรับ</div>
            <div style={{ fontSize:12, fontWeight:700, color:"#fff", marginTop:2 }}>📍 สุขุมวิท 22</div>
          </div>
          <div style={{ background:"rgba(255,255,255,0.06)", borderRadius:12, padding:"10px 12px" }}>
            <div style={{ fontSize:10, color:"#64748B" }}>ปลายทาง</div>
            <div style={{ fontSize:12, fontWeight:700, color:"#fff", marginTop:2 }}>🏥 รพ.จุฬาลงกรณ์</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button style={{ flex:1, padding:"10px", background:"rgba(255,255,255,0.08)",
            color:"#fff", border:"none", borderRadius:12, fontSize:13,
            fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>📞 โทรหาลูกค้า</button>
          <button style={{ flex:1, padding:"10px", background:C.orange,
            color:"#fff", border:"none", borderRadius:12, fontSize:13,
            fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>🚗 นำทาง</button>
        </div>
      </div>
    </div>
  );
}

function CJobs() {
  const jobs = [
    { svc:"🏥 โรงพยาบาล", date:"วันนี้ 09:00",   cl:"สมศรี ใจงาม",  pr:"฿450", r:5 },
    { svc:"💊 รับยา",      date:"เมื่อวาน 14:00", cl:"ประยงค์ ดีใจ", pr:"฿100", r:5 },
    { svc:"🎭 กิจกรรม",   date:"20 ก.พ.",        cl:"วิชัย มงคล",   pr:"฿480", r:4 },
  ];
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH dark><div style={{ fontSize:18, fontWeight:800, color:"#fff" }}>ประวัติงาน 📋</div></GH>
      <div style={{ padding:"12px 14px", display:"flex", flexDirection:"column", gap:10 }}>
        {jobs.map((j,i) => (
          <div key={i} style={{ background:"#1E293B", borderRadius:12, padding:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#fff" }}>{j.svc}</div>
              <div style={{ fontSize:13, fontWeight:800, color:C.green }}>{j.pr}</div>
            </div>
            <div style={{ fontSize:11, color:"#64748B", marginBottom:5 }}>{j.date} · {j.cl}</div>
            <div style={{ fontSize:12, color:C.gold }}>{"⭐".repeat(j.r)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CEarnings() {
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH dark><div style={{ fontSize:18, fontWeight:800, color:"#fff" }}>รายได้ 💰</div></GH>
      <div style={{ padding:"12px 14px" }}>
        <div style={{ background:"linear-gradient(135deg,"+C.orange+","+C.orange2+")",
          borderRadius:16, padding:18, marginBottom:12 }}>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)" }}>รายได้เดือนนี้</div>
          <div style={{ fontSize:32, fontWeight:900, color:"#fff" }}>฿18,200</div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)", marginTop:3 }}>↑ +23% จากเดือนที่แล้ว</div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
          {[["฿1,200","วันนี้"],["฿6,800","สัปดาห์นี้"],["312","งานทั้งหมด"],["฿58/ชม.","เฉลี่ย"]].map(([v,l]) => (
            <div key={l} style={{ background:"#1E293B", borderRadius:12, padding:14 }}>
              <div style={{ fontSize:16, fontWeight:800, color:"#fff" }}>{v}</div>
              <div style={{ fontSize:11, color:"#64748B", marginTop:3 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ fontWeight:700, fontSize:13, color:"#fff", marginBottom:8 }}>บัญชีรับเงิน</div>
        <div style={{ background:"#1E293B", borderRadius:12, padding:14,
          display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:22 }}>🏦</span>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#fff" }}>กสิกรไทย (KBANK)</div>
            <div style={{ fontSize:11, color:"#64748B" }}>xxx-x-xxxx2-x</div>
          </div>
          <Btn small>แก้ไข</Btn>
        </div>
      </div>
    </div>
  );
}

function CProfile() {
  const items = ["📄 เอกสารของฉัน","🛡️ สถานะตรวจสอบประวัติ","🗓️ ตารางเวลา","⭐ รีวิวของฉัน","💳 บัญชีธนาคาร","🔔 การแจ้งเตือน"];
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <GH dark><div style={{ height:30 }} /></GH>
      <div style={{ padding:"0 14px" }}>
        <div style={{ display:"flex", gap:12, alignItems:"flex-end", margin:"-24px 0 14px" }}>
          <div style={{ width:68, height:68, borderRadius:"50%", background:C.orange,
            border:"3px solid #0F172A", display:"flex", alignItems:"center",
            justifyContent:"center", fontSize:30 }}>👩</div>
          <div style={{ paddingBottom:4 }}>
            <div style={{ fontSize:17, fontWeight:800, color:"#fff" }}>มาลี รักดี</div>
            <div style={{ display:"flex", gap:5, marginTop:4 }}>
              <Badge color="green">✓ อนุมัติแล้ว</Badge>
              <Badge color="blue">🛡️ ผ่านประวัติ</Badge>
            </div>
          </div>
        </div>
        {items.map(m => {
          const [icon, ...rest] = m.split(" ");
          return (
            <div key={m} style={{ background:"#1E293B", borderRadius:12, padding:"13px 14px",
              display:"flex", alignItems:"center", gap:10, marginBottom:8, cursor:"pointer" }}>
              <span style={{ fontSize:18 }}>{icon}</span>
              <span style={{ flex:1, fontSize:13, fontWeight:600, color:"#fff" }}>{rest.join(" ")}</span>
              <span style={{ color:"#475569", fontSize:16 }}>›</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   ADMIN PANEL
═══════════════════════════════════════════════ */
function AdminPanel({ back }) {
  const [sec, setSec] = useState("dashboard");
  const nav = [
    { id:"dashboard", ico:"📊", label:"Dashboard" },
    { id:"livemap",   ico:"🗺️", label:"Live Map"  },
    { id:"companions",ico:"👥", label:"Companions" },
    { id:"users",     ico:"👵", label:"Users"      },
    { id:"bookings",  ico:"📅", label:"Bookings"   },
    { id:"criminal",  ico:"🔍", label:"ตรวจประวัติ" },
    { id:"finance",   ico:"💰", label:"การเงิน"    },
  ];
  return (
    <div style={{ minHeight:"100vh", background:C.navy, display:"flex", fontFamily:"inherit" }}>
      {/* Sidebar */}
      <div style={{ width:210, background:C.navyMid,
        borderRight:"1px solid rgba(255,255,255,0.06)",
        display:"flex", flexDirection:"column", flexShrink:0, padding:"22px 0" }}>
        <div style={{ padding:"0 18px 20px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3 }}>
            <div style={{ width:30, height:30, background:C.orange, borderRadius:8,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>🌸</div>
            <span style={{ fontSize:15, fontWeight:900, color:"#fff" }}>
              Take<span style={{ color:C.orange }}>Care+</span>
            </span>
          </div>
          <div style={{ fontSize:9, color:"#475569", letterSpacing:2 }}>ADMIN PANEL</div>
        </div>
        <div style={{ flex:1, padding:"14px 10px", display:"flex", flexDirection:"column", gap:2 }}>
          {nav.map(n => (
            <button key={n.id} onClick={() => setSec(n.id)} style={{
              display:"flex", alignItems:"center", gap:9, padding:"10px",
              borderRadius:10, border:"none",
              background:sec===n.id?"rgba(255,107,53,0.15)":"transparent",
              color:sec===n.id?C.orange:"#64748B",
              cursor:"pointer", fontFamily:"inherit", fontSize:13,
              fontWeight:sec===n.id?700:500, textAlign:"left", width:"100%",
            }}>
              <span style={{ fontSize:17 }}>{n.ico}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </div>
        <div style={{ padding:"14px 10px", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={back} style={{ display:"flex", alignItems:"center", gap:9, padding:"10px",
            borderRadius:10, border:"none", background:"transparent", color:"#475569",
            cursor:"pointer", fontFamily:"inherit", fontSize:13, width:"100%" }}>
            ← ออกจากระบบ
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column" }}>
        {sec === "dashboard"  && <ADashboard />}
        {sec === "livemap"    && <ALiveMap />}
        {sec === "companions" && <ACompanions />}
        {sec === "users"      && <AUsers />}
        {sec === "bookings"   && <ABookings />}
        {sec === "criminal"   && <ACriminal />}
        {sec === "finance"    && <AFinance />}
      </div>
    </div>
  );
}

/* ── Admin shared ── */
const AHead = ({ title, sub }) => (
  <div style={{ background:C.navyMid, borderBottom:"1px solid rgba(255,255,255,0.06)",
    padding:"18px 28px", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
    <div>
      <div style={{ fontSize:20, fontWeight:800, color:"#fff" }}>{title}</div>
      {sub && <div style={{ fontSize:12, color:"#64748B", marginTop:2 }}>{sub}</div>}
    </div>
    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
      <div style={{ width:34, height:34, background:"rgba(255,255,255,0.06)", borderRadius:9,
        display:"flex", alignItems:"center", justifyContent:"center" }}>🔔</div>
      <div style={{ display:"flex", alignItems:"center", gap:8,
        background:"rgba(255,255,255,0.06)", borderRadius:10, padding:"6px 12px" }}>
        <span style={{ fontSize:17 }}>👨‍💼</span>
        <span style={{ fontSize:12, color:"#fff", fontWeight:600 }}>Admin</span>
      </div>
    </div>
  </div>
);

const SC = ({ icon, label, value, sub, color="orange" }) => {
  const clr = { green:C.green, red:C.red, gold:C.gold, orange:C.orange }[color] || C.orange;
  const ibg = { green:"rgba(18,183,106,0.15)", red:"rgba(240,68,56,0.15)",
    gold:"rgba(247,144,9,0.15)", orange:"rgba(255,107,53,0.15)" }[color] || "rgba(255,107,53,0.15)";
  return (
    <div style={{ background:C.navyMid, borderRadius:16, padding:18,
      border:"1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:11, color:"#64748B", marginBottom:5 }}>{label}</div>
          <div style={{ fontSize:26, fontWeight:900, color:"#fff" }}>{value}</div>
          {sub && <div style={{ fontSize:11, color:clr, marginTop:3 }}>{sub}</div>}
        </div>
        <div style={{ width:42, height:42, background:ibg, borderRadius:11,
          display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{icon}</div>
      </div>
    </div>
  );
};

const TR = ({ cols, children, header=false, alt=false }) => (
  <div style={{ display:"grid", gridTemplateColumns:cols, padding:"11px 20px",
    alignItems:"center", borderBottom:"1px solid rgba(255,255,255,"+(header?"0.06":"0.04")+")",
    background: alt ? "rgba(255,255,255,0.02)" : "transparent" }}>
    {children}
  </div>
);
const TH = ({ label }) => (
  <span style={{ fontSize:10, fontWeight:700, color:"#475569", letterSpacing:1, textTransform:"uppercase" }}>{label}</span>
);

/* ── Admin pages ── */
function ADashboard() {
  return (
    <div>
      <AHead title="Dashboard" sub="ภาพรวมระบบวันนี้" />
      <div style={{ padding:28 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>
          <SC icon="👥" label="Companion ทั้งหมด" value="527"      sub="↑ +12 สัปดาห์นี้" />
          <SC icon="👵" label="ผู้ใช้งาน"          value="10,284"  sub="↑ +234 เดือนนี้"   color="green" />
          <SC icon="📅" label="การจองวันนี้"       value="89"      sub="↑ +15% vs เมื่อวาน" />
          <SC icon="💰" label="รายได้วันนี้"       value="฿43,200" sub="↑ +8%"              color="green" />
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:14 }}>
          <div style={{ background:C.navyMid, borderRadius:16, padding:20,
            border:"1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:14 }}>การจองรายวัน (7 วัน)</div>
            <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:90 }}>
              {[65,80,55,90,75,89,100].map((v,i) => (
                <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                  <div style={{ width:"100%", borderRadius:5,
                    background:i===6?C.orange:"rgba(255,107,53,0.25)", height:v+"%" }} />
                  <span style={{ fontSize:9, color:"#475569" }}>{["จ","อ","พ","พฤ","ศ","ส","อา"][i]}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background:C.navyMid, borderRadius:16, padding:20,
            border:"1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:14 }}>รอดำเนินการ</div>
            {[
              { l:"Companion รออนุมัติ", v:14, c:C.gold   },
              { l:"ตรวจประวัติค้างอยู่", v:8,  c:C.red    },
              { l:"ร้องเรียนยังไม่แก้",  v:3,  c:C.orange },
            ].map(item => (
              <div key={item.l} style={{ display:"flex", justifyContent:"space-between",
                padding:"9px 0", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                <span style={{ fontSize:12, color:"#94A3B8" }}>{item.l}</span>
                <span style={{ fontSize:14, fontWeight:800, color:item.c }}>{item.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ALiveMap() {
  const activeJobs = [
    { id:"BK-001", comp:"มาลี รักดี",  user:"สมศรี ใจงาม",  svc:"🏥 โรงพยาบาล", eta:"5 นาที",         pr:"฿450" },
    { id:"BK-004", comp:"สุชาติ ดีใจ", user:"วิไล มงคล",   svc:"🛍️ ช้อปปิ้ง",  eta:"อยู่กับลูกค้า", pr:"฿200" },
    { id:"BK-007", comp:"รัตนา สุขสม", user:"ประยงค์ ดีใจ", svc:"🎭 กิจกรรม",   eta:"12 นาที",        pr:"฿360" },
  ];
  const compStatus = [
    { n:"มาลี รักดี",  st:"งาน",  jobs:8  },
    { n:"สมชาย ใจดี", st:"ว่าง",  jobs:6  },
    { n:"วิภา สุขใจ",  st:"ว่าง",  jobs:11 },
    { n:"สุชาติ ดีใจ", st:"งาน",  jobs:3  },
    { n:"รัตนา สุขสม", st:"งาน",  jobs:7  },
  ];

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column" }}>
      <AHead title="🗺️ Live Map — Real-time Tracking"
        sub={"งานที่กำลังดำเนิน: "+activeJobs.length+" งาน | Companion ออนไลน์: 34 คน"} />
      <div style={{ flex:1, display:"flex", overflow:"hidden", minHeight:0 }}>

        {/* Map area */}
        <div style={{ flex:1, position:"relative" }}>
          <AdminMap style={{ height:"100%", width:"100%" }} />

          {/* Live stats overlay */}
          <div style={{ position:"absolute", top:16, right:16, display:"flex",
            flexDirection:"column", gap:8, zIndex:1000 }}>
            {[
              { label:"กำลังให้บริการ", val:"12", color:C.green },
              { label:"ออนไลน์",        val:"34", color:C.blue  },
              { label:"ออฟไลน์",        val:"481",color:"#64748B" },
            ].map(s => (
              <div key={s.label} style={{ background:"rgba(15,23,42,0.9)",
                backdropFilter:"blur(10px)", borderRadius:12, padding:"10px 14px",
                minWidth:140, border:"1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ fontSize:22, fontWeight:900, color:s.color }}>{s.val}</div>
                <div style={{ fontSize:11, color:"#64748B" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Side panel */}
        <div style={{ width:290, background:C.navyMid,
          borderLeft:"1px solid rgba(255,255,255,0.06)", overflowY:"auto", flexShrink:0 }}>
          <div style={{ padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.06)",
            fontSize:13, fontWeight:700, color:"#fff" }}>
            📋 งานกำลังดำเนิน ({activeJobs.length})
          </div>
          {activeJobs.map((b,i) => (
            <div key={i} style={{ padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:11, color:C.orange, fontWeight:700 }}>{b.id}</span>
                <span style={{ fontSize:13, fontWeight:800, color:C.green }}>{b.pr}</span>
              </div>
              <div style={{ fontSize:13, fontWeight:700, color:"#fff", marginBottom:3 }}>{b.svc}</div>
              <div style={{ fontSize:11, color:"#94A3B8", marginBottom:1 }}>🧑 {b.comp}</div>
              <div style={{ fontSize:11, color:"#94A3B8", marginBottom:8 }}>👵 {b.user}</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ fontSize:10, color:"#64748B" }}>ETA: {b.eta}</div>
                <div style={{ display:"flex", gap:5 }}>
                  <button style={{ padding:"3px 8px", background:"rgba(46,144,250,0.15)",
                    color:C.blue, border:"none", borderRadius:6,
                    fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>ติดตาม</button>
                  <button style={{ padding:"3px 8px", background:"rgba(255,107,53,0.15)",
                    color:C.orange, border:"none", borderRadius:6,
                    fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>รายละเอียด</button>
                </div>
              </div>
            </div>
          ))}

          <div style={{ padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.06)",
            borderTop:"1px solid rgba(255,255,255,0.06)", fontSize:13, fontWeight:700, color:"#fff", marginTop:4 }}>
            🌸 สถานะ Companion
          </div>
          {compStatus.map((c,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:10,
              padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.03)" }}>
              <div style={{ width:8, height:8, borderRadius:"50%",
                background:c.st==="ว่าง"?C.green:C.gold, flexShrink:0 }} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12, fontWeight:600, color:"#fff" }}>{c.n}</div>
                <div style={{ fontSize:10, color:"#64748B" }}>{c.jobs} งาน/เดือน</div>
              </div>
              <Badge color={c.st==="ว่าง"?"green":"gold"}>{c.st}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ACompanions() {
  const cols = "2fr 1.5fr 1fr 1fr 1fr 1.5fr";
  const rows = [
    { n:"มาลี รักดี",       ph:"081-234-5678", r:4.97, j:312, st:"approved" },
    { n:"สมชาย ใจดี",      ph:"089-876-5432", r:4.85, j:198, st:"approved" },
    { n:"วิภา สุขใจ",       ph:"062-345-6789", r:4.92, j:245, st:"approved" },
    { n:"นิรันดร์ มั่นคง",  ph:"065-111-2222", r:0,    j:0,   st:"pending"  },
    { n:"สุมาลี ดีงาม",    ph:"083-444-5555", r:0,    j:0,   st:"pending"  },
  ];
  return (
    <div>
      <AHead title="จัดการ Companion" sub={"ทั้งหมด "+rows.length+" คน"} />
      <div style={{ padding:28 }}>
        <div style={{ background:C.navyMid, borderRadius:16,
          border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
          <TR cols={cols} header>
            {["ชื่อ","เบอร์โทร","คะแนน","งาน","สถานะ","จัดการ"].map(h => <TH key={h} label={h} />)}
          </TR>
          {rows.map((r,i) => (
            <TR key={i} cols={cols} alt={i%2!==0}>
              <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                <Av emoji="👩" size={32} bg={C.orange+"33"} />
                <span style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{r.n}</span>
              </div>
              <span style={{ fontSize:12, color:"#64748B" }}>{r.ph}</span>
              <span style={{ fontSize:12, color:C.gold }}>{r.r?"⭐ "+r.r:"—"}</span>
              <span style={{ fontSize:12, color:"#94A3B8" }}>{r.j||"ใหม่"}</span>
              <Badge color={r.st==="approved"?"green":"orange"}>
                {r.st==="approved"?"อนุมัติ":"รอตรวจ"}
              </Badge>
              <div style={{ display:"flex", gap:6 }}>
                <button style={{ padding:"4px 10px", background:"rgba(255,107,53,0.15)",
                  color:C.orange, border:"none", borderRadius:7,
                  fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>ดู</button>
                {r.st==="pending" && (
                  <button style={{ padding:"4px 10px", background:"rgba(18,183,106,0.15)",
                    color:C.green, border:"none", borderRadius:7,
                    fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>อนุมัติ</button>
                )}
              </div>
            </TR>
          ))}
        </div>
      </div>
    </div>
  );
}

function AUsers() {
  const cols = "2fr 1fr 1.5fr 1fr 1fr 1fr";
  const rows = [
    { n:"สมศรี ใจงาม",  age:72, ph:"081-111-2222", bk:18, st:"active"   },
    { n:"ประยงค์ ดีใจ", age:68, ph:"089-333-4444", bk:5,  st:"active"   },
    { n:"วิชัย มงคล",   age:75, ph:"062-555-6666", bk:23, st:"active"   },
    { n:"มาลี สุขสม",   age:70, ph:"065-777-8888", bk:2,  st:"inactive" },
  ];
  return (
    <div>
      <AHead title="จัดการผู้ใช้งาน" sub={"ทั้งหมด "+rows.length+" คน"} />
      <div style={{ padding:28 }}>
        <div style={{ background:C.navyMid, borderRadius:16,
          border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
          <TR cols={cols} header>
            {["ชื่อ","อายุ","เบอร์โทร","การจอง","สถานะ","จัดการ"].map(h => <TH key={h} label={h} />)}
          </TR>
          {rows.map((r,i) => (
            <TR key={i} cols={cols} alt={i%2!==0}>
              <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                <Av emoji="👵" size={32} bg="#1E3A5F" />
                <span style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{r.n}</span>
              </div>
              <span style={{ fontSize:12, color:"#94A3B8" }}>{r.age} ปี</span>
              <span style={{ fontSize:12, color:"#64748B" }}>{r.ph}</span>
              <span style={{ fontSize:12, color:"#94A3B8" }}>{r.bk} ครั้ง</span>
              <Badge color={r.st==="active"?"green":"gray"}>
                {r.st==="active"?"ใช้งาน":"ไม่ใช้"}
              </Badge>
              <button style={{ padding:"4px 10px", background:"rgba(255,107,53,0.15)",
                color:C.orange, border:"none", borderRadius:7,
                fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>ดู</button>
            </TR>
          ))}
        </div>
      </div>
    </div>
  );
}

function ABookings() {
  const cols = "0.8fr 1.5fr 1.5fr 1.5fr 1fr 0.8fr 1fr";
  const rows = [
    { id:"BK-001", u:"สมศรี ใจงาม",  c:"มาลี รักดี",  svc:"🏥 โรงพยาบาล", d:"01/03 09:00", pr:"฿450", st:"upcoming" },
    { id:"BK-002", u:"ประยงค์ ดีใจ", c:"สมชาย ใจดี", svc:"💊 รับยา",      d:"28/02 14:00", pr:"฿100", st:"done" },
    { id:"BK-003", u:"วิชัย มงคล",   c:"วิภา สุขใจ",  svc:"🎭 กิจกรรม",   d:"27/02 09:00", pr:"฿480", st:"done" },
  ];
  return (
    <div>
      <AHead title="การจองทั้งหมด" sub={rows.length+" รายการ"} />
      <div style={{ padding:28 }}>
        <div style={{ background:C.navyMid, borderRadius:16,
          border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
          <TR cols={cols} header>
            {["รหัส","ผู้ใช้","Companion","บริการ","วันที่","ราคา","สถานะ"].map(h => <TH key={h} label={h} />)}
          </TR>
          {rows.map((r,i) => (
            <TR key={i} cols={cols} alt={i%2!==0}>
              <span style={{ fontSize:11, color:C.orange, fontWeight:700 }}>{r.id}</span>
              <span style={{ fontSize:12, color:"#fff" }}>{r.u}</span>
              <span style={{ fontSize:12, color:"#94A3B8" }}>{r.c}</span>
              <span style={{ fontSize:12, color:"#94A3B8" }}>{r.svc}</span>
              <span style={{ fontSize:11, color:"#64748B" }}>{r.d}</span>
              <span style={{ fontSize:13, fontWeight:700, color:C.green }}>{r.pr}</span>
              <Badge color={r.st==="upcoming"?"orange":"green"}>
                {r.st==="upcoming"?"กำลังมา":"เสร็จ"}
              </Badge>
            </TR>
          ))}
        </div>
      </div>
    </div>
  );
}

function ACriminal() {
  const cols = "2fr 1fr 1.5fr 1fr 2fr";
  const rows = [
    { n:"นิรันดร์ มั่นคง", date:"28/02/68", doc:"✓ อัปโหลด", st:"pending" },
    { n:"สุมาลี ดีงาม",   date:"27/02/68", doc:"✓ อัปโหลด", st:"pending" },
    { n:"มาลี รักดี",     date:"01/01/68", doc:"✓ อัปโหลด", st:"cleared" },
    { n:"สมชาย ใจดี",    date:"15/12/67", doc:"✓ อัปโหลด", st:"cleared" },
  ];
  return (
    <div>
      <AHead title="🔍 ตรวจสอบประวัติอาชญากรรม" sub="รออนุมัติ 2 ราย" />
      <div style={{ padding:28 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
          <SC icon="⏳" label="รออนุมัติ" value="8"   sub="ต้องตรวจสอบ" color="gold"  />
          <SC icon="✅" label="ผ่านแล้ว"  value="502" sub="Cleared"     color="green" />
          <SC icon="⛔" label="ไม่ผ่าน"  value="13"  sub="Rejected"    color="red"   />
        </div>
        <div style={{ background:C.navyMid, borderRadius:16,
          border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
          <TR cols={cols} header>
            {["ชื่อ","วันที่สมัคร","เอกสาร","สถานะ","จัดการ"].map(h => <TH key={h} label={h} />)}
          </TR>
          {rows.map((r,i) => (
            <TR key={i} cols={cols} alt={i%2!==0}>
              <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                <Av emoji="👤" size={32}
                  bg={r.st==="pending"?"rgba(249,115,22,0.2)":"rgba(18,183,106,0.2)"} />
                <span style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{r.n}</span>
              </div>
              <span style={{ fontSize:11, color:"#64748B" }}>{r.date}</span>
              <span style={{ fontSize:12, color:C.green }}>{r.doc}</span>
              <Badge color={r.st==="cleared"?"green":"orange"}>
                {r.st==="cleared"?"ผ่าน":"รอตรวจ"}
              </Badge>
              <div style={{ display:"flex", gap:5 }}>
                <button style={{ padding:"4px 9px", background:"rgba(255,107,53,0.15)",
                  color:C.orange, border:"none", borderRadius:7,
                  fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>ดูเอกสาร</button>
                {r.st==="pending" && (
                  <>
                    <button style={{ padding:"4px 9px", background:"rgba(18,183,106,0.15)",
                      color:C.green, border:"none", borderRadius:7,
                      fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>✓</button>
                    <button style={{ padding:"4px 9px", background:"rgba(240,68,56,0.15)",
                      color:C.red, border:"none", borderRadius:7,
                      fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>✕</button>
                  </>
                )}
              </div>
            </TR>
          ))}
        </div>
      </div>
    </div>
  );
}

function AFinance() {
  return (
    <div>
      <AHead title="การเงิน 💰" sub="รายได้และการจ่ายเงิน" />
      <div style={{ padding:28 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>
          <SC icon="💰" label="รายได้เดือนนี้" value="฿860K"   sub="↑ +23%"         color="green" />
          <SC icon="📤" label="จ่าย Companion" value="฿688K"   sub="80% ของรายได้"              />
          <SC icon="📊" label="กำไรสุทธิ"     value="฿172K"   sub="Margin 20%"     color="green" />
          <SC icon="⏳" label="รอจ่าย"        value="฿43,200" sub="จ่ายวันศุกร์"   color="gold"  />
        </div>
        <div style={{ background:C.navyMid, borderRadius:16, padding:22,
          border:"1px solid rgba(255,255,255,0.06)", marginBottom:16 }}>
          <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:14 }}>รายได้รายเดือน (6 เดือน)</div>
          <div style={{ display:"flex", alignItems:"flex-end", gap:14, height:100 }}>
            {[{m:"ต.ค.",v:55},{m:"พ.ย.",v:62},{m:"ธ.ค.",v:75},{m:"ม.ค.",v:68},{m:"ก.พ.",v:80},{m:"มี.ค.",v:100}].map((d,i) => (
              <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
                <div style={{ width:"100%", borderRadius:7,
                  background:i===5?C.orange:"rgba(255,107,53,0.25)", height:d.v+"%" }} />
                <div style={{ fontSize:10, color:"#475569" }}>{d.m}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background:C.navyMid, borderRadius:16,
          border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
          <div style={{ padding:"14px 20px", borderBottom:"1px solid rgba(255,255,255,0.06)",
            fontSize:14, fontWeight:700, color:"#fff" }}>รายการรอจ่าย Companion</div>
          {[
            { n:"มาลี รักดี",  j:8,  amt:"฿3,600" },
            { n:"สมชาย ใจดี", j:5,  amt:"฿2,200" },
            { n:"วิภา สุขใจ",  j:11, amt:"฿5,400" },
          ].map((c,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:14,
              padding:"13px 20px", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
              <Av emoji="👩" size={34} bg="rgba(255,107,53,0.2)" />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{c.n}</div>
                <div style={{ fontSize:11, color:"#64748B" }}>{c.j} งาน</div>
              </div>
              <div style={{ fontSize:14, fontWeight:800, color:C.green, marginRight:12 }}>{c.amt}</div>
              <button style={{ padding:"7px 14px", background:"rgba(18,183,106,0.15)",
                color:C.green, border:"none", borderRadius:9,
                fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>โอน</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("landing");
  const back = () => setPage("landing");
  if (page === "user")      return <UserApp back={back} />;
  if (page === "companion") return <CompanionApp back={back} />;
  if (page === "admin")     return <AdminPanel back={back} />;
  return <Landing go={setPage} />;
}