import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════
   REGIONS — 24 hotspots
   ═══════════════════════════════════════════ */
const REGION_GROUPS = [
  { area: "Middle East & North Africa", regions: [
    { id: "gaza-israel", label: "Gaza / Israel", emoji: "🇮🇱", coords: "31°N 34°E" },
    { id: "iran-gulf", label: "Iran & Persian Gulf", emoji: "🇮🇷", coords: "32°N 53°E" },
    { id: "syria", label: "Syria", emoji: "🇸🇾", coords: "35°N 38°E" },
    { id: "yemen", label: "Yemen & Red Sea", emoji: "🇾🇪", coords: "15°N 44°E" },
    { id: "libya-sahel", label: "Libya & Sahel", emoji: "🇱🇾", coords: "27°N 17°E" },
  ]},
  { area: "Europe & Eurasia", regions: [
    { id: "ukraine-russia", label: "Ukraine / Russia", emoji: "🇺🇦", coords: "49°N 32°E" },
    { id: "baltics-nato", label: "Baltic States & NATO", emoji: "🛡️", coords: "57°N 24°E" },
    { id: "balkans", label: "Western Balkans", emoji: "🇷🇸", coords: "44°N 20°E" },
    { id: "south-caucasus", label: "South Caucasus", emoji: "🇬🇪", coords: "42°N 44°E" },
  ]},
  { area: "Asia-Pacific", regions: [
    { id: "taiwan-strait", label: "Taiwan Strait", emoji: "🇹🇼", coords: "24°N 120°E" },
    { id: "south-china-sea", label: "South China Sea", emoji: "🌊", coords: "12°N 114°E" },
    { id: "korean-peninsula", label: "Korean Peninsula", emoji: "🇰🇷", coords: "37°N 127°E" },
    { id: "myanmar", label: "Myanmar", emoji: "🇲🇲", coords: "20°N 96°E" },
    { id: "india-pakistan", label: "India / Pakistan", emoji: "🇮🇳", coords: "30°N 70°E" },
    { id: "afghanistan", label: "Afghanistan", emoji: "🇦🇫", coords: "34°N 66°E" },
  ]},
  { area: "Africa", regions: [
    { id: "horn-africa", label: "Horn of Africa", emoji: "🇪🇹", coords: "8°N 38°E" },
    { id: "great-lakes", label: "Great Lakes / DRC", emoji: "🇨🇩", coords: "2°S 28°E" },
    { id: "west-africa", label: "West Africa / Sahel", emoji: "🇳🇬", coords: "10°N 2°E" },
    { id: "sudan", label: "Sudan", emoji: "🇸🇩", coords: "15°N 33°E" },
  ]},
  { area: "Americas", regions: [
    { id: "us-china", label: "US-China Relations", emoji: "🇺🇸", coords: "39°N 77°W" },
    { id: "venezuela", label: "Venezuela", emoji: "🇻🇪", coords: "8°N 66°W" },
    { id: "haiti", label: "Haiti", emoji: "🇭🇹", coords: "19°N 72°W" },
    { id: "arctic", label: "Arctic Competition", emoji: "🧊", coords: "75°N 0°" },
  ]},
];
const ALL_REGIONS = REGION_GROUPS.flatMap(g => g.regions);

const USE_CASES = [
  { id: "conflict-risk", label: "Conflict Risk", icon: "⚔️",
    prompt: `Analyze the latest geopolitical conflicts, military tensions, and security threats in {region}. Provide a risk score from 0-100, top 3 active conflicts with severity (low/medium/high/critical), key actors, trend direction, 2-3 key stats, and an overall assessment. Return ONLY valid JSON: {"risk_score": number, "trend": "escalating"|"stable"|"de-escalating", "conflicts": [{"name": string, "severity": string, "actors": [string], "summary": string}], "key_stats": [string], "overall_assessment": string}` },
  { id: "alliance-shifts", label: "Diplomacy Shifts", icon: "🤝",
    prompt: `Analyze recent diplomatic developments, alliance shifts, and international relations changes in {region}. Provide a stability score 0-100, top 3 developments with impact ratings (low/medium/high/critical), key parties, trend direction, key stats, and assessment. Return ONLY valid JSON: {"stability_score": number, "trend": "strengthening"|"stable"|"weakening", "developments": [{"name": string, "impact": string, "parties": [string], "summary": string}], "key_stats": [string], "overall_assessment": string}` },
  { id: "economic-warfare", label: "Economic Warfare", icon: "💰",
    prompt: `Analyze recent sanctions, trade wars, and economic coercion in {region}. Provide a pressure score 0-100, top 3 developments with severity (low/medium/high/critical), key actors, trend direction, key stats, and assessment. Return ONLY valid JSON: {"pressure_score": number, "trend": "intensifying"|"stable"|"easing", "developments": [{"name": string, "severity": string, "actors": [string], "summary": string}], "key_stats": [string], "overall_assessment": string}` },
  { id: "military-moves", label: "Military Activity", icon: "🎖️",
    prompt: `Analyze recent military deployments, exercises, and defense changes in {region}. Provide an activity score 0-100, top 3 developments with severity (low/medium/high/critical), key forces, trend direction, key stats, and assessment. Return ONLY valid JSON: {"activity_score": number, "trend": "escalating"|"stable"|"de-escalating", "developments": [{"name": string, "severity": string, "actors": [string], "summary": string}], "key_stats": [string], "overall_assessment": string}` },
];

/* ═══════════════════════════════════════════
   DEMO DATA
   ═══════════════════════════════════════════ */
