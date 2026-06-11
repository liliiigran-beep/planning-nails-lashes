//@ts-nocheck
import { useState, useRef } from "react";

const COLORS = {
  cream: "#F5EFE6", sand: "#E8DDD0", sandDark: "#D4C4B0",
  brown: "#3D2B1F", brownMid: "#8B6B57", accent: "#C9A882",
  white: "#FDFAF6", softGray: "#B0A090",
};

const DEFAULT_SLOT_TIMES = ["9h00", "10h00", "11h00", "14h00", "15h00", "16h00", "17h00"];
const DEFAULT_DAY_LABELS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

const PALETTES = [
  { name: "Sable & Brun",  bg1: "#F5EFE6", bg2: "#D4B896", text: "#3D2B1F", accent: "#C9A882", card: "#FDFAF6" },
  { name: "Rose Nude",     bg1: "#FAF0EE", bg2: "#E8C4B8", text: "#4A2828", accent: "#D4957A", card: "#FFF8F6" },
  { name: "Sage & Crème",  bg1: "#F0F2EC", bg2: "#C8D4C0", text: "#2A3828", accent: "#8FAF84", card: "#F8FAF6" },
  { name: "Ardoise Douce", bg1: "#EEF0F4", bg2: "#C0C8D8", text: "#1E2A3A", accent: "#7A9ABF", card: "#F6F8FC" },
  { name: "Nuit Velours",  bg1: "#1A1220", bg2: "#2E1A38", text: "#F0E8F8", accent: "#C9A0DC", card: "#2A1E34" },
];

const FONT_PAIRS = [
  { name: "Georgia · Classique",  display: "Georgia, serif",               body: "Georgia, serif",               google: null },
  { name: "Dancing · Manuscrite", display: "'Dancing Script', cursive",    body: "Georgia, serif",               google: "Dancing+Script:wght@400;600;700" },
  { name: "Futura · Moderne",     display: "'Century Gothic', sans-serif", body: "'Century Gothic', sans-serif", google: null },
  { name: "Didot · Luxe",         display: "Didot, 'Bodoni MT', serif",    body: "Georgia, serif",               google: null },
];

const DEFAULT_DESIGN = {
  paletteIdx: 0, fontIdx: 0,
  showBrandName: true, brandName: "Lovely Nails", brandSub: "And Lashes",
  title: "Créneaux disponibles", titleSize: 22,
  showSubtitle: true, subtitle: "Réservation par message", subtitleSize: 9,
  showContact: true, contact: "lovelynailsandlashes", contactSize: 11,
  bannerUrl: null, bannerSize: 60,
};

function buildWeekSlots(slotTimes, dayLabels) {
  const obj = {};
  dayLabels.forEach((d) => { obj[d] = {}; slotTimes.forEach((s) => { obj[d][s] = { available: false, client: "" }; }); });
  return obj;
}

function buildDefaultWeeks() {
  return [
    { id: 1, label: "Semaine 1", active: true,  dayLabels: [...DEFAULT_DAY_LABELS], slotTimes: [...DEFAULT_SLOT_TIMES], slots: buildWeekSlots(DEFAULT_SLOT_TIMES, DEFAULT_DAY_LABELS) },
    { id: 2, label: "Semaine 2", active: false, dayLabels: [...DEFAULT_DAY_LABELS], slotTimes: [...DEFAULT_SLOT_TIMES], slots: buildWeekSlots(DEFAULT_SLOT_TIMES, DEFAULT_DAY_LABELS) },
    { id: 3, label: "Semaine 3", active: false, dayLabels: [...DEFAULT_DAY_LABELS], slotTimes: [...DEFAULT_SLOT_TIMES], slots: buildWeekSlots(DEFAULT_SLOT_TIMES, DEFAULT_DAY_LABELS) },
    { id: 4, label: "Semaine 4", active: false, dayLabels: [...DEFAULT_DAY_LABELS], slotTimes: [...DEFAULT_SLOT_TIMES], slots: buildWeekSlots(DEFAULT_SLOT_TIMES, DEFAULT_DAY_LABELS) },
  ];
}

