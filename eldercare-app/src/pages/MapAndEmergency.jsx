import { useState, useEffect, useRef, useCallback } from "react";


//import  from './scr/App.jsx';
import { MapPage, EmergencyPage } from './pages/MapAndEmergency'

/* ── Design tokens ─────────────────────────────────────── */
const C = {
  orange: "#FF6B35", orange2: "#E85D25", pale: "#FFF3ED",
  bg: "#F7F8FA", card: "#FFFFFF", text: "#1C1C2E",
  sub: "#8B95A5", border: "#EAECF0",
  green: "#12B76A", red: "#F04438", blue: "#2E90FA",
  gold: "#F79009", navy: "#0F172A", navyMid: "#1E293B",
  teal: "#0EA5E9",
};

/* ── Leaflet loader hook ───────────────────────────────── */
function useLeaflet() {
  const [ready, setReady] = useState(!!window.L);
  useEffect(() => {
    if (window.L) { setReady(true); return; }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    const s = document.createElement("script");
    s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    s.onload = () => setReady(true);
    document.head.appendChild(s);
  }, []);
  return ready;
}

/* ── Mock data ─────────────────────────────────────────── */
const COMPANIONS = [
  { id:1, lat:13.7620, lng:100.5060, name:"มาลี รักดี",  rating:4.97, dist:0.3, svc:"🏥 โรงพยาบาล", price:150, jobs:312, exp:5, online:true,  emoji:"👩", bg:"#FFE4D6", verified:true  },
  { id:2, lat:13.7490, lng:100.4980, name:"สมชาย ใจดี",  rating:4.85, dist:0.7, svc:"💊 รับยา",     price:100, jobs:198, exp:3, online:true,  emoji:"👨", bg:"#DBEAFE", verified:true  },
  { id:3, lat:13.7610, lng:100.5150, name:"วิภา สุขใจ",   rating:4.92, dist:1.1, svc:"🎭 กิจกรรม",  price:120, jobs:245, exp:7, online:false, emoji:"👩‍⚕️", bg:"#D1FAE5", verified:true  },
  { id:4, lat:13.7440, lng:100.5130, name:"สุชาติ ดีใจ",  rating:4.78, dist:1.4, svc:"🛍️ ช้อปปิ้ง", price:90,  jobs:89,  exp:2, online:true,  emoji:"👴", bg:"#FEF9C3", verified:false },
  { id:5, lat:13.7660, lng:100.4910, name:"รัตนา สุขสม",  rating:4.88, dist:1.8, svc:"🚶 เดินเล่น", price:80,  jobs:156, exp:4, online:true,  emoji:"👩", bg:"#F3E8FF", verified:true  },
];

const SERVICES = [
  { id:"all", label:"ทั้งหมด", emoji:"🗺️" },
  { id:"hospital",  label:"โรงพยาบาล", emoji:"🏥" },
  { id:"pharmacy",  label:"รับยา",     emoji:"💊" },
  { id:"activity",  label:"กิจกรรม",  emoji:"🎭" },
  { id:"shopping",  label:"ช้อปปิ้ง", emoji:"🛍️" },
  { id:"walking",   label:"เดินเล่น", emoji:"🚶" },
];

/* ── Sub-components ────────────────────────────────────── */
const Badge = ({ color, children, sm }) => {
  const m = { green:{bg:"#ECFDF3",tx:C.green}, orange:{bg:"#FFF3ED",tx:C.orange}, blue:{bg:"#EFF8FF",tx:C.blue}, gray:{bg:"#F2F4F7",tx:C.sub} };
  const s = m[color] || m.gray;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", padding:sm?"2px 8px":"3px 10px",
      borderRadius:20, fontSize:sm?10:11, fontWeight:700, background:s.bg, color:s.tx, whiteSpace:"nowrap" }}>
      {children}
    </span>
  );
};

const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:1 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ fontSize:11, color: i <= full ? C.gold : "#DDD" }}>★</span>
      ))}
      <span style={{ fontSize:11, fontWeight:700, color:C.text, marginLeft:3 }}>{rating}</span>
    </span>
  );
};