const DEMO_DATA = {
  "gaza-israel": {
    "conflict-risk": { risk_score: 92, trend: "escalating", conflicts: [
      { name: "Gaza Ceasefire Breakdown", severity: "critical", actors: ["Israel","Hamas","Hezbollah"], summary: "Ceasefire negotiations have stalled as military operations intensify in northern Gaza. Civilian casualties continue to mount with over 300 reported in the past week alone." },
      { name: "West Bank Escalation", severity: "high", actors: ["IDF","Palestinian Authority","Settler Groups"], summary: "IDF raids in Jenin and Nablus have intensified. Settler violence incidents up 40% compared to the previous quarter." },
      { name: "Regional Spillover Risk", severity: "high", actors: ["Iran","Hezbollah","Houthis","US CENTCOM"], summary: "Cross-border exchanges between Hezbollah and IDF along the Blue Line continue. US carrier group remains deployed in the Eastern Mediterranean." },
    ], key_stats: ["Over 42,000 casualties reported since October 2023","3.1 million displaced within Gaza","UN aid deliveries down 60% from pre-conflict levels"], overall_assessment: "The Gaza conflict remains the most acute crisis in the region with no viable diplomatic offramp in sight. The risk of broader regional escalation remains elevated given Iranian proxy network involvement." },
    "alliance-shifts": { stability_score: 28, trend: "weakening", developments: [
      { name: "Abraham Accords Under Strain", impact: "critical", parties: ["Saudi Arabia","Israel","UAE","US"], summary: "Saudi-Israeli normalization talks are effectively frozen. Riyadh has publicly conditioned any agreement on Palestinian statehood progress." },
      { name: "Turkey-Israel Diplomatic Freeze", impact: "high", parties: ["Turkey","Israel"], summary: "Ankara has recalled its ambassador and suspended bilateral trade agreements worth $7B annually." },
      { name: "EU Divided Response", impact: "medium", parties: ["EU","France","Germany","Spain"], summary: "European capitals remain split between calls for ceasefire and continued support for Israel's security operations." },
    ], key_stats: ["Saudi normalization probability dropped from 65% to under 15%","Trade between Turkey-Israel down 80%","ICJ advisory proceedings ongoing"], overall_assessment: "The conflict has fundamentally reshuffled regional diplomatic alignments. The Abraham Accords framework faces existential strain." },
    "economic-warfare": { pressure_score: 68, trend: "intensifying", developments: [
      { name: "Red Sea Shipping Disruptions", severity: "high", actors: ["Houthis","International Shipping","US Navy"], summary: "Houthi attacks have increased insurance premiums by 300% for Red Sea transit. Major carriers reroute via the Cape of Good Hope." },
      { name: "Gaza Reconstruction Funding Gap", severity: "high", actors: ["World Bank","UNRWA","Donor Nations"], summary: "Estimated $50B+ in reconstruction costs with minimal pledged funding. UNRWA faces existential funding crisis." },
      { name: "Sanctions on Settler Finance", severity: "medium", actors: ["US Treasury","EU"], summary: "US and EU have sanctioned entities linked to extremist settler groups, freezing assets and restricting financial access." },
    ], key_stats: ["Red Sea trade volume down 45% year-over-year","Gaza GDP collapsed by an estimated 80%","Insurance costs for Suez transit up 300%"], overall_assessment: "Economic ripple effects extend far beyond the conflict zone. Red Sea disruptions alone add an estimated $10B annually to global shipping costs." },
    "military-moves": { activity_score: 95, trend: "escalating", developments: [
      { name: "IDF Northern Command Buildup", severity: "critical", actors: ["IDF","Hezbollah","UNIFIL"], summary: "Israel has repositioned two additional armored brigades along the Lebanese border. UNIFIL reports the highest tension levels since 2006." },
      { name: "US Carrier Strike Group Deployment", severity: "high", actors: ["US Navy","CENTCOM"], summary: "Dual-carrier posture in the Eastern Mediterranean — the first since 2023." },
      { name: "Iranian Proxy Coordination", severity: "high", actors: ["IRGC","Hezbollah","Houthis","PMF"], summary: "Intelligence indicates increased coordination among Iran's proxy network with shared targeting data." },
    ], key_stats: ["Over 150,000 IDF troops actively deployed","US has 40,000+ military personnel in the region","Hezbollah retains ~80% of pre-conflict missile arsenal"], overall_assessment: "Military posture across all actors suggests preparation for potential escalation. The concentration of forces on multiple fronts creates significant risks of miscalculation." },
  },
  "ukraine-russia": {
    "conflict-risk": { risk_score: 88, trend: "stable", conflicts: [
      { name: "Eastern Front Stalemate", severity: "critical", actors: ["Ukraine Armed Forces","Russian Military"], summary: "The front line remains largely static with intense attritional warfare. Neither side has achieved significant territorial gains in months." },
      { name: "Black Sea Naval Confrontation", severity: "high", actors: ["Ukrainian Navy","Russian Black Sea Fleet"], summary: "Ukraine's asymmetric naval campaign has pushed Russia's fleet to operate primarily from Novorossiysk." },
      { name: "Nuclear Rhetoric Cycles", severity: "high", actors: ["Russia","NATO","IAEA"], summary: "Periodic nuclear rhetoric escalation, though Western assessments suggest actual use risk remains low but non-trivial." },
    ], key_stats: ["Over 1,200 days of active conflict","Estimated 500,000+ total casualties","Russia spending ~6% of GDP on defense"], overall_assessment: "The conflict has settled into a war of attrition with neither side possessing decisive advantage. Western military aid remains critical to Ukraine's defensive posture." },
    "alliance-shifts": { stability_score: 45, trend: "weakening", developments: [
      { name: "Western Aid Fatigue", impact: "high", parties: ["US","EU","Ukraine"], summary: "Congressional debates over continued Ukraine funding have intensified. EU aid packages face growing opposition from Hungary and Slovakia." },
      { name: "Russia-North Korea Military Axis", impact: "critical", parties: ["Russia","North Korea","China"], summary: "North Korean troops confirmed deployed in Kursk region. Pyongyang receiving advanced satellite technology in exchange." },
      { name: "Global South Neutrality", impact: "medium", parties: ["India","Brazil","South Africa"], summary: "Key nations continue to resist alignment, maintaining trade with Russia while engaging Western channels." },
    ], key_stats: ["US aid exceeds $120B since Feb 2022","EU defense spending up 15% collectively","Russia-China bilateral trade hit $240B in 2025"], overall_assessment: "The conflict is increasingly a proxy contest between competing alliance systems. Western cohesion faces growing internal pressures." },
    "economic-warfare": { pressure_score: 72, trend: "stable", developments: [
      { name: "Sanctions Evasion Networks", severity: "high", actors: ["Russia","UAE","Turkey","Central Asia"], summary: "Russian sanctions circumvention through third countries stabilized at $15-20B annually." },
      { name: "Energy Market Restructuring", severity: "high", actors: ["Russia","India","China","EU"], summary: "Russian crude continues flowing to India and China at discounted rates. EU largely completed its transition away from Russian gas." },
      { name: "SWIFT Alternatives", severity: "medium", actors: ["Russia","China","BRICS"], summary: "SPFS and CIPS handle increasing bilateral trade, reducing SWIFT restriction impact." },
    ], key_stats: ["Russian GDP contracted only 1.5% despite sanctions","EU energy costs remain 40% above pre-conflict levels","Oil price cap compliance at 50-60%"], overall_assessment: "Sanctions have imposed real costs but haven't degraded Russia's war-fighting capacity as hoped. Evasion networks have proven resilient." },
    "military-moves": { activity_score: 82, trend: "stable", developments: [
      { name: "Russian Force Reconstitution", severity: "high", actors: ["Russian Military","North Korean Forces"], summary: "Russia has reconstituted losses and expanded deployed strength to ~700,000 in Ukraine." },
      { name: "F-16 Integration", severity: "high", actors: ["Ukraine Air Force","NATO"], summary: "Ukraine has received 30+ F-16s and achieved initial operational capability." },
      { name: "NATO Eastern Flank Reinforcement", severity: "medium", actors: ["NATO","Poland","Baltic States"], summary: "Forward-deployed battle groups upgraded to brigade strength. Poland's defense spending exceeds 4% of GDP." },
    ], key_stats: ["Russia producing ~1,500 armored vehicles/year","Ukraine drone production exceeds 200,000 units/month","NATO has 300,000 troops on high readiness"], overall_assessment: "Both sides are in industrial-scale warfare with production capacity as important as tactical skill. The military balance remains a grinding stalemate." },
  },
  "taiwan-strait": {
    "conflict-risk": { risk_score: 65, trend: "escalating", conflicts: [
      { name: "PLA Gray Zone Operations", severity: "high", actors: ["PLA","ROCAF","US Indo-Pacific Command"], summary: "Chinese military aircraft crossing the median line 15+ times per week in 2026, up 40% from 2025." },
      { name: "Economic Coercion Campaign", severity: "medium", actors: ["China","Taiwan","TSMC"], summary: "Beijing escalating trade restrictions on Taiwanese exports and pressuring nations with unofficial diplomatic ties." },
      { name: "US-China Military Incidents", severity: "medium", actors: ["US Navy","PLA Navy"], summary: "Close encounters between US and Chinese military vessels increasing, with several classified as unsafe." },
    ], key_stats: ["PLA Navy operates 370+ combat vessels vs US Pacific Fleet 200","Taiwan defense spending at 3% of GDP","Semiconductor exports = 35% of Taiwan's GDP"], overall_assessment: "Full-scale invasion remains unlikely near-term due to enormous costs, but steady pressure escalation suggests a coercion strategy below armed conflict threshold." },
    "alliance-shifts": { stability_score: 52, trend: "weakening", developments: [
      { name: "US Strategic Ambiguity Under Pressure", impact: "high", parties: ["US","Taiwan","China"], summary: "Congressional pressure to clarify defense commitments creates tensions with Beijing and uncertainty in Taipei." },
      { name: "Japan Defense Posture Shift", impact: "high", parties: ["Japan","US","Taiwan"], summary: "Japan's defense strategy explicitly identifies Taiwan contingencies for the first time." },
      { name: "ASEAN Hedging", impact: "medium", parties: ["Philippines","Vietnam","Indonesia"], summary: "Southeast Asian nations balancing economic dependence on China with security concerns." },
    ], key_stats: ["Japan defense budget exceeds $75B annually","AUKUS submarine deal: first delivery expected 2028","Philippines-US military bases expanded to 9 sites"], overall_assessment: "Indo-Pacific alliance architecture is strengthening but key ambiguities remain around US intervention tripwires." },
    "economic-warfare": { pressure_score: 55, trend: "intensifying", developments: [
      { name: "Semiconductor Export Controls", severity: "high", actors: ["US","Netherlands","Japan","China"], summary: "Expanded chip controls cut China's access to advanced manufacturing equipment. Beijing accelerating alternatives with mixed results." },
      { name: "TSMC Diversification", severity: "medium", actors: ["TSMC","US","Japan","EU"], summary: "TSMC building fabs in Arizona, Japan, and Germany — hedging against cross-strait instability." },
      { name: "Yuan Internationalization", severity: "medium", actors: ["China","PBOC","BRICS"], summary: "Accelerated yuan internationalization with increasing local currency trade settlement." },
    ], key_stats: ["China's chip imports fell 22% under new controls","TSMC Arizona investment: $65B","Chinese tech sector received $50B in state subsidies in 2025"], overall_assessment: "The economic dimension centers on semiconductor supremacy. Both sides racing to reduce vulnerability." },
    "military-moves": { activity_score: 70, trend: "escalating", developments: [
      { name: "PLA Amphibious Buildup", severity: "high", actors: ["PLA Navy","PLA Marine Corps"], summary: "Three new Type 075 ships commissioned, marine corps expanded to 40,000+, amphibious lift up 60% since 2022." },
      { name: "US Force Posture Adjustments", severity: "high", actors: ["US Marines","US Navy"], summary: "Marine Littoral Regiments deployed to Okinawa and Philippines. Rotational bomber deployments to Guam and Australia." },
      { name: "Taiwan Asymmetric Defense", severity: "medium", actors: ["Taiwan Military","US Defense Industry"], summary: "Accelerating procurement of anti-ship missiles, sea mines, and coastal defense as part of 'porcupine strategy'." },
    ], key_stats: ["PLA conducted 2 major Taiwan-encirclement exercises recently","Taiwan reserve mobilization expanding to 2.6 million","US arms sales to Taiwan: $20B+ pending"], overall_assessment: "Military preparations on all sides suggest increasing seriousness about a Taiwan contingency." },
  },
  "sudan": {
    "conflict-risk": { risk_score: 90, trend: "escalating", conflicts: [
      { name: "RSF-SAF Civil War", severity: "critical", actors: ["SAF","RSF","UAE","Egypt"], summary: "Full-scale civil war has devastated Khartoum and spread to Darfur, Kordofan, and Gezira. Both sides accused of atrocities." },
      { name: "Darfur Ethnic Cleansing", severity: "critical", actors: ["RSF","Arab Militias","Masalit Community"], summary: "The UN describes systematic attacks on non-Arab communities in West Darfur as ethnic cleansing." },
      { name: "Humanitarian Catastrophe", severity: "critical", actors: ["UN OCHA","WFP","MSF"], summary: "Over 25 million face acute food insecurity. Aid access severely restricted by both sides." },
    ], key_stats: ["12+ million internally displaced — world's largest displacement crisis","Estimated 15,000+ killed since April 2023","Less than 5% of $2.7B humanitarian appeal funded"], overall_assessment: "Sudan represents the world's most severe humanitarian crisis with the least international attention. No diplomatic framework for resolution exists." },
    "alliance-shifts": { stability_score: 18, trend: "weakening", developments: [
      { name: "UAE-Egypt Proxy Split", impact: "critical", parties: ["UAE","Egypt","SAF","RSF"], summary: "UAE supports RSF while Egypt backs SAF, turning Sudan into a proxy battlefield between nominal Gulf allies." },
      { name: "AU Paralysis", impact: "high", parties: ["AU","IGAD","Kenya","Ethiopia"], summary: "Regional mediation has produced no ceasefire. Competing peace processes undermine diplomacy." },
      { name: "International Neglect", impact: "high", parties: ["UNSC","US","EU"], summary: "Minimal high-level attention compared to Ukraine or Gaza despite greater humanitarian toll." },
    ], key_stats: ["UAE reportedly spent $1B+ supporting RSF","Egypt hosting 500,000+ Sudanese refugees","Only 2 UNSC resolutions since war began"], overall_assessment: "Sudan illustrates the failure of international conflict management. Competing interests and diplomatic fatigue have left the population without advocacy." },
    "economic-warfare": { pressure_score: 45, trend: "intensifying", developments: [
      { name: "Gold Smuggling Economy", severity: "high", actors: ["RSF","UAE Gold Traders"], summary: "RSF finances operations through Darfur gold mines, with revenues of $1-3B annually funneled through Dubai." },
      { name: "Currency Collapse", severity: "high", actors: ["Central Bank of Sudan"], summary: "The Sudanese pound has lost 90%+ of pre-war value. Competing monetary authorities fragment the economy." },
      { name: "Agricultural Devastation", severity: "critical", actors: ["Farmers","WFP","FAO"], summary: "Gezira state farming output collapsed by 70%+, turning Sudan from net food producer to famine zone." },
    ], key_stats: ["GDP contracted ~40% since war began","Gold exports worth $2B+ through informal channels","70% of health facilities non-functional"], overall_assessment: "Sudan's economy has bifurcated into war economy dynamics. Reconstruction costs already estimated at $100B+." },
    "military-moves": { activity_score: 85, trend: "escalating", developments: [
      { name: "SAF Aerial Campaign", severity: "high", actors: ["SAF Air Force","Egyptian Support"], summary: "Intensified aerial bombardment of RSF areas using jets and drones with Egyptian intelligence support." },
      { name: "RSF Territorial Expansion", severity: "critical", actors: ["RSF","Allied Militias"], summary: "RSF expanded control across western Sudan and key agricultural regions, establishing parallel governance." },
      { name: "Foreign Arms Flows", severity: "high", actors: ["UAE","Egypt","Iran","Turkey"], summary: "Multiple actors supplying both sides: UAE drones to RSF, Iranian/Egyptian hardware to SAF." },
    ], key_stats: ["RSF controls ~60% of territory","SAF retains air superiority","~100,000 fighters on each side"], overall_assessment: "Military situation favors prolonged stalemate with SAF holding air superiority and urban strongholds while RSF controls rural territory." },
  },
};