function useFontLoader(googleKey) {
  const loaded = useRef({});
  if (googleKey && !loaded.current[googleKey]) {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${googleKey}&display=swap`;
    document.head.appendChild(l);
    loaded.current[googleKey] = true;
  }
}

function Toggle({ value, onChange, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <button onClick={() => onChange(!value)} style={{ width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer", background: value ? COLORS.accent : COLORS.sandDark, position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
        <div style={{ position: "absolute", top: 3, left: value ? 22 : 3, width: 18, height: 18, borderRadius: "50%", background: COLORS.white, transition: "left 0.2s" }} />
      </button>
      {label && <span style={{ fontSize: 13, color: COLORS.brownMid }}>{label}</span>}
    </div>
  );
}

function SectionLabel({ children }) {
  return <div style={{ fontSize: 10, letterSpacing: 3, color: COLORS.softGray, textTransform: "uppercase", marginBottom: 10, marginTop: 24 }}>{children}</div>;
}

const inputBase = {
  border: `1px solid ${COLORS.sandDark}`, borderRadius: 8, padding: "7px 10px",
  fontSize: 12, color: COLORS.brown, background: COLORS.white,
  fontFamily: "Georgia, serif", outline: "none", boxSizing: "border-box",
};

// ─── Week Panel ───────────────────────────────────────────────────────────────

function WeekPanel({ week, onChange, isOpen, onToggleOpen }) {
  const updateWeekProp = (key, val) => onChange({ ...week, [key]: val });
  const [editingSlot, setEditingSlot] = useState(null);
  const [editValue, setEditValue] = useState("");

  const updateDayLabel = (idx, newLabel) => {
    if (!newLabel.trim()) return;
    const oldLabel = week.dayLabels[idx];
    if (newLabel === oldLabel) return;
    const newDayLabels = week.dayLabels.map((d, i) => i === idx ? newLabel : d);
    const newSlots = {};
    newDayLabels.forEach((d, i) => { newSlots[d] = week.slots[week.dayLabels[i]] || {}; });
    onChange({ ...week, dayLabels: newDayLabels, slots: newSlots });
  };

  const startEdit = (s) => { setEditingSlot(s); setEditValue(s); };
  const confirmEdit = (old) => {
    const n = editValue.trim();
    if (!n || n === old) { setEditingSlot(null); return; }
    const newSlotTimes = week.slotTimes.map((s) => s === old ? n : s);
    const newSlots = {};
    week.dayLabels.forEach((d) => {
      newSlots[d] = {};
      Object.keys(week.slots[d] || {}).forEach((s) => { newSlots[d][s === old ? n : s] = week.slots[d][s]; });
    });
    onChange({ ...week, slotTimes: newSlotTimes, slots: newSlots });
    setEditingSlot(null);
  };

  const addSlotTime = () => {
    let unique = "Nouveau", i = 1;
    while (week.slotTimes.includes(unique)) unique = `Nouveau ${i++}`;
    const newSlotTimes = [...week.slotTimes, unique];
    const newSlots = {};
    week.dayLabels.forEach((d) => { newSlots[d] = { ...week.slots[d], [unique]: { available: false, client: "" } }; });
    onChange({ ...week, slotTimes: newSlotTimes, slots: newSlots });
    setTimeout(() => startEdit(unique), 50);
  };

  const removeSlotTime = (slot) => {
    const newSlotTimes = week.slotTimes.filter((s) => s !== slot);
    const newSlots = {};
    week.dayLabels.forEach((d) => { newSlots[d] = { ...week.slots[d] }; delete newSlots[d][slot]; });
    onChange({ ...week, slotTimes: newSlotTimes, slots: newSlots });
  };

  const toggleCell = (day, slot) => {
    onChange({ ...week, slots: { ...week.slots, [day]: { ...week.slots[day], [slot]: { ...week.slots[day][slot], available: !week.slots[day][slot].available } } } });
  };

  const setClient = (day, slot, client) => {
    onChange({ ...week, slots: { ...week.slots, [day]: { ...week.slots[day], [slot]: { ...week.slots[day][slot], client } } } });
  };

  const total = week.dayLabels.reduce((a, d) => a + week.slotTimes.filter((s) => week.slots[d]?.[s]?.available).length, 0);

  // Fixed col width for all columns so header & body always align
  const COL_W = 100;
  const TIME_W = 90;

  return (
    <div style={{ border: `1.5px solid ${week.active ? COLORS.accent : COLORS.sandDark}`, borderRadius: 16, overflow: "hidden", transition: "border-color 0.2s" }}>
      {/* Header bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: week.active ? `${COLORS.accent}18` : COLORS.white, cursor: "pointer" }} onClick={onToggleOpen}>
        <div onClick={(e) => e.stopPropagation()}>
          <Toggle value={week.active} onChange={(v) => updateWeekProp("active", v)} />
        </div>
        <input
          value={week.label}
          onChange={(e) => updateWeekProp("label", e.target.value)}
          onClick={(e) => e.stopPropagation()}
          style={{ ...inputBase, fontWeight: 600, fontSize: 14, flex: 1, background: "transparent", border: "none", padding: "4px 0", borderBottom: `1px dashed ${COLORS.sandDark}` }}
        />
        <span style={{ fontSize: 12, color: COLORS.brownMid, whiteSpace: "nowrap" }}>{total} dispo</span>
        <span style={{ fontSize: 16, color: COLORS.sandDark, userSelect: "none", marginLeft: 4 }}>{isOpen ? "▲" : "▼"}</span>
      </div>

      {/* Grid */}
      {isOpen && (
        <div style={{ padding: "12px 16px 16px", background: COLORS.white }}>
          {/* Scrollable table wrapper — the WHOLE table scrolls together */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", tableLayout: "fixed" }}>
              <colgroup>
                <col style={{ width: TIME_W }} />
                {week.dayLabels.map((_, i) => <col key={i} style={{ width: COL_W }} />)}
              </colgroup>
              <thead>
                <tr>
                  <th style={{ width: TIME_W, padding: "6px 8px", fontSize: 10, color: COLORS.softGray, letterSpacing: 2, textAlign: "left", fontWeight: 400 }}>HEURE</th>
                  {week.dayLabels.map((d, di) => (
                    <th key={di} style={{ width: COL_W, padding: "4px 4px 8px" }}>
                      <input
                        defaultValue={d}
                        onBlur={(e) => updateDayLabel(di, e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                        style={{ ...inputBase, width: "100%", textAlign: "center", fontWeight: 600, fontSize: 10, letterSpacing: 1, padding: "5px 4px" }}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {week.slotTimes.map((slot, si) => (
                  <tr key={slot} style={{ background: si % 2 === 0 ? COLORS.white : COLORS.cream }}>
                    {/* Time label */}
                    <td style={{ width: TIME_W, padding: "6px 8px", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                        {editingSlot === slot
                          ? <input autoFocus value={editValue} onChange={(e) => setEditValue(e.target.value)}
                              onBlur={() => confirmEdit(slot)} onKeyDown={(e) => { if (e.key === "Enter") confirmEdit(slot); if (e.key === "Escape") setEditingSlot(null); }}
                              style={{ ...inputBase, width: 62 }} />
                          : <span onClick={() => startEdit(slot)} style={{ fontSize: 12, color: COLORS.brownMid, cursor: "text", borderBottom: `1px dashed ${COLORS.sandDark}`, paddingBottom: 1 }}>{slot}</span>
                        }
                        <button onClick={() => removeSlotTime(slot)} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.sandDark, fontSize: 14, padding: "0 1px", opacity: 0.6 }}>×</button>
                      </div>
                    </td>
                    {/* Day cells */}
                    {week.dayLabels.map((day) => {
                      const cell = week.slots[day]?.[slot] || { available: false, client: "" };
                      return (
                        <td key={day} style={{ width: COL_W, padding: "5px 4px", textAlign: "center", verticalAlign: "top" }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                            <button onClick={() => toggleCell(day, slot)} style={{ width: 30, height: 30, borderRadius: 8, border: `2px solid ${cell.available ? COLORS.accent : COLORS.sandDark}`, background: cell.available ? COLORS.accent : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", flexShrink: 0 }}>
                              {cell.available && <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 7 L5.5 10.5 L12 3" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" /></svg>}
                            </button>
                            {!cell.available && (
                              <input placeholder="Client" value={cell.client} onChange={(e) => setClient(day, slot, e.target.value)}
                                style={{ ...inputBase, width: COL_W - 12, fontSize: 10, background: "#f0ebe4", textAlign: "center", padding: "3px 4px" }} />
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button onClick={addSlotTime} style={{ marginTop: 10, background: "none", border: `1px dashed ${COLORS.sandDark}`, borderRadius: 8, padding: "7px 16px", fontSize: 11, color: COLORS.brownMid, cursor: "pointer", fontFamily: "Georgia, serif", letterSpacing: 1 }}>
            + Ajouter un horaire
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Provider View ────────────────────────────────────────────────────────────

function ProviderView({ weeks, setWeeks }) {
  const [openWeek, setOpenWeek] = useState(1);
  const updateWeek = (id, newWeek) => setWeeks((p) => p.map((w) => w.id === id ? newWeek : w));
  const totalActive = weeks.filter((w) => w.active).length;
  const totalDispo = weeks.reduce((a, w) => w.active ? a + w.dayLabels.reduce((b, d) => b + w.slotTimes.filter((s) => w.slots[d]?.[s]?.available).length, 0) : a, 0);

  return (
    <div style={{ padding: "24px 16px", maxWidth: 980, margin: "0 auto" }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontFamily: "Georgia, serif", fontSize: 20, color: COLORS.brown, letterSpacing: 1 }}>Gestion des créneaux</h2>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: COLORS.brownMid }}>
          {totalActive} semaine{totalActive !== 1 ? "s" : ""} publiée{totalActive !== 1 ? "s" : ""} · {totalDispo} créneau{totalDispo !== 1 ? "x" : ""} disponible{totalDispo !== 1 ? "s" : ""}
        </p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {weeks.map((week) => (
          <WeekPanel key={week.id} week={week} onChange={(nw) => updateWeek(week.id, nw)}
            isOpen={openWeek === week.id} onToggleOpen={() => setOpenWeek(openWeek === week.id ? null : week.id)} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 20, marginTop: 18, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 16, height: 16, borderRadius: 4, background: COLORS.accent }} /><span style={{ fontSize: 12, color: COLORS.brownMid }}>Disponible</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 16, height: 16, borderRadius: 4, border: `2px solid ${COLORS.sandDark}` }} /><span style={{ fontSize: 12, color: COLORS.brownMid }}>Indisponible · champ nom client</span></div>
      </div>
    </div>
  );
}

// ─── Customization View ───────────────────────────────────────────────────────

function CustomizeView({ design, setDesign }) {
  const fileRef = useRef(null);
  const font = FONT_PAIRS[design.fontIdx];
  useFontLoader(font.google);
  const set = (key, val) => setDesign((p) => ({ ...p, [key]: val }));
  const handleBanner = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader(); reader.onload = (ev) => set("bannerUrl", ev.target.result); reader.readAsDataURL(file);
  };
  const inp = { ...inputBase, width: "100%", fontSize: 13, padding: "8px 12px" };
  const slider = { width: "100%", accentColor: COLORS.accent, cursor: "pointer" };
  const card = { background: COLORS.white, borderRadius: 12, padding: "14px 16px", border: `1px solid ${COLORS.sandDark}`, display: "flex", flexDirection: "column", gap: 12 };

  return (
    <div style={{ padding: "24px 20px", maxWidth: 620, margin: "0 auto" }}>
      <h2 style={{ margin: "0 0 4px", fontFamily: "Georgia, serif", fontSize: 20, color: COLORS.brown, letterSpacing: 1 }}>Personnalisation</h2>
      <p style={{ margin: "0 0 4px", fontSize: 13, color: COLORS.brownMid }}>Modifications visibles en temps réel dans l'aperçu client.</p>

      <SectionLabel>Palette de couleurs</SectionLabel>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {PALETTES.map((p, i) => (
          <button key={p.name} onClick={() => set("paletteIdx", i)} style={{ border: `2px solid ${design.paletteIdx === i ? COLORS.brown : "transparent"}`, borderRadius: 12, padding: "6px 10px", cursor: "pointer", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <div style={{ display: "flex", gap: 3 }}>{[p.bg1, p.bg2, p.accent, p.text].map((c, ci) => <div key={ci} style={{ width: 16, height: 16, borderRadius: "50%", background: c, border: "1px solid rgba(0,0,0,0.1)" }} />)}</div>
            <span style={{ fontSize: 10, color: COLORS.brownMid, letterSpacing: 1 }}>{p.name}</span>
          </button>
        ))}
      </div>

      <SectionLabel>Typographie</SectionLabel>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {FONT_PAIRS.map((f, i) => {
          if (f.google) useFontLoader(f.google);
          return (
            <button key={f.name} onClick={() => set("fontIdx", i)} style={{ border: `2px solid ${design.fontIdx === i ? COLORS.brown : COLORS.sandDark}`, borderRadius: 10, padding: "10px 16px", cursor: "pointer", background: design.fontIdx === i ? COLORS.sand : COLORS.white }}>
              <div style={{ fontFamily: f.display, fontSize: 18, color: COLORS.brown }}>Aa 12</div>
              <div style={{ fontSize: 10, color: COLORS.brownMid, marginTop: 3, letterSpacing: 1 }}>{f.name}</div>
            </button>
          );
        })}
      </div>

      <SectionLabel>Logo / Illustration</SectionLabel>
      <div style={card}>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => fileRef.current.click()} style={{ background: COLORS.brown, color: COLORS.cream, border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12, cursor: "pointer", fontFamily: "Georgia, serif" }}>
            {design.bannerUrl ? "Changer" : "Importer un logo"}
          </button>
          {design.bannerUrl && <button onClick={() => set("bannerUrl", null)} style={{ background: "none", border: `1px solid ${COLORS.sandDark}`, borderRadius: 8, padding: "9px 14px", fontSize: 12, color: COLORS.brownMid, cursor: "pointer" }}>Supprimer</button>}
          <input ref={fileRef} type="file" accept="image/*" onChange={handleBanner} style={{ display: "none" }} />
        </div>
        {design.bannerUrl ? (
          <>
            <div style={{ display: "flex", justifyContent: "center", background: COLORS.cream, borderRadius: 8, padding: 12 }}>
              <img src={design.bannerUrl} alt="logo" style={{ width: `${design.bannerSize}%`, objectFit: "contain" }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 11, color: COLORS.softGray, whiteSpace: "nowrap" }}>Taille : {design.bannerSize}%</span>
              <input type="range" min={10} max={100} value={design.bannerSize} onChange={(e) => set("bannerSize", Number(e.target.value))} style={slider} />
            </div>
          </>
        ) : (
          <p style={{ fontSize: 12, color: COLORS.softGray, margin: 0, fontStyle: "italic" }}>Importez votre logo pour qu'il remplace le nom de la marque.</p>
        )}
      </div>

      <SectionLabel>Nom de la marque</SectionLabel>
      <div style={card}>
        <Toggle value={design.showBrandName} onChange={(v) => set("showBrandName", v)} label="Afficher le nom de la marque" />
        {design.showBrandName && (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={{ fontSize: 11, color: COLORS.brownMid }}>Ligne principale</span><input value={design.brandName} onChange={(e) => set("brandName", e.target.value)} style={inp} /></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={{ fontSize: 11, color: COLORS.brownMid }}>Sous-ligne</span><input value={design.brandSub} onChange={(e) => set("brandSub", e.target.value)} style={inp} /></div>
          </>
        )}
      </div>

      <SectionLabel>Titre du planning</SectionLabel>
      <div style={card}>
        <input value={design.title} onChange={(e) => set("title", e.target.value)} style={inp} />
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 11, color: COLORS.softGray, whiteSpace: "nowrap" }}>Taille : {design.titleSize}px</span>
          <input type="range" min={14} max={36} value={design.titleSize} onChange={(e) => set("titleSize", Number(e.target.value))} style={slider} />
        </div>
      </div>

      <SectionLabel>Bloc contact</SectionLabel>
      <div style={card}>
        {/* Sous-titre toggle */}
        <Toggle value={design.showSubtitle} onChange={(v) => set("showSubtitle", v)} label="Afficher le sous-titre" />
        {design.showSubtitle && (
          <div style={{ paddingLeft: 56, display: "flex", flexDirection: "column", gap: 8 }}>
            <input value={design.subtitle} onChange={(e) => set("subtitle", e.target.value)} style={inp} />
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 11, color: COLORS.softGray, whiteSpace: "nowrap" }}>Taille : {design.subtitleSize}px</span>
              <input type="range" min={7} max={18} value={design.subtitleSize} onChange={(e) => set("subtitleSize", Number(e.target.value))} style={slider} />
            </div>
          </div>
        )}
        {/* Séparateur */}
        <div style={{ height: 1, background: COLORS.sandDark, opacity: 0.5 }} />
        {/* Contact toggle */}
        <Toggle value={design.showContact} onChange={(v) => set("showContact", v)} label="Afficher le contact" />
        {design.showContact && (
          <div style={{ paddingLeft: 56, display: "flex", flexDirection: "column", gap: 8 }}>
            <input value={design.contact} onChange={(e) => set("contact", e.target.value)} style={inp} />
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 11, color: COLORS.softGray, whiteSpace: "nowrap" }}>Taille : {design.contactSize}px</span>
              <input type="range" min={8} max={20} value={design.contactSize} onChange={(e) => set("contactSize", Number(e.target.value))} style={slider} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Planning Card (shared between ClientView and export) ─────────────────────

function PlanningCard({ week, design, palette, font, showWeekLabel }) {
  const availableByDay = week.dayLabels.map((day) => ({
    day,
    slots: week.slotTimes.filter((s) => week.slots[day]?.[s]?.available),
  })).filter((d) => d.slots.length > 0);

  const showFooter = design.showSubtitle || design.showContact;

  return (
    <div style={{ background: `linear-gradient(175deg, ${palette.bg1} 0%, ${palette.bg2} 100%)`, borderRadius: 20, padding: "36px 28px", fontFamily: font.body }}>
      {/* Logo + brand name */}
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        {design.bannerUrl && (
          <img src={design.bannerUrl} alt="logo" crossOrigin="anonymous" style={{ width: `${design.bannerSize}%`, maxWidth: "100%", objectFit: "contain", display: "inline-block", marginBottom: design.showBrandName ? 8 : 0 }} />
        )}
        {design.showBrandName && (
          <div>
            <div style={{ fontFamily: font.display, fontSize: 18, fontWeight: 700, letterSpacing: 5, color: palette.text }}>{design.brandName.toUpperCase()}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 4 }}>
              <div style={{ height: 1, width: 24, background: palette.accent }} />
              <span style={{ fontFamily: font.display, fontSize: 8, letterSpacing: 4, color: palette.accent }}>{design.brandSub.toUpperCase()}</span>
              <div style={{ height: 1, width: 24, background: palette.accent }} />
            </div>
          </div>
        )}
      </div>

      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: design.titleSize, letterSpacing: 3, color: palette.text, fontWeight: 400, textTransform: "uppercase", fontFamily: font.display }}>{design.title}</h1>
        {showWeekLabel && <div style={{ fontSize: 11, color: palette.accent, letterSpacing: 2, marginTop: 4, fontFamily: font.body }}>{week.label.toUpperCase()}</div>}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 8 }}>
          <div style={{ height: 1, width: 40, background: palette.accent, opacity: 0.6 }} />
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: palette.accent }} />
          <div style={{ height: 1, width: 40, background: palette.accent, opacity: 0.6 }} />
        </div>
      </div>

      {/* Days & slots */}
      {availableByDay.length === 0 ? (
        <p style={{ textAlign: "center", color: palette.accent, fontStyle: "italic", fontSize: 13, fontFamily: font.body }}>Aucun créneau disponible cette semaine.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {availableByDay.map(({ day, slots }) => (
            <div key={day}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 13, letterSpacing: 3, color: palette.text, textTransform: "uppercase", fontWeight: 600, fontFamily: font.display }}>{day}</span>
                <div style={{ flex: 1, height: 1, background: palette.accent, opacity: 0.3 }} />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingLeft: 4 }}>
                {slots.map((time) => (
                  <div key={time} style={{ background: palette.card, border: `1px solid ${palette.accent}`, borderRadius: 12, padding: "10px 18px", display: "flex", alignItems: "center", justifyContent: "center", minWidth: 70 }}>
                    <span style={{ fontSize: 15, color: palette.text, letterSpacing: 1, fontWeight: 600, fontFamily: font.display }}>{time}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      {showFooter && (
        <div style={{ marginTop: 24, textAlign: "center", borderTop: `1px solid ${palette.accent}`, paddingTop: 16 }}>
          {design.showSubtitle && <div style={{ fontSize: design.subtitleSize, color: palette.text, letterSpacing: 3, textTransform: "uppercase", marginBottom: 6, fontFamily: font.body, opacity: 0.8 }}>{design.subtitle}</div>}
          {design.showContact && <div style={{ fontSize: design.contactSize, color: palette.text, letterSpacing: 1, fontFamily: font.body }}>✉ {design.contact}</div>}
          <div style={{ marginTop: 8, color: palette.accent, fontSize: 14 }}>♥</div>
        </div>
      )}
    </div>
  );
}

// ─── Client View ──────────────────────────────────────────────────────────────

function ClientView({ weeks, design }) {
  const palette = PALETTES[design.paletteIdx];
  const font = FONT_PAIRS[design.fontIdx];
  useFontLoader(font.google);
  const cardRefs = useRef({});
  const [exporting, setExporting] = useState(null);

  const activeWeeks = weeks.filter((w) => w.active);

  const handleExport = async (week) => {
    setExporting(week.id);
    try {
      // Dynamically load html2canvas from CDN
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
          s.onload = resolve; s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      const el = cardRefs.current[week.id];
      const canvas = await window.html2canvas(el, { scale: 3, useCORS: true, backgroundColor: null, logging: false });
      const link = document.createElement("a");
      link.download = `planning-${week.label.toLowerCase().replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      alert("Export impossible. Essayez une capture d'écran.");
    }
    setExporting(null);
  };

  if (activeWeeks.length === 0) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <p style={{ fontFamily: font.body, color: COLORS.brownMid, fontSize: 15 }}>
          Aucune semaine activée.<br /><span style={{ fontSize: 13 }}>Activez au moins une semaine dans l'onglet Prestataire.</span>
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: "24px 16px", display: "flex", flexDirection: "column", gap: 28, alignItems: "center" }}>
      {activeWeeks.map((week) => (
        <div key={week.id} style={{ width: "100%", maxWidth: 520 }}>
          {activeWeeks.length > 1 && (
            <div style={{ textAlign: "center", marginBottom: 10 }}>
              <span style={{ fontFamily: font.body, fontSize: 11, letterSpacing: 3, color: COLORS.brownMid, textTransform: "uppercase", background: COLORS.sand, borderRadius: 20, padding: "4px 14px" }}>{week.label}</span>
            </div>
          )}

          {/* Card wrapper for export */}
          <div ref={(el) => { cardRefs.current[week.id] = el; }} style={{ boxShadow: "0 8px 40px rgba(61,43,31,0.13)", borderRadius: 20, overflow: "hidden" }}>
            <PlanningCard week={week} design={design} palette={palette} font={font} showWeekLabel={activeWeeks.length > 1} />
          </div>

          {/* Export button below each card */}
          <div style={{ textAlign: "center", marginTop: 14 }}>
            <button
              onClick={() => handleExport(week)}
              disabled={exporting === week.id}
              style={{ background: exporting === week.id ? COLORS.sandDark : COLORS.brown, color: COLORS.cream, border: "none", borderRadius: 10, padding: "11px 28px", fontSize: 13, cursor: exporting === week.id ? "wait" : "pointer", fontFamily: "Georgia, serif", letterSpacing: 1, transition: "background 0.2s" }}
            >
              {exporting === week.id ? "Génération en cours…" : "⬇ Exporter en PNG"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = "ln-planning-v1";

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

export default function App() {
  const saved = loadSaved();
  const [view, setView] = useState("provider");
  const [weeks, setWeeks] = useState(saved?.weeks ?? buildDefaultWeeks);
  const [design, setDesign] = useState(saved?.design ?? DEFAULT_DESIGN);
  const [savedAt, setSavedAt] = useState(null);

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ weeks, design }));
      setSavedAt(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
    } catch { alert("Impossible de sauvegarder (stockage plein ?)."); }
  };

  const TABS = [
    { id: "provider",  label: "Prestataire" },
    { id: "customize", label: "Personnalisation" },
    { id: "client",    label: "Aperçu client" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: COLORS.cream, fontFamily: "Georgia, serif" }}>
      <div style={{ background: COLORS.brown, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, boxShadow: "0 2px 12px rgba(61,43,31,0.18)" }}>
        {/* Left: logo + save */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0" }}>
          <span style={{ color: COLORS.cream, fontSize: 15, letterSpacing: 3 }}>LN</span>
          <div style={{ width: 1, height: 18, background: COLORS.accent, opacity: 0.5 }} />
          <span style={{ color: COLORS.sandDark, fontSize: 11, letterSpacing: 2 }}>Planning Studio</span>
          <button onClick={handleSave} style={{ marginLeft: 8, background: "none", border: `1px solid ${COLORS.accent}`, borderRadius: 8, padding: "5px 14px", fontSize: 11, color: COLORS.accent, cursor: "pointer", fontFamily: "Georgia, serif", letterSpacing: 1, transition: "all 0.2s" }}>
            💾 Sauvegarder
          </button>
          {savedAt && <span style={{ fontSize: 10, color: COLORS.softGray, letterSpacing: 1 }}>Sauvegardé à {savedAt}</span>}
        </div>
        {/* Right: tabs */}
        <div style={{ display: "flex", background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: 4, gap: 4 }}>
          {TABS.map(({ id, label }) => (
            <button key={id} onClick={() => setView(id)} style={{ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, letterSpacing: 1, background: view === id ? COLORS.accent : "transparent", color: view === id ? COLORS.brown : COLORS.sandDark, fontFamily: "Georgia, serif", transition: "all 0.2s" }}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {view === "provider"  && <ProviderView weeks={weeks} setWeeks={setWeeks} />}
      {view === "customize" && <CustomizeView design={design} setDesign={setDesign} />}
      {view === "client"    && <ClientView weeks={weeks} design={design} />}
    </div>
  );
}