/* ═══════════════════════════════════════════════
   MAP PAGE
═══════════════════════════════════════════════ */
export function MapPage() {
  const leafletReady = useLeaflet();
  const mapRef       = useRef(null);
  const mapInst      = useRef(null);
  const markersRef   = useRef({});
  const userMarker   = useRef(null);
  const routeLayer   = useRef(null);

  const [activeFilter, setActiveFilter]   = useState("all");
  const [selectedComp, setSelectedComp]   = useState(null);
  const [trackingComp, setTrackingComp]   = useState(null);
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [drawerOpen, setDrawerOpen]        = useState(true);
  const [searchText, setSearchText]        = useState("");
  const [userLat]  = useState(13.7563);
  const [userLng]  = useState(100.5018);
  const [compPos, setCompPos] = useState({ lat:13.7620, lng:100.5060 });

  /* ── Simulate companion movement when tracking ── */
  useEffect(() => {
    if (!trackingComp) return;
    const interval = setInterval(() => {
      setCompPos(prev => ({
        lat: prev.lat + (Math.random() - 0.5) * 0.001,
        lng: prev.lng + (Math.random() - 0.5) * 0.001,
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, [trackingComp]);

  /* ── Init Leaflet map ── */
  useEffect(() => {
    if (!leafletReady || !mapRef.current || mapInst.current) return;
    const L = window.L;
    const map = L.map(mapRef.current, {
      center: [userLat, userLng], zoom: 14,
      zoomControl: false, attributionControl: false,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom:19 }).addTo(map);
    L.control.zoom({ position:"bottomright" }).addTo(map);
    mapInst.current = map;

    /* User pin */
    const userIcon = L.divIcon({
      html:`<div style="
        width:44px;height:44px;background:${C.orange};border-radius:50%;
        border:4px solid #fff;display:flex;align-items:center;justify-content:center;
        font-size:20px;box-shadow:0 4px 16px rgba(255,107,53,0.5);
        animation:pulse-user 2s infinite">👵</div>
        <style>@keyframes pulse-user{0%,100%{box-shadow:0 4px 16px rgba(255,107,53,0.5)}
        50%{box-shadow:0 4px 28px rgba(255,107,53,0.8)}}</style>`,
      iconSize:[44,44], iconAnchor:[22,22], className:"",
    });
    userMarker.current = L.marker([userLat, userLng], { icon:userIcon })
      .addTo(map).bindPopup("<b>📍 คุณอยู่ที่นี่</b>");

    /* Radius circle */
    L.circle([userLat, userLng], {
      radius:2000, color:C.orange, fillColor:C.orange,
      fillOpacity:0.05, weight:1.5, dashArray:"8 6",
    }).addTo(map);

    return () => { map.remove(); mapInst.current = null; };
  }, [leafletReady]);

  /* ── Render companion markers ── */
  useEffect(() => {
    if (!mapInst.current) return;
    const L = window.L;
    const map = mapInst.current;

    // Clear existing
    Object.values(markersRef.current).forEach(m => map.removeLayer(m));
    markersRef.current = {};

    const filtered = COMPANIONS.filter(c => {
      if (showOnlineOnly && !c.online) return false;
      if (activeFilter !== "all" && !c.svc.toLowerCase().includes(activeFilter)) return false;
      if (searchText && !c.name.includes(searchText)) return false;
      return true;
    });

    filtered.forEach(c => {
      const col = c.online ? C.green : "#94A3B8";
      const isSelected = selectedComp?.id === c.id;
      const icon = L.divIcon({
        html:`<div style="
          width:${isSelected?46:36}px;height:${isSelected?46:36}px;
          background:${isSelected?C.orange:col};
          border:${isSelected?"4px":"3px"} solid #fff;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          font-size:${isSelected?20:15}px;
          box-shadow:0 ${isSelected?6:3}px ${isSelected?20:10}px rgba(0,0,0,${isSelected?0.3:0.2});
          transition:all 0.3s;cursor:pointer;
          ${isSelected?`outline:3px solid ${C.orange};outline-offset:3px;`:""}
        ">${c.emoji}</div>`,
        iconSize:[isSelected?46:36, isSelected?46:36],
        iconAnchor:[isSelected?23:18, isSelected?23:18],
        className:"",
      });

      const marker = L.marker([c.lat, c.lng], { icon })
        .addTo(map)
        .on("click", () => {
          setSelectedComp(c);
          setDrawerOpen(true);
          map.panTo([c.lat, c.lng], { animate:true, duration:0.5 });
        });

      markersRef.current[c.id] = marker;
    });
  }, [leafletReady, activeFilter, showOnlineOnly, searchText, selectedComp]);

  /* ── Draw route when tracking ── */
  useEffect(() => {
    if (!mapInst.current) return;
    const L = window.L;
    const map = mapInst.current;

    if (routeLayer.current) map.removeLayer(routeLayer.current);

    if (trackingComp) {
      routeLayer.current = L.layerGroup([
        L.polyline([[compPos.lat, compPos.lng], [userLat, userLng]], {
          color:C.orange, weight:4, dashArray:"12 6", opacity:0.9,
        }),
        L.polyline([[userLat, userLng], [13.7420, 100.5330]], {
          color:C.green, weight:4, opacity:0.7,
        }),
      ]).addTo(map);
    }
  }, [trackingComp, compPos]);

  /* ── Update tracking marker ── */
  useEffect(() => {
    if (!mapInst.current || !trackingComp || !markersRef.current[trackingComp.id]) return;
    const L = window.L;
    const m = markersRef.current[trackingComp.id];
    m.setLatLng([compPos.lat, compPos.lng]);
  }, [compPos, trackingComp]);

  const filteredList = COMPANIONS.filter(c => {
    if (showOnlineOnly && !c.online) return false;
    if (activeFilter !== "all" && !c.svc.toLowerCase().includes(activeFilter)) return false;
    if (searchText && !c.name.includes(searchText)) return false;
    return true;
  });

  const onlineCount = filteredList.filter(c => c.online).length;

  return (
    <div style={{ width:"100%", height:"100vh", display:"flex", flexDirection:"column",
      background:C.bg, fontFamily:"'Prompt','Sarabun',sans-serif", overflow:"hidden" }}>

      {/* ── Top Search Bar ── */}
      <div style={{ background:"#fff", borderBottom:"1px solid "+C.border,
        padding:"12px 16px", zIndex:100, flexShrink:0,
        boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ flex:1, background:C.bg, borderRadius:14, padding:"10px 14px",
            display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:16 }}>🔍</span>
            <input
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              placeholder="ค้นหาชื่อ Companion..."
              style={{ flex:1, border:"none", background:"transparent", fontSize:14,
                outline:"none", fontFamily:"inherit", color:C.text }}
            />
            {searchText && (
              <button onClick={() => setSearchText("")}
                style={{ border:"none", background:"none", cursor:"pointer", color:C.sub, fontSize:16 }}>×</button>
            )}
          </div>

          {/* Online toggle */}
          <div onClick={() => setShowOnlineOnly(!showOnlineOnly)} style={{
            display:"flex", alignItems:"center", gap:6, padding:"8px 12px",
            borderRadius:12, background:showOnlineOnly?C.pale:C.bg,
            border:"1.5px solid "+(showOnlineOnly?C.orange:C.border),
            cursor:"pointer", fontSize:11, fontWeight:700,
            color:showOnlineOnly?C.orange:C.sub, whiteSpace:"nowrap",
          }}>
            <div style={{ width:8, height:8, borderRadius:"50%",
              background:showOnlineOnly?C.green:C.sub }} />
            {showOnlineOnly ? "ว่างเท่านั้น" : "ทั้งหมด"}
          </div>
        </div>

        {/* Service filter chips */}
        <div style={{ display:"flex", gap:6, marginTop:10, overflowX:"auto", paddingBottom:2 }}>
          {SERVICES.map(svc => (
            <button key={svc.id} onClick={() => setActiveFilter(svc.id)} style={{
              padding:"6px 14px", borderRadius:20, border:"none",
              background:activeFilter===svc.id?C.orange:"#F0F0F0",
              color:activeFilter===svc.id?"#fff":C.sub,
              fontSize:12, fontWeight:700, cursor:"pointer",
              whiteSpace:"nowrap", fontFamily:"inherit",
              display:"flex", alignItems:"center", gap:5,
              transition:"all 0.2s",
            }}>
              <span>{svc.emoji}</span>
              <span>{svc.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Map + Panel ── */}
      <div style={{ flex:1, display:"flex", position:"relative", overflow:"hidden" }}>

        {/* MAP */}
        <div style={{ flex:1, position:"relative" }}>
          {!leafletReady && (
            <div style={{ position:"absolute", inset:0, background:C.bg,
              display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12, zIndex:10 }}>
              <div style={{ fontSize:48 }}>🗺️</div>
              <div style={{ fontSize:14, color:C.sub }}>กำลังโหลดแผนที่...</div>
              <div style={{ width:200, height:4, background:C.border, borderRadius:2 }}>
                <div style={{ width:"60%", height:"100%", background:C.orange, borderRadius:2,
                  animation:"loading 1.5s ease-in-out infinite" }} />
              </div>
              <style>{`@keyframes loading{0%{width:0}50%{width:80%}100%{width:0}}`}</style>
            </div>
          )}
          <div ref={mapRef} style={{ width:"100%", height:"100%", opacity:leafletReady?1:0 }} />

          {/* Tracking badge */}
          {trackingComp && (
            <div style={{ position:"absolute", top:16, left:"50%", transform:"translateX(-50%)",
              background:"rgba(18,183,106,0.95)", color:"#fff", borderRadius:24,
              padding:"10px 20px", fontSize:13, fontWeight:700,
              boxShadow:"0 4px 20px rgba(18,183,106,0.4)", zIndex:1000,
              display:"flex", alignItems:"center", gap:8, backdropFilter:"blur(8px)" }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:"#fff",
                animation:"blink 1s infinite" }} />
              กำลังติดตาม {trackingComp.name} · ETA 5 นาที
              <button onClick={() => { setTrackingComp(null); if(routeLayer.current) mapInst.current?.removeLayer(routeLayer.current); }}
                style={{ marginLeft:8, background:"rgba(255,255,255,0.25)", border:"none",
                  borderRadius:8, padding:"3px 8px", color:"#fff", cursor:"pointer",
                  fontSize:11, fontFamily:"inherit", fontWeight:700 }}>หยุด</button>
              <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
            </div>
          )}

          {/* Map legend */}
          {leafletReady && !trackingComp && (
            <div style={{ position:"absolute", bottom:20, left:12,
              background:"rgba(255,255,255,0.96)", borderRadius:14,
              padding:"10px 14px", fontSize:10, zIndex:1000,
              boxShadow:"0 2px 16px rgba(0,0,0,0.12)", lineHeight:2.2 }}>
              <div><span style={{ color:C.orange, fontWeight:900, marginRight:5 }}>●</span>คุณอยู่ที่นี่</div>
              <div><span style={{ color:C.green, fontWeight:900, marginRight:5 }}>●</span>Companion ว่าง</div>
              <div><span style={{ color:"#94A3B8", fontWeight:900, marginRight:5 }}>●</span>ไม่ว่าง</div>
            </div>
          )}
        </div>

        {/* ── Companion Panel ── */}
        <div style={{
          width: drawerOpen ? 340 : 0,
          background:"#fff",
          borderLeft:"1px solid "+C.border,
          display:"flex", flexDirection:"column",
          transition:"width 0.3s ease",
          overflow:"hidden",
          flexShrink:0,
        }}>
          {drawerOpen && (
            <>
              {/* Panel header */}
              <div style={{ padding:"16px 16px 12px", borderBottom:"1px solid "+C.border, flexShrink:0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontSize:15, fontWeight:800, color:C.text }}>Companion ใกล้คุณ</div>
                    <div style={{ fontSize:12, color:C.sub, marginTop:2 }}>
                      {onlineCount} คนว่าง · {filteredList.length} คนทั้งหมด
                    </div>
                  </div>
                  <button onClick={() => setDrawerOpen(false)}
                    style={{ width:32, height:32, border:"none", borderRadius:8,
                      background:C.bg, cursor:"pointer", fontSize:16, color:C.sub }}>✕</button>
                </div>
              </div>

              {/* Companion list */}
              <div style={{ flex:1, overflowY:"auto" }}>
                {filteredList.length === 0 ? (
                  <div style={{ padding:32, textAlign:"center", color:C.sub }}>
                    <div style={{ fontSize:36, marginBottom:12 }}>😔</div>
                    <div style={{ fontSize:14 }}>ไม่พบ Companion ที่ตรงกับเงื่อนไข</div>
                  </div>
                ) : filteredList.map(c => (
                  <CompanionCard
                    key={c.id}
                    companion={c}
                    selected={selectedComp?.id === c.id}
                    tracking={trackingComp?.id === c.id}
                    onSelect={() => {
                      setSelectedComp(c);
                      mapInst.current?.panTo([c.lat, c.lng], { animate:true, duration:0.5 });
                    }}
                    onTrack={() => setTrackingComp(trackingComp?.id===c.id ? null : c)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Toggle panel button */}
        {!drawerOpen && (
          <button onClick={() => setDrawerOpen(true)} style={{
            position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
            width:36, height:48, background:"#fff", border:"1px solid "+C.border,
            borderRadius:10, cursor:"pointer", fontSize:16, zIndex:100,
            boxShadow:"0 2px 12px rgba(0,0,0,0.1)", display:"flex",
            alignItems:"center", justifyContent:"center",
          }}>◀</button>
        )}
      </div>

      {/* ── Selected Companion Bottom Sheet ── */}
      {selectedComp && (
        <CompanionSheet
          companion={selectedComp}
          tracking={trackingComp?.id === selectedComp.id}
          onClose={() => setSelectedComp(null)}
          onTrack={() => setTrackingComp(trackingComp?.id===selectedComp.id ? null : selectedComp)}
        />
      )}
    </div>
  );
}

/* ── Companion Card (in side panel) ── */
function CompanionCard({ companion:c, selected, tracking, onSelect, onTrack }) {
  return (
    <div onClick={onSelect} style={{
      padding:"14px 16px",
      borderBottom:"1px solid "+C.border,
      background:selected?"#FFF8F5":tracking?"#F0FDF4":"#fff",
      cursor:"pointer",
      borderLeft:selected?`3px solid ${C.orange}`:tracking?`3px solid ${C.green}`:"3px solid transparent",
      transition:"background 0.2s",
    }}>
      <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
        <div style={{ position:"relative", flexShrink:0 }}>
          <div style={{ width:46, height:46, borderRadius:"50%", background:c.bg,
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>
            {c.emoji}
          </div>
          <div style={{ position:"absolute", bottom:0, right:0, width:13, height:13,
            borderRadius:"50%", background:c.online?C.green:"#94A3B8",
            border:"2px solid #fff" }} />
        </div>

        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <div style={{ fontSize:14, fontWeight:700, color:C.text, flex:1 }}>{c.name}</div>
            {tracking && (
              <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:10,
                fontWeight:700, color:C.green }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:C.green,
                  animation:"blink-dot 1s infinite" }} />
                Live
                <style>{`@keyframes blink-dot{0%,100%{opacity:1}50%{opacity:0}}`}</style>
              </div>
            )}
          </div>
          <div style={{ fontSize:11, color:C.sub, marginTop:2 }}>{c.svc}</div>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:6, flexWrap:"wrap" }}>
            <Stars rating={c.rating} />
            <span style={{ fontSize:10, color:C.sub }}>📍 {c.dist} กม.</span>
            <span style={{ fontSize:10, fontWeight:700, color:C.orange }}>฿{c.price}/ชม.</span>
            {c.verified && <Badge color="green" sm>✓ ผ่านประวัติ</Badge>}
          </div>
        </div>
      </div>

      {selected && (
        <div style={{ display:"flex", gap:8, marginTop:12 }}>
          <button onClick={e => { e.stopPropagation(); onTrack(); }} style={{
            flex:1, padding:"8px", border:"none", borderRadius:10,
            background:tracking?"rgba(18,183,106,0.1)":C.pale,
            color:tracking?C.green:C.orange,
            fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
          }}>
            {tracking ? "⏹ หยุดติดตาม" : "📍 ติดตาม GPS"}
          </button>
          <button onClick={e => e.stopPropagation()} style={{
            flex:1, padding:"8px", border:"none", borderRadius:10,
            background:C.orange, color:"#fff",
            fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
          }}>
            📅 จองเลย
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Companion Bottom Sheet (mobile-style detail) ── */
function CompanionSheet({ companion:c, tracking, onClose, onTrack }) {
  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.3)",
        zIndex:200, backdropFilter:"blur(2px)" }} />

      {/* Sheet */}
      <div style={{
        position:"fixed", bottom:0, left:0, right:0,
        background:"#fff", borderRadius:"24px 24px 0 0",
        zIndex:201, padding:"0 0 32px",
        boxShadow:"0 -8px 40px rgba(0,0,0,0.2)",
        animation:"slideUp 0.3s ease",
        maxHeight:"85vh", overflowY:"auto",
      }}>
        <style>{`@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>

        {/* Handle */}
        <div style={{ padding:"12px 0 0", display:"flex", justifyContent:"center" }}>
          <div style={{ width:40, height:4, background:C.border, borderRadius:2 }} />
        </div>

        {/* Header */}
        <div style={{ padding:"16px 20px 0", display:"flex", gap:16, alignItems:"flex-start" }}>
          <div style={{ position:"relative" }}>
            <div style={{ width:72, height:72, borderRadius:"50%", background:c.bg,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:36,
              boxShadow:"0 4px 16px rgba(0,0,0,0.1)" }}>
              {c.emoji}
            </div>
            <div style={{ position:"absolute", bottom:2, right:2, width:16, height:16,
              borderRadius:"50%", background:c.online?C.green:"#94A3B8", border:"2.5px solid #fff" }} />
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:20, fontWeight:800, color:C.text }}>{c.name}</div>
            <div style={{ fontSize:13, color:C.sub, marginTop:2 }}>{c.svc}</div>
            <div style={{ display:"flex", gap:8, marginTop:8, flexWrap:"wrap" }}>
              <Badge color={c.online?"green":"gray"}>{c.online?"🟢 ว่างรับงาน":"⭕ ไม่ว่าง"}</Badge>
              {c.verified && <Badge color="blue">🛡️ ผ่านตรวจประวัติ</Badge>}
            </div>
          </div>
          <button onClick={onClose} style={{ width:32, height:32, border:"none", borderRadius:8,
            background:C.bg, cursor:"pointer", fontSize:18 }}>✕</button>
        </div>

        {/* Stats row */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:1,
          margin:"16px 20px 0", background:C.border, borderRadius:16, overflow:"hidden" }}>
          {[["⭐", c.rating, "คะแนน"], ["💼", c.jobs+" งาน", "สำเร็จ"], ["📅", c.exp+" ปี", "ประสบการณ์"]].map(([ico,val,lab]) => (
            <div key={lab} style={{ background:"#fff", padding:"12px 8px", textAlign:"center" }}>
              <div style={{ fontSize:18 }}>{ico}</div>
              <div style={{ fontSize:15, fontWeight:800, color:C.text, marginTop:4 }}>{val}</div>
              <div style={{ fontSize:10, color:C.sub }}>{lab}</div>
            </div>
          ))}
        </div>

        {/* Price */}
        <div style={{ margin:"16px 20px 0", background:C.pale,
          borderRadius:14, padding:"14px 16px",
          display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ fontSize:12, color:C.sub }}>ราคาบริการ</div>
            <div style={{ fontSize:24, fontWeight:900, color:C.orange, marginTop:2 }}>
              ฿{c.price}<span style={{ fontSize:13, fontWeight:600, color:C.sub }}>/ชั่วโมง</span>
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:12, color:C.sub }}>ห่างจากคุณ</div>
            <div style={{ fontSize:16, fontWeight:700, color:C.text, marginTop:2 }}>📍 {c.dist} กม.</div>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ padding:"16px 20px 0", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          <button onClick={onTrack} style={{
            padding:"14px", border:tracking?`2px solid ${C.green}`:"2px solid "+C.border,
            borderRadius:14, background:tracking?"rgba(18,183,106,0.08)":"#fff",
            color:tracking?C.green:C.text,
            fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
          }}>
            {tracking ? "⏹ หยุดติดตาม" : "📍 ติดตาม GPS"}
          </button>
          <button style={{
            padding:"14px", border:"none", borderRadius:14,
            background:C.orange, color:"#fff",
            fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
          }}>
            📅 จองเลย
          </button>
        </div>

        {/* Phone */}
        <div style={{ padding:"12px 20px 0" }}>
          <button style={{
            width:"100%", padding:"14px", border:"none", borderRadius:14,
            background:"#F0FDF4", color:C.green,
            fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
          }}>
            📞 โทรหา {c.name.split(" ")[0]}
          </button>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════
   EMERGENCY SOS PAGE
═══════════════════════════════════════════════ */
export function EmergencyPage() {
  const [phase, setPhase] = useState("idle"); // idle | holding | sent | calling
  const [holdProgress, setHoldProgress] = useState(0);
  const [holdTimer, setHoldTimer] = useState(null);
  const [countdown, setCountdown] = useState(3);
  const [activeTab, setActiveTab] = useState("sos"); // sos | contacts | history
  const [location] = useState({ address:"ถ.สุขุมวิท ซ.22, กรุงเทพฯ", lat:13.7563, lng:100.5018 });

  const contacts = [
    { name:"สมศักดิ์ ใจงาม", role:"ลูกชาย",   phone:"081-234-5678", emoji:"👨", bg:"#DBEAFE" },
    { name:"วิไล ศรีสุข",    role:"ลูกสาว",   phone:"089-876-5432", emoji:"👩", bg:"#D1FAE5" },
    { name:"หมอสมพงษ์",     role:"แพทย์ประจำ", phone:"02-245-6789",  emoji:"👨‍⚕️", bg:"#FEF3C7" },
  ];

  const history = [
    { date:"25 ก.พ. 67 · 14:32", type:"ทดสอบระบบ",         status:"resolved", color:C.green },
    { date:"12 ม.ค. 67 · 08:15", type:"หกล้ม (False Alarm)", status:"resolved", color:C.gold  },
  ];

  /* ── Hold-to-trigger logic ── */
  const startHold = useCallback(() => {
    if (phase !== "idle") return;
    setPhase("holding");
    setHoldProgress(0);
    setCountdown(3);

    let progress = 0;
    let count = 3;

    const timer = setInterval(() => {
      progress += 100 / 30; // 3 seconds at 100ms intervals
      count = Math.max(0, 3 - Math.floor(progress / 33));
      setHoldProgress(Math.min(100, progress));
      setCountdown(count);

      if (progress >= 100) {
        clearInterval(timer);
        setPhase("sent");
        // Auto reset after 5s
        setTimeout(() => setPhase("idle"), 8000);
      }
    }, 100);

    setHoldTimer(timer);
  }, [phase]);

  const cancelHold = useCallback(() => {
    if (holdTimer) clearInterval(holdTimer);
    setHoldTimer(null);
    setPhase("idle");
    setHoldProgress(0);
    setCountdown(3);
  }, [holdTimer]);

  useEffect(() => {
    return () => { if (holdTimer) clearInterval(holdTimer); };
  }, [holdTimer]);

  const circumference = 2 * Math.PI * 72; // radius=72

  return (
    <div style={{ minHeight:"100vh", fontFamily:"'Prompt','Sarabun',sans-serif",
      background: phase==="sent"
        ? "linear-gradient(135deg,#064E3B,#065F46)"
        : "linear-gradient(160deg,#0A0A0A 0%,#1A0A0A 40%,#2D1515 100%)",
      display:"flex", flexDirection:"column", transition:"background 0.8s ease" }}>

      {/* ── Header ── */}
      <div style={{ padding:"20px 20px 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", letterSpacing:3, textTransform:"uppercase" }}>
            ElderCare
          </div>
          <div style={{ fontSize:18, fontWeight:800, color:"#fff", marginTop:2 }}>ระบบฉุกเฉิน SOS</div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>ตำแหน่งปัจจุบัน</div>
          <div style={{ fontSize:12, fontWeight:600, color:"rgba(255,255,255,0.7)", marginTop:2 }}>
            📍 {location.address}
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display:"flex", padding:"16px 20px 0", gap:6 }}>
        {[["sos","🆘 SOS"],["contacts","👥 ผู้ติดต่อ"],["history","📋 ประวัติ"]].map(([id,label]) => (
          <button key={id} onClick={() => setActiveTab(id)} style={{
            flex:1, padding:"9px 0", border:"none", borderRadius:12,
            background:activeTab===id?"rgba(255,255,255,0.15)":"rgba(255,255,255,0.05)",
            color:activeTab===id?"#fff":"rgba(255,255,255,0.4)",
            fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
            transition:"all 0.2s",
            borderBottom:activeTab===id?"2px solid "+C.red:"2px solid transparent",
          }}>{label}</button>
        ))}
      </div>

      {/* ── SOS TAB ── */}
      {activeTab === "sos" && (
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center",
          justifyContent:"center", padding:"24px 20px", gap:24 }}>

          {/* Status text */}
          <div style={{ textAlign:"center" }}>
            {phase === "idle" && (
              <>
                <div style={{ fontSize:32, marginBottom:12 }}>🆘</div>
                <div style={{ fontSize:22, fontWeight:900, color:"#fff", marginBottom:8 }}>
                  กดค้างไว้เพื่อแจ้งเหตุ
                </div>
                <div style={{ fontSize:14, color:"rgba(255,255,255,0.5)", lineHeight:1.7 }}>
                  ระบบจะส่งตำแหน่งและแจ้งเตือน<br />ผู้ติดต่อฉุกเฉินทันที
                </div>
              </>
            )}
            {phase === "holding" && (
              <>
                <div style={{ fontSize:28, marginBottom:12, animation:"shake 0.3s infinite" }}>⚠️</div>
                <div style={{ fontSize:26, fontWeight:900, color:C.red, marginBottom:8 }}>
                  กำลังส่ง SOS...
                </div>
                <div style={{ fontSize:52, fontWeight:900, color:"#fff", lineHeight:1 }}>{countdown}</div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.5)", marginTop:8 }}>
                  ปล่อยเพื่อยกเลิก
                </div>
                <style>{`@keyframes shake{0%,100%{transform:translateX(0)}33%{transform:translateX(-3px)}66%{transform:translateX(3px)}}`}</style>
              </>
            )}
            {phase === "sent" && (
              <>
                <div style={{ fontSize:48, marginBottom:12, animation:"bounce 0.5s ease" }}>✅</div>
                <div style={{ fontSize:22, fontWeight:900, color:"#fff", marginBottom:8 }}>
                  ส่ง SOS สำเร็จ!
                </div>
                <div style={{ fontSize:14, color:"rgba(255,255,255,0.7)", lineHeight:1.8 }}>
                  แจ้งเตือน {contacts.length} คนแล้ว<br />
                  ตำแหน่งถูกส่งเรียบร้อย
                </div>
                <style>{`@keyframes bounce{0%{transform:scale(0)}70%{transform:scale(1.2)}100%{transform:scale(1)}}`}</style>
              </>
            )}
          </div>

          {/* Big SOS Button */}
          <div style={{ position:"relative", width:190, height:190, cursor:"pointer" }}>
            {/* Ripple rings (idle) */}
            {phase === "idle" && [0,1,2].map(i => (
              <div key={i} style={{
                position:"absolute", inset:`${-i*18}px`,
                borderRadius:"50%", border:`2px solid rgba(240,68,56,${0.3-i*0.08})`,
                animation:`ripple 2s ease-in-out ${i*0.6}s infinite`,
              }} />
            ))}
            <style>{`@keyframes ripple{0%{transform:scale(0.85);opacity:0.6}50%{transform:scale(1);opacity:0.3}100%{transform:scale(0.85);opacity:0.6}}`}</style>

            {/* Progress ring */}
            <svg style={{ position:"absolute", inset:"-10px", width:"calc(100% + 20px)", height:"calc(100% + 20px)" }}
              viewBox="0 0 220 220">
              {/* Background ring */}
              <circle cx="110" cy="110" r="95" fill="none"
                stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
              {/* Progress ring */}
              {phase === "holding" && (
                <circle cx="110" cy="110" r="95" fill="none"
                  stroke={C.red} strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2*Math.PI*95}`}
                  strokeDashoffset={`${2*Math.PI*95 * (1 - holdProgress/100)}`}
                  transform="rotate(-90 110 110)"
                  style={{ transition:"stroke-dashoffset 0.1s linear" }}
                />
              )}
            </svg>

            {/* Button */}
            <div
              onMouseDown={startHold}
              onMouseUp={cancelHold}
              onMouseLeave={cancelHold}
              onTouchStart={startHold}
              onTouchEnd={cancelHold}
              style={{
                width:"100%", height:"100%", borderRadius:"50%",
                background: phase==="sent"
                  ? "linear-gradient(135deg,#10B981,#059669)"
                  : phase==="holding"
                  ? "linear-gradient(135deg,#DC2626,#991B1B)"
                  : "linear-gradient(135deg,#EF4444,#B91C1C)",
                border:"none",
                display:"flex", flexDirection:"column",
                alignItems:"center", justifyContent:"center",
                cursor:"pointer", userSelect:"none",
                boxShadow: phase==="sent"
                  ? "0 0 0 0 rgba(16,185,129,0.4), 0 12px 40px rgba(16,185,129,0.5)"
                  : "0 0 0 0 rgba(239,68,68,0.4), 0 12px 40px rgba(239,68,68,0.5)",
                transform: phase==="holding" ? "scale(0.95)" : "scale(1)",
                transition:"all 0.15s ease",
              }}
            >
              <span style={{ fontSize:44 }}>{phase==="sent"?"✓":"🆘"}</span>
              <span style={{ fontSize:16, fontWeight:900, color:"#fff", marginTop:6, letterSpacing:1 }}>
                {phase==="sent" ? "ส่งแล้ว" : "SOS"}
              </span>
              {phase==="idle" && (
                <span style={{ fontSize:10, color:"rgba(255,255,255,0.7)", marginTop:4 }}>
                  กดค้างไว้ 3 วินาที
                </span>
              )}
            </div>
          </div>

          {/* Notified contacts (after send) */}
          {phase === "sent" && (
            <div style={{ width:"100%", background:"rgba(255,255,255,0.08)",
              borderRadius:20, padding:"16px", backdropFilter:"blur(10px)" }}>
              <div style={{ fontSize:13, fontWeight:700, color:"rgba(255,255,255,0.7)", marginBottom:12 }}>
                ✅ แจ้งเตือนแล้ว
              </div>
              {contacts.map((c,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10,
                  padding:"8px 0", borderBottom:i<contacts.length-1?"1px solid rgba(255,255,255,0.08)":0 }}>
                  <div style={{ width:34, height:34, borderRadius:"50%", background:c.bg,
                    display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{c.emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:"#fff" }}>{c.name}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.5)" }}>{c.role}</div>
                  </div>
                  <div style={{ fontSize:11, fontWeight:700, color:C.green }}>✓ แจ้งแล้ว</div>
                </div>
              ))}
            </div>
          )}

          {/* Quick call buttons */}
          {phase === "idle" && (
            <div style={{ width:"100%", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <button style={{
                padding:"14px 12px", border:"none", borderRadius:16,
                background:"rgba(255,255,255,0.08)", color:"#fff",
                fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
                backdropFilter:"blur(8px)",
              }}>
                📞 โทร 1669<br />
                <span style={{ fontSize:10, fontWeight:400, color:"rgba(255,255,255,0.5)" }}>ฉุกเฉิน EMS</span>
              </button>
              <button style={{
                padding:"14px 12px", border:"none", borderRadius:16,
                background:"rgba(255,255,255,0.08)", color:"#fff",
                fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
                backdropFilter:"blur(8px)",
              }}>
                🚔 โทร 191<br />
                <span style={{ fontSize:10, fontWeight:400, color:"rgba(255,255,255,0.5)" }}>ตำรวจ</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── CONTACTS TAB ── */}
      {activeTab === "contacts" && (
        <div style={{ flex:1, padding:"20px" }}>
          <div style={{ fontSize:16, fontWeight:800, color:"#fff", marginBottom:16 }}>
            ผู้ติดต่อฉุกเฉิน
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {contacts.map((c,i) => (
              <div key={i} style={{ background:"rgba(255,255,255,0.07)",
                borderRadius:18, padding:"16px",
                backdropFilter:"blur(8px)", border:"1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                  <div style={{ width:52, height:52, borderRadius:"50%", background:c.bg,
                    display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>{c.emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>{c.name}</div>
                    <div style={{ fontSize:12, color:"rgba(255,255,255,0.5)", marginTop:3 }}>{c.role}</div>
                    <div style={{ fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.7)", marginTop:3 }}>{c.phone}</div>
                  </div>
                  <button style={{ width:44, height:44, borderRadius:12, border:"none",
                    background:"rgba(18,183,106,0.2)", color:C.green,
                    cursor:"pointer", fontSize:20, display:"flex",
                    alignItems:"center", justifyContent:"center" }}>📞</button>
                </div>
              </div>
            ))}
          </div>

          <button style={{ marginTop:16, width:"100%", padding:"14px",
            border:"2px dashed rgba(255,255,255,0.2)", borderRadius:18,
            background:"transparent", color:"rgba(255,255,255,0.4)",
            fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
            + เพิ่มผู้ติดต่อ
          </button>
        </div>
      )}

      {/* ── HISTORY TAB ── */}
      {activeTab === "history" && (
        <div style={{ flex:1, padding:"20px" }}>
          <div style={{ fontSize:16, fontWeight:800, color:"#fff", marginBottom:16 }}>
            ประวัติ SOS
          </div>

          {history.length === 0 ? (
            <div style={{ textAlign:"center", padding:40, color:"rgba(255,255,255,0.3)" }}>
              <div style={{ fontSize:40, marginBottom:12 }}>📭</div>
              <div>ยังไม่มีประวัติ</div>
            </div>
          ) : history.map((h,i) => (
            <div key={i} style={{ background:"rgba(255,255,255,0.07)",
              borderRadius:16, padding:"14px 16px", marginBottom:10,
              border:"1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:700, color:"#fff" }}>{h.type}</div>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:4 }}>{h.date}</div>
                </div>
                <span style={{ padding:"3px 10px", borderRadius:20, fontSize:10,
                  fontWeight:700, background:"rgba(255,255,255,0.08)", color:h.color }}>
                  {h.status === "resolved" ? "✓ แก้ไขแล้ว" : "⚠️ ค้างอยู่"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Bottom GPS status bar ── */}
      <div style={{ padding:"12px 20px 28px",
        background:"rgba(0,0,0,0.3)", backdropFilter:"blur(10px)",
        borderTop:"1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:C.green,
              animation:"blink-gps 2s infinite" }} />
            <span style={{ fontSize:11, color:"rgba(255,255,255,0.5)" }}>GPS พร้อมใช้งาน</span>
            <style>{`@keyframes blink-gps{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
          </div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>
            {contacts.length} ผู้ติดต่อ · แจ้งอัตโนมัติ ✓
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   ROOT — toggle between Map / Emergency
═══════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("map"); // map | emergency

  return (
    <div style={{ minHeight:"100vh", fontFamily:"'Prompt','Sarabun',sans-serif" }}>
      {/* Tab switcher (demo nav) */}
      <div style={{ position:"fixed", top:0, left:0, right:0, zIndex:9999,
        display:"flex", justifyContent:"center", gap:8,
        padding:"10px 16px", background:"rgba(0,0,0,0.7)",
        backdropFilter:"blur(10px)" }}>
        {[["map","🗺️ Map & Tracking"],["emergency","🆘 Emergency SOS"]].map(([id,label]) => (
          <button key={id} onClick={() => setPage(id)} style={{
            padding:"8px 20px", borderRadius:20, border:"none",
            background:page===id?"#FF6B35":"rgba(255,255,255,0.1)",
            color:"#fff", fontSize:13, fontWeight:700,
            cursor:"pointer", fontFamily:"inherit",
          }}>{label}</button>
        ))}
      </div>

      {/* Spacer for fixed nav */}
      <div style={{ height:52 }} />

      {page === "map"       && <MapPage />}
      {page === "emergency" && <EmergencyPage />}
    </div>
  );
}