function generateAnalysis(regionId, useCaseId) {
  if (DEMO_DATA[regionId]?.[useCaseId]) return DEMO_DATA[regionId][useCaseId];
  const region = ALL_REGIONS.find(r => r.id === regionId);
  const label = region?.label || regionId;
  const s = 30 + Math.floor(Math.random() * 50);
  const trends = { "conflict-risk": ["escalating","stable","de-escalating"], "alliance-shifts": ["strengthening","stable","weakening"],
    "economic-warfare": ["intensifying","stable","easing"], "military-moves": ["escalating","stable","de-escalating"] };
  const trend = (trends[useCaseId] || trends["conflict-risk"])[Math.floor(Math.random() * 3)];
  const scoreKey = { "conflict-risk": "risk_score", "alliance-shifts": "stability_score", "economic-warfare": "pressure_score", "military-moves": "activity_score" }[useCaseId] || "risk_score";
  const itemsKey = useCaseId === "conflict-risk" ? "conflicts" : "developments";
  return {
    [scoreKey]: s, trend,
    [itemsKey]: [
      { name: `${label} Primary Tensions`, severity: "high", actors: ["Government","Opposition","Regional Powers"], summary: `Ongoing security and political dynamics in ${label} with periodic escalation across multiple dimensions.` },
      { name: "Border & Territorial Disputes", severity: "medium", actors: ["Neighboring States","Local Groups"], summary: "Unresolved territorial disagreements generate friction with occasional incidents reported by monitors." },
      { name: "Internal Governance Challenges", severity: "low", actors: ["Government","Civil Society"], summary: "Governance challenges create underlying instability vulnerable to external shocks." },
    ],
    key_stats: [`Regional defense spending up 12% YoY`, `3 significant incidents in the past quarter`, `International monitoring missions ongoing`],
    overall_assessment: `${label} presents a complex environment with overlapping risk factors. While full-scale conflict remains unlikely near-term, unresolved disputes create a fragile equilibrium.`,
  };
}

/* ═══════════════════════════════════════════
   UI COMPONENTS
   ═══════════════════════════════════════════ */
function ScoreGauge({ score, size = 130 }) {
  const r = (size - 16) / 2, c = 2 * Math.PI * r, o = c - (score / 100) * c;
  const col = score > 75 ? "#ef4444" : score > 50 ? "#f59e0b" : score > 25 ? "#3b82f6" : "#22c55e";
  const lab = score > 75 ? "CRITICAL" : score > 50 ? "ELEVATED" : score > 25 ? "MODERATE" : "LOW";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth="5"
          strokeDasharray={c} strokeDashoffset={o} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)" }} />
        <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central"
          fill={col} fontSize={size * 0.26} fontWeight="700" fontFamily="'JetBrains Mono',monospace"
          style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>{score}</text>
      </svg>
      <span style={{ fontSize: 9, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: 2, fontFamily: "'JetBrains Mono',monospace" }}>{lab}</span>
    </div>
  );
}

function Badge({ level }) {
  const k = level?.toLowerCase() || "medium";
  const bg = { critical: "rgba(239,68,68,0.12)", high: "rgba(245,158,11,0.12)", medium: "rgba(59,130,246,0.12)", low: "rgba(34,197,94,0.12)", escalating: "rgba(239,68,68,0.12)", intensifying: "rgba(239,68,68,0.12)", stable: "rgba(59,130,246,0.12)", "de-escalating": "rgba(34,197,94,0.12)", easing: "rgba(34,197,94,0.12)", strengthening: "rgba(34,197,94,0.12)", weakening: "rgba(245,158,11,0.12)" };
  const tx = { critical: "#ef4444", high: "#f59e0b", medium: "#3b82f6", low: "#22c55e", escalating: "#ef4444", intensifying: "#ef4444", stable: "#3b82f6", "de-escalating": "#22c55e", easing: "#22c55e", strengthening: "#22c55e", weakening: "#f59e0b" };
  return <span style={{ padding: "2px 7px", borderRadius: 3, fontSize: 9, fontWeight: 600, background: bg[k] || bg.medium, color: tx[k] || tx.medium, textTransform: "uppercase", letterSpacing: 1, fontFamily: "'JetBrains Mono',monospace", border: `1px solid ${(tx[k] || tx.medium)}33` }}>{level}</span>;
}

function TrendArrow({ trend }) {
  const u = ["escalating", "intensifying", "weakening"].includes(trend?.toLowerCase());
  const d = ["de-escalating", "easing", "strengthening"].includes(trend?.toLowerCase());
  return <span style={{ color: u ? "#ef4444" : d ? "#22c55e" : "#3b82f6", fontSize: 13, marginRight: 3 }}>{u ? "▲" : d ? "▼" : "●"}</span>;
}

function TerminalLog({ lines }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [lines]);
  return (
    <div ref={ref} style={{ background: "rgba(0,0,0,0.35)", borderRadius: 6, padding: 10, maxHeight: 160, overflowY: "auto", fontFamily: "'JetBrains Mono',monospace", fontSize: 10, lineHeight: 1.7, border: "1px solid rgba(255,255,255,0.05)" }}>
      {lines.map((l, i) => (
        <div key={i} style={{ color: l.startsWith("✓") ? "#22c55e" : l.startsWith("⚠") ? "#f59e0b" : l.startsWith("✗") ? "#ef4444" : "rgba(255,255,255,0.35)" }}>
          <span style={{ color: "rgba(139,92,246,0.5)", marginRight: 6 }}>›</span>{l}
        </div>
      ))}
      <div style={{ color: "rgba(139,92,246,0.4)" }}><span className="blink">█</span></div>
    </div>
  );
}

function ResultCard({ data, region, compact }) {
  if (!data) return null;
  const score = data.risk_score || data.stability_score || data.pressure_score || data.activity_score || 0;
  const items = data.conflicts || data.developments || [];
  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: compact ? "row" : "column", alignItems: "center", gap: compact ? 16 : 8 }}>
        <ScoreGauge score={score} size={compact ? 100 : 130} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: compact ? "flex-start" : "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600, fontFamily: "'Space Grotesk',sans-serif" }}>{region?.emoji} {region?.label}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><TrendArrow trend={data.trend} /><Badge level={data.trend} /></div>
        </div>
      </div>
      {items.map((it, i) => (
        <div key={i} style={{ background: "rgba(0,0,0,0.25)", borderRadius: 6, padding: 12, border: "1px solid rgba(255,255,255,0.04)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, fontFamily: "'Space Grotesk',sans-serif" }}>{it.name}</span>
            <Badge level={it.severity || it.impact} />
          </div>
          <p style={{ margin: "0 0 8px", fontSize: 11, color: "rgba(255,255,255,0.5)", lineHeight: 1.55 }}>{it.summary}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {(it.actors || it.parties || []).map((a, j) => <span key={j} style={{ padding: "1px 6px", borderRadius: 3, fontSize: 9, background: "rgba(139,92,246,0.08)", color: "rgba(139,92,246,0.7)", border: "1px solid rgba(139,92,246,0.15)", fontFamily: "'JetBrains Mono',monospace" }}>{a}</span>)}
          </div>
        </div>
      ))}
      {data.key_stats?.length > 0 && (
        <div>
          <div style={{ fontSize: 8, color: "rgba(255,255,255,0.2)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 2, marginBottom: 6, textTransform: "uppercase" }}>Key Intelligence</div>
          {data.key_stats.map((s, i) => <div key={i} style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", lineHeight: 1.5, padding: "4px 0", borderBottom: i < data.key_stats.length - 1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}><span style={{ color: "rgba(139,92,246,0.5)", marginRight: 5 }}>▸</span>{s}</div>)}
        </div>
      )}
      {data.overall_assessment && (
        <div style={{ padding: 12, borderRadius: 6, background: "linear-gradient(135deg,rgba(139,92,246,0.06),rgba(59,130,246,0.04))", border: "1px solid rgba(139,92,246,0.1)" }}>
          <div style={{ fontSize: 8, color: "rgba(139,92,246,0.6)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 2, marginBottom: 6, textTransform: "uppercase" }}>Assessment</div>
          <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>{data.overall_assessment}</p>
        </div>
      )}
    </div>
  );
}

/* PDF export */
function doExportPDF(data, region, useCase, compareData, compareRegion) {
  const now = new Date().toISOString().split("T")[0];
  const sec = (d, r) => {
    const s = d.risk_score || d.stability_score || d.pressure_score || d.activity_score || 0;
    const its = d.conflicts || d.developments || [];
    const sc = s > 75 ? "#dc2626" : s > 50 ? "#d97706" : s > 25 ? "#2563eb" : "#16a34a";
    const sl = s > 75 ? "CRITICAL" : s > 50 ? "ELEVATED" : s > 25 ? "MODERATE" : "LOW";
    const sevCol = (v) => ({ critical: "#dc2626", high: "#d97706", medium: "#2563eb", low: "#16a34a" })[(v || "medium").toLowerCase()] || "#2563eb";
    return `<div style="margin-bottom:32px;"><h2 style="font-size:18px;color:#1a1a2e;margin:0 0 4px;">${r.emoji} ${r.label}</h2>
      <div style="display:flex;align-items:center;gap:16px;margin:12px 0 20px;">
        <div style="width:80px;height:80px;border-radius:50%;border:4px solid ${sc};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <span style="font-size:24px;font-weight:700;color:${sc};font-family:monospace;">${s}</span></div>
        <div><div style="font-size:12px;font-weight:700;color:${sc};text-transform:uppercase;letter-spacing:2px;">${sl}</div>
          <div style="font-size:11px;color:#666;margin-top:2px;">Trend: ${d.trend || "N/A"}</div></div></div>
      ${its.map(it => `<div style="background:#f8f9fa;border-left:3px solid ${sevCol(it.severity || it.impact)};padding:10px 14px;margin-bottom:8px;border-radius:0 4px 4px 0;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><strong style="font-size:12px;">${it.name}</strong>
          <span style="font-size:9px;text-transform:uppercase;font-weight:600;color:${sevCol(it.severity || it.impact)}">${it.severity || it.impact}</span></div>
        <p style="font-size:11px;color:#444;margin:0 0 6px;line-height:1.5;">${it.summary}</p>
        <div style="font-size:9px;color:#888;">Actors: ${(it.actors || it.parties || []).join(", ")}</div></div>`).join("")}
      ${d.key_stats?.length ? `<div style="margin-top:12px;"><div style="font-size:9px;color:#999;text-transform:uppercase;letter-spacing:2px;margin-bottom:6px;font-weight:600;">Key Intelligence</div>${d.key_stats.map(st => `<div style="font-size:10px;color:#555;line-height:1.6;">• ${st}</div>`).join("")}</div>` : ""}
      ${d.overall_assessment ? `<div style="margin-top:14px;padding:12px;background:#eef2ff;border-radius:4px;border:1px solid #c7d2fe;">
        <div style="font-size:9px;color:#4338ca;text-transform:uppercase;letter-spacing:2px;margin-bottom:4px;font-weight:600;">Assessment</div>
        <p style="font-size:11px;color:#333;margin:0;line-height:1.6;">${d.overall_assessment}</p></div>` : ""}</div>`;
  };
  const html = `<!DOCTYPE html><html><head><title>Intelligence Briefing</title><style>@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}@page{margin:0.6in;}}</style></head>
    <body style="font-family:'Helvetica Neue',Helvetica,sans-serif;color:#1a1a2e;max-width:700px;margin:0 auto;padding:40px 24px;">
    <div style="border-bottom:2px solid #1a1a2e;padding-bottom:12px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:flex-end;">
      <div><h1 style="font-size:22px;margin:0;">GEOPOLITICAL INTELLIGENCE BRIEFING</h1>
        <p style="font-size:11px;color:#666;margin:4px 0 0;">${useCase.icon} ${useCase.label}${compareRegion ? " — Comparative" : ""}</p></div>
      <div style="text-align:right;"><div style="font-size:10px;color:#999;font-family:monospace;">${now}</div>
        <div style="font-size:9px;color:#bbb;font-family:monospace;">AI-GENERATED • VERIFY INDEPENDENTLY</div></div></div>
    ${sec(data, region)}
    ${compareData && compareRegion ? `<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;">${sec(compareData, compareRegion)}` : ""}
    <div style="margin-top:32px;padding-top:12px;border-top:1px solid #e5e7eb;font-size:9px;color:#aaa;text-align:center;">
      Generated by Geopolitical Intelligence Dashboard • ${now}<br/>Verify all claims independently before publication.</div></body></html>`;
  const w = window.open("", "_blank"); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 500);
}

/* ═══════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════ */
export default function GeopoliticsDashboard() {
  const [mode, setMode] = useState("single");
  const [dataMode, setDataMode] = useState("demo"); // "demo" | "live"
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [compareRegion, setCompareRegion] = useState(null);
  const [selectedUseCase, setSelectedUseCase] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [compareData, setCompareData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [liveSource, setLiveSource] = useState(false);
  const [error, setError] = useState(null);
  const [logLines, setLogLines] = useState(["System initialized.", "24 hotspot regions loaded.", "Awaiting input..."]);
  const [timestamp, setTimestamp] = useState(new Date().toISOString());
  const [regionSearch, setRegionSearch] = useState("");
  const [expandedGroup, setExpandedGroup] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(null);

  useEffect(() => { const t = setInterval(() => setTimestamp(new Date().toISOString()), 1000); return () => clearInterval(t); }, []);
  const addLog = useCallback((l) => setLogLines(prev => [...prev.slice(-30), l]), []);

  const fetchLive = useCallback(async (region, useCase) => {
    const prompt = useCase.prompt.replace("{region}", region.label);
    const resp = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ region: region.label, prompt }),
    });
    const json = await resp.json();
    if (!resp.ok) throw new Error(json.error || `API error ${resp.status}`);
    return json.data;
  }, []);

  const runAnalysis = useCallback(async (region, useCase, cmpRegion) => {
    setLoading(true); setError(null); setAnalysisData(null); setCompareData(null); setLiveSource(false);
    addLog(`▶ ${useCase.label} → ${region.label}${dataMode === "live" ? " [LIVE]" : ""}`);

    if (dataMode === "demo") {
      setTimeout(() => {
        const result = generateAnalysis(region.id, useCase.id);
        const s = result.risk_score || result.stability_score || result.pressure_score || result.activity_score || 0;
        addLog(`✓ ${region.label}: Score ${s}/100`);
        setAnalysisData(result);
        if (cmpRegion) {
          const r2 = generateAnalysis(cmpRegion.id, useCase.id);
          addLog(`✓ ${cmpRegion.label}: Score ${r2.risk_score || r2.stability_score || r2.pressure_score || r2.activity_score || 0}/100`);
          setCompareData(r2);
        }
        setLoading(false);
      }, 600);
      return;
    }

    // Live mode
    setElapsed(0);
    elapsedRef.current = setInterval(() => setElapsed(p => p + 1), 1000);
    try {
      addLog("Searching live news sources...");
      const result = await fetchLive(region, useCase);
      const s = result.risk_score || result.stability_score || result.pressure_score || result.activity_score || 0;
      addLog(`✓ ${region.label}: Score ${s}/100 [LIVE]`);
      setAnalysisData(result);
      setLiveSource(true);
      if (cmpRegion) {
        addLog(`▶ Comparing: ${cmpRegion.label}...`);
        try {
          const r2 = await fetchLive(cmpRegion, useCase);
          addLog(`✓ ${cmpRegion.label}: Score ${r2.risk_score || r2.stability_score || r2.pressure_score || r2.activity_score || 0}/100 [LIVE]`);
          setCompareData(r2);
        } catch (e) { addLog(`⚠ Compare failed: ${e.message}`); }
      }
    } catch (err) {
      addLog(`✗ Live failed: ${err.message}`);
      addLog("⚠ Falling back to demo data...");
      const result = generateAnalysis(region.id, useCase.id);
      setAnalysisData(result);
      if (cmpRegion) setCompareData(generateAnalysis(cmpRegion.id, useCase.id));
      setError(`Live mode failed: ${err.message}. Showing demo data.`);
    } finally {
      clearInterval(elapsedRef.current);
      setLoading(false);
    }
  }, [addLog, dataMode, fetchLive]);

  const handleRegionSelect = (region, isCompare) => {
    if (loading) return;
    if (isCompare) {
      setCompareRegion(region); setCompareData(null);
      addLog(`Compare target: ${region.label}`);
      if (selectedUseCase && selectedRegion) runAnalysis(selectedRegion, selectedUseCase, region);
      return;
    }
    setSelectedRegion(region); setAnalysisData(null); setCompareData(null); setError(null);
    addLog(`Region: ${region.label} [${region.coords}]`);
    if (selectedUseCase) runAnalysis(region, selectedUseCase, mode === "compare" ? compareRegion : null);
  };

  const handleUseCaseSelect = (uc) => {
    if (loading) return;
    setSelectedUseCase(uc); setAnalysisData(null); setCompareData(null); setError(null);
    addLog(`Mode: ${uc.label}`);
    if (selectedRegion) runAnalysis(selectedRegion, uc, mode === "compare" ? compareRegion : null);
  };

  const filteredGroups = regionSearch
    ? REGION_GROUPS.map(g => ({ ...g, regions: g.regions.filter(r => r.label.toLowerCase().includes(regionSearch.toLowerCase())) })).filter(g => g.regions.length > 0)
    : REGION_GROUPS;

  return (
    <div style={{ minHeight: "100vh", background: "#090910", color: "#e0e0e8", fontFamily: "'Inter','Segoe UI',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes blink{0%,50%{opacity:1}51%,100%{opacity:0}}
        .blink{animation:blink 1s step-end infinite}
        @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        .fade-in{animation:fadeIn 0.35s ease-out forwards}
        .btn{transition:all 0.15s;cursor:pointer;border:1px solid rgba(255,255,255,0.06);background:rgba(255,255,255,0.02);color:#e0e0e8;font-family:'Space Grotesk',sans-serif}
        .btn:hover{border-color:rgba(139,92,246,0.4);background:rgba(139,92,246,0.08)}
        .btn-active{background:rgba(139,92,246,0.12)!important;border-color:rgba(139,92,246,0.5)!important}
        .btn-sm{padding:6px 12px;border-radius:5px;font-size:11px}
        .btn-accent{background:rgba(139,92,246,0.15);border-color:rgba(139,92,246,0.3);color:#a78bfa}
        .btn-accent:hover{background:rgba(139,92,246,0.25)}
        .btn-live{background:rgba(34,197,94,0.12);border-color:rgba(34,197,94,0.3);color:#22c55e}
        .btn-live:hover{background:rgba(34,197,94,0.2)}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(139,92,246,0.25);border-radius:3px}
        input::placeholder{color:rgba(255,255,255,0.2)}
      `}</style>
      <div style={{ position: "fixed", inset: 0, opacity: 0.025, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(139,92,246,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,0.4) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />

      {/* HEADER */}
      <header style={{ padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(9,9,16,0.95)", backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: loading ? "#f59e0b" : "#22c55e", boxShadow: `0 0 10px ${loading ? "rgba(245,158,11,0.5)" : "rgba(34,197,94,0.4)"}`, transition: "all 0.3s" }} />
          <div>
            <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700, fontFamily: "'Space Grotesk',sans-serif", letterSpacing: -0.5 }}>GEOPOLITICAL INTELLIGENCE</h1>
            <p style={{ margin: 0, fontSize: 9, color: "rgba(255,255,255,0.25)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 2 }}>
              {ALL_REGIONS.length} HOTSPOTS • {dataMode === "live" ? "🟢 LIVE" : "DEMO"} • FOR JOURNALISTS & RESEARCHERS
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {analysisData && <button className="btn btn-accent btn-sm" onClick={() => doExportPDF(analysisData, selectedRegion, selectedUseCase, compareData, compareRegion)}>📄 Export PDF</button>}
          {liveSource && <span style={{ fontSize: 9, color: "#22c55e", fontFamily: "'JetBrains Mono',monospace", border: "1px solid rgba(34,197,94,0.3)", padding: "2px 6px", borderRadius: 3 }}>LIVE DATA</span>}
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", fontFamily: "'JetBrains Mono',monospace" }}>{timestamp.split("T")[0]}</span>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", minHeight: "calc(100vh - 57px)" }}>
        {/* SIDEBAR */}
        <aside style={{ borderRight: "1px solid rgba(255,255,255,0.05)", padding: "16px 14px", overflowY: "auto", background: "rgba(0,0,0,0.15)" }}>
          {/* Data mode toggle */}
          <div style={{ display: "flex", gap: 4, marginBottom: 10, background: "rgba(0,0,0,0.2)", borderRadius: 6, padding: 3 }}>
            <button className={`btn btn-sm ${dataMode === "demo" ? "btn-active" : ""}`} onClick={() => setDataMode("demo")}
              style={{ flex: 1, textAlign: "center", fontSize: 10, borderRadius: 4, border: "none", letterSpacing: 1 }}>DEMO</button>
            <button className={`btn btn-sm ${dataMode === "live" ? "btn-live" : ""}`} onClick={() => setDataMode("live")}
              style={{ flex: 1, textAlign: "center", fontSize: 10, borderRadius: 4, border: "none", letterSpacing: 1 }}>🟢 LIVE</button>
          </div>

          {/* Compare toggle */}
          <div style={{ display: "flex", gap: 4, marginBottom: 14, background: "rgba(0,0,0,0.2)", borderRadius: 6, padding: 3 }}>
            {["single", "compare"].map(m => (
              <button key={m} className={`btn btn-sm ${mode === m ? "btn-active" : ""}`}
                onClick={() => { setMode(m); setCompareRegion(null); setCompareData(null); }}
                style={{ flex: 1, textAlign: "center", fontSize: 10, borderRadius: 4, border: "none", textTransform: "uppercase", letterSpacing: 1 }}>
                {m === "single" ? "Single" : "Compare"}
              </button>))}
          </div>

          <input type="text" placeholder="Search regions..." value={regionSearch} onChange={e => setRegionSearch(e.target.value)}
            style={{ width: "100%", padding: "7px 10px", borderRadius: 5, border: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.3)", color: "#e0e0e8", fontSize: 11, fontFamily: "'JetBrains Mono',monospace", marginBottom: 12, outline: "none", boxSizing: "border-box" }} />

          {filteredGroups.map(g => (
            <div key={g.area} style={{ marginBottom: 8 }}>
              <button onClick={() => setExpandedGroup(expandedGroup === g.area ? null : g.area)}
                style={{ width: "100%", padding: "6px 8px", background: "none", border: "none", color: "rgba(255,255,255,0.35)", fontSize: 9, fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1.5, textTransform: "uppercase", textAlign: "left", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {g.area}<span style={{ fontSize: 8, transition: "transform 0.2s", transform: (expandedGroup === g.area || regionSearch) ? "rotate(90deg)" : "rotate(0)" }}>▶</span>
              </button>
              {(expandedGroup === g.area || regionSearch) && (
                <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 2 }}>
                  {g.regions.map(r => {
                    const isSel = selectedRegion?.id === r.id, isComp = compareRegion?.id === r.id;
                    return (
                      <button key={r.id} className={`btn ${isSel ? "btn-active" : isComp ? "btn-active" : ""}`}
                        onClick={() => {
                          if (loading) return;
                          if (mode === "compare" && selectedRegion && selectedRegion.id !== r.id) handleRegionSelect(r, true);
                          else handleRegionSelect(r, false);
                        }}
                        style={{ padding: "7px 10px", borderRadius: 5, display: "flex", alignItems: "center", gap: 8, fontSize: 11, fontWeight: 500, opacity: loading ? 0.5 : 1 }}>
                        <span style={{ fontSize: 14 }}>{r.emoji}</span>
                        <div style={{ textAlign: "left", flex: 1 }}><div style={{ lineHeight: 1.2 }}>{r.label}</div><div style={{ fontSize: 8, color: "rgba(255,255,255,0.2)", fontFamily: "'JetBrains Mono',monospace" }}>{r.coords}</div></div>
                        {isComp && <span style={{ fontSize: 8, color: "#8b5cf6", fontFamily: "'JetBrains Mono',monospace" }}>VS</span>}
                      </button>);
                  })}
                </div>)}
            </div>))}

          <div style={{ marginTop: 16, borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 12 }}>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1.5, marginBottom: 8, textTransform: "uppercase" }}>Analysis Mode</div>
            {USE_CASES.map(uc => (
              <button key={uc.id} className={`btn ${selectedUseCase?.id === uc.id ? "btn-active" : ""}`}
                onClick={() => handleUseCaseSelect(uc)}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 5, display: "flex", alignItems: "center", gap: 8, fontSize: 11, fontWeight: 500, marginBottom: 3, opacity: loading ? 0.5 : 1 }}>
                <span style={{ fontSize: 16 }}>{uc.icon}</span>{uc.label}
              </button>))}
          </div>

          {mode === "compare" && selectedRegion && !compareRegion && (
            <div style={{ marginTop: 12, padding: 10, background: "rgba(139,92,246,0.06)", borderRadius: 6, border: "1px solid rgba(139,92,246,0.15)", fontSize: 10, color: "rgba(139,92,246,0.7)", lineHeight: 1.5 }}>
              Select a second region to compare with <strong>{selectedRegion.label}</strong>
            </div>)}

          <div style={{ marginTop: 16, borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 12 }}>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.2)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 1.5, marginBottom: 6, textTransform: "uppercase" }}>System Log</div>
            <TerminalLog lines={logLines} />
          </div>

          {dataMode === "demo" && (
            <div style={{ marginTop: 12, padding: 10, background: "rgba(139,92,246,0.04)", borderRadius: 6, border: "1px solid rgba(139,92,246,0.1)" }}>
              <p style={{ margin: 0, fontSize: 10, color: "rgba(255,255,255,0.3)", lineHeight: 1.5 }}>
                <strong style={{ color: "rgba(139,92,246,0.6)" }}>Demo mode</strong> — using pre-built data. Switch to <strong style={{ color: "#22c55e" }}>Live</strong> for real-time AI analysis (requires API key in Vercel settings).
              </p>
            </div>
          )}
          {dataMode === "live" && (
            <div style={{ marginTop: 12, padding: 10, background: "rgba(34,197,94,0.04)", borderRadius: 6, border: "1px solid rgba(34,197,94,0.1)" }}>
              <p style={{ margin: 0, fontSize: 10, color: "rgba(255,255,255,0.3)", lineHeight: 1.5 }}>
                <strong style={{ color: "#22c55e" }}>Live mode</strong> — AI searches real-time news via Anthropic API. Takes 15-30s. Falls back to demo if API unavailable.
              </p>
            </div>
          )}
        </aside>

        {/* MAIN */}
        <main style={{ padding: 24, overflowY: "auto" }}>
          {loading && (
            <div className="fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 60, gap: 16 }}>
              <div style={{ position: "relative", width: 56, height: 56 }}>
                <div style={{ position: "absolute", inset: 0, border: "2px solid rgba(139,92,246,0.12)", borderRadius: "50%" }} />
                <div style={{ position: "absolute", inset: 0, border: "2.5px solid transparent", borderTopColor: dataMode === "live" ? "#22c55e" : "#8b5cf6", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                {dataMode === "live" && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono',monospace", color: "#22c55e", fontWeight: 700 }}>{elapsed}s</span>
                </div>}
              </div>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontFamily: "'JetBrains Mono',monospace" }}>
                {dataMode === "live" ? "Searching live news & analyzing..." : "Loading analysis..."}
              </span>
            </div>
          )}

          {error && !loading && (
            <div className="fade-in" style={{ padding: "8px 14px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 6, marginBottom: 16, fontSize: 11, color: "#f59e0b", fontFamily: "'JetBrains Mono',monospace" }}>
              ⚠ {error}
            </div>
          )}

          {analysisData && !loading && (
            <div className="fade-in">
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", fontFamily: "'JetBrains Mono',monospace", marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>
                {selectedUseCase?.icon} {selectedUseCase?.label} <span style={{ color: "rgba(139,92,246,0.4)" }}>→</span> {selectedRegion?.label}
                {compareRegion && <><span style={{ color: "rgba(139,92,246,0.4)" }}>vs</span> {compareRegion.label}</>}
                <span style={{ marginLeft: "auto" }}>{new Date().toISOString().split("T")[0]}</span>
              </div>
              {mode === "compare" && compareData ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                  <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: 20 }}><ResultCard data={analysisData} region={selectedRegion} compact /></div>
                  <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: 20 }}><ResultCard data={compareData} region={compareRegion} compact /></div>
                </div>
              ) : (
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: 24, maxWidth: 720 }}><ResultCard data={analysisData} region={selectedRegion} /></div>
              )}
              <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
                <button className="btn btn-accent btn-sm" onClick={() => doExportPDF(analysisData, selectedRegion, selectedUseCase, compareData, compareRegion)}>📄 Export PDF Briefing</button>
                <button className="btn btn-sm" onClick={() => runAnalysis(selectedRegion, selectedUseCase, mode === "compare" ? compareRegion : null)}>↻ Refresh</button>
              </div>
            </div>
          )}

          {!loading && !analysisData && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: 16 }}>
              <div style={{ fontSize: 48, opacity: 0.3 }}>🌐</div>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.25)", textAlign: "center", fontFamily: "'Space Grotesk',sans-serif", maxWidth: 360, lineHeight: 1.6 }}>
                Select a <strong style={{ color: "rgba(139,92,246,0.6)" }}>region</strong> and an <strong style={{ color: "rgba(139,92,246,0.6)" }}>analysis mode</strong> to generate an intelligence briefing
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
