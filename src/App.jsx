import { useMemo, useState } from "react";

const ACCENT = {
  bg: "#0b1220",
  bg2: "#0f172a",
  page: "#0a1020",
  panel: "#111827",
  panel2: "#182234",
  panel3: "#1e293b",
  border: "#334155",
  borderSoft: "#263244",
  text: "#e5e7eb",
  subtext: "#94a3b8",
  subtext2: "#cbd5e1",
  chip: "#1f2937",
  chipHover: "#273449",
  chipActive: "#2563eb",
  button: "#2563eb",
  buttonHover: "#1d4ed8",
  danger: "#dc2626",
  dangerHover: "#b91c1c",
  input: "#0f172a",
  warnText: "#f87171",
};

const SEIZURE_ITEMS = [
  "銃器および近接武器、グレネードその他これらに類する危険な武器本体",
  "各種違法薬物の原材料となる植物（いわゆるフラワー類）",
  "罰金対象となる違法ドラッグ",
  "各種アーマー（白市民パスの有無を問わず）",
  "手錠",
  "グレネード",
  "Lockpick（ドア用、車用）",
  "Electronickit",
  "Thermite",
  "Trojan USB",
  "Drill",
  "名称に「違法」と付されているアイテム",
  "名称に「犯罪」と付されているアイテム",
  "C4 Explosive",
  "Disruptor",
  "ブラックマネー",
  "名称に「強盗」と付されているアイテム",
];

const SPECIAL_RULES = [
  "同じ罪状は重複しない",
  "指名手配分と現行犯分は重複する",
  "初犯は全体罰金額を最後に半額にする",
  "未遂は該当罪状ごとに半額にする",
  "求刑は最も重い罪の収監時間を対象とし、重複しない",
  "共犯罪は主犯と同じ金額・時間を手入力で処理する",
  "最低額の罪状は、入力額が最低額未満でも最低額を適用する",
];

const CATEGORY_COLORS = {
  "犯罪": "#e57373",
  "重犯罪": "#ffb74d",
  "強盗": "#f48fb1",
  "準重強盗": "#ba68c8",
  "中強盗": "#81c784",
  "重強盗": "#64b5f6",
  "軽犯罪その他": "#ffd54f",
  "国家転覆": "#4db6ac",
};

const getTextColor = (category) => {
  return "#000"; // 全て黒文字
};

const CRIMES = [
  { name: "道路交通法違反", category: "犯罪", fineType: "fixed", fineValue: 200000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "特殊車両危険運転罪", category: "犯罪", fineType: "fixed", fineValue: 1000000, prisonType: "fixed", prisonValue: 5, prisonLabel: "5min", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "航空法違反", category: "犯罪", fineType: "fixed", fineValue: 1000000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "無免許運転", category: "犯罪", fineType: "fixed", fineValue: 300000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "ハッキング行為禁止罪", category: "犯罪", fineType: "fixed", fineValue: 300000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "内包：軽車両窃盗罪、車両窃盗罪、道路交通法違反、無免許運転罪、銃刀法違反、公務執行妨害、心なき市民殺人罪", attemptAllowed: false },
  { name: "銃刀法違反", category: "犯罪", fineType: "fixed", fineValue: 200000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "誘拐拉致監禁罪", category: "犯罪", fineType: "range", fineMin: 500000, fineMax: 1000000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "心無き市民殺人罪", category: "犯罪", fineType: "fixed", fineValue: 100000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "公務執行妨害", category: "犯罪", fineType: "fixed", fineValue: 300000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },

  { name: "虚偽申告罪", category: "重犯罪", fineType: "fixed", fineValue: 1000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "詐欺脅迫罪", category: "重犯罪", fineType: "fixed", fineValue: 3000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "証拠隠滅罪", category: "重犯罪", fineType: "fixed", fineValue: 5000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "車両等パーツ窃盗罪", category: "重犯罪", fineType: "fixed", fineValue: 3000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "重窃盗罪", category: "重犯罪", fineType: "fixed", fineValue: 3000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "市民殺人罪", category: "重犯罪", fineType: "minimum", fineMin: 10000000, prisonType: "special", prisonLabel: "最大で無期懲役", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "市民殺人未遂", category: "重犯罪", fineType: "fixed", fineValue: 2000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "過失致死未遂罪", category: "重犯罪", fineType: "fixed", fineValue: 1000000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "暴行罪", category: "重犯罪", fineType: "fixed", fineValue: 200000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },

  { name: "車両窃盗罪", category: "強盗", fineType: "fixed", fineValue: 1000000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: true },
  { name: "軽車両窃盗罪", category: "強盗", fineType: "fixed", fineValue: 500000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: false, note: "", attemptAllowed: true },
  { name: "家宅不法侵入罪", category: "強盗", fineType: "fixed", fineValue: 800000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: true },
  { name: "コンビニ強盗罪", category: "強盗", fineType: "fixed", fineValue: 500000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: true, note: "内包：軽車両窃盗罪、車両窃盗罪、道路交通法違反、無免許運転罪、銃刀法違反、公務執行妨害、心なき市民殺人罪、誘拐拉致監禁罪", attemptAllowed: true },
  { name: "ATM強盗罪", category: "強盗", fineType: "fixed", fineValue: 800000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: true },
  { name: "現金輸送車強盗罪", category: "強盗", fineType: "fixed", fineValue: 500000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: true, note: "内包：軽車両窃盗罪、車両窃盗罪、道路交通法違反、無免許運転罪、銃刀法違反、公務執行妨害、心なき市民殺人罪、誘拐拉致監禁罪", attemptAllowed: true },

  { name: "フリーサ銀行強盗罪", category: "準重強盗", fineType: "fixed", fineValue: 1500000, prisonType: "fixed", prisonValue: 5, prisonLabel: "5min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: true },
  { name: "ブレイン銀行強盗罪", category: "準重強盗", fineType: "fixed", fineValue: 1500000, prisonType: "fixed", prisonValue: 5, prisonLabel: "5min", revokeWhitePass: true, revokeGunLicense: true, note: "内包：軽車両窃盗罪、車両窃盗罪、道路交通法違反、無免許運転罪、銃刀法違反、公務執行妨害、心なき市民殺人罪、誘拐拉致監禁罪", attemptAllowed: true },
  { name: "宝石店強盗罪", category: "準重強盗", fineType: "fixed", fineValue: 2000000, prisonType: "fixed", prisonValue: 5, prisonLabel: "5min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: true },
  { name: "コンテナ強盗罪", category: "準重強盗", fineType: "fixed", fineValue: 2000000, prisonType: "fixed", prisonValue: 5, prisonLabel: "5min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: true },

  { name: "アーティファクト強盗罪", category: "中強盗", fineType: "fixed", fineValue: 3000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "内包：軽車両窃盗罪、車両窃盗罪、道路交通法違反、無免許運転罪、銃刀法違反、公務執行妨害、心なき市民殺人罪、暴行罪、市民殺人未遂", attemptAllowed: true },
  { name: "飛行場襲撃強盗罪", category: "中強盗", fineType: "fixed", fineValue: 3000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "内包：軽車両窃盗罪、車両窃盗罪、道路交通法違反、無免許運転罪、銃刀法違反、公務執行妨害、心なき市民殺人罪、暴行罪、市民殺人未遂", attemptAllowed: true },

  { name: "パシフィック銀行強盗罪", category: "重強盗", fineType: "fixed", fineValue: 7000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: true },

  { name: "器物損壊罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 300000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "業務妨害罪", category: "軽犯罪その他", fineType: "range", fineMin: 100000, fineMax: 150000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "賭博罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 500000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "スプレー禁止罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 100000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "セクハラ罪", category: "軽犯罪その他", fineType: "range", fineMin: 300000, fineMax: 1000000, prisonType: "range", prisonMin: 0, prisonMax: 15, prisonLabel: "0min~15min", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "私文書偽造罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 3000000, prisonType: "none", prisonLabel: "無", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "違法薬物所持罪薬物生成現行犯", category: "軽犯罪その他", fineType: "fixed", fineValue: 1000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  {
    name: "違法薬物所持罪",
    category: "軽犯罪その他",
    fineType: "tiered",
    fineTiers: [
      { min: 1, max: 4, value: 100000, label: "1〜4個：100,000" },
      { min: 5, max: 9, value: 300000, label: "5〜9個：300,000" },
      { min: 10, max: 99, value: 500000, label: "10〜99個：500,000" },
      { min: 100, max: null, value: 1000000, label: "100個以上：1,000,000" },
    ],
    prisonType: "fixed",
    prisonValue: 10,
    prisonLabel: "10min",
    revokeWhitePass: true,
    revokeGunLicense: true,
    note: "",
    attemptAllowed: false,
  },
  { name: "違法物取引法違反薬物売買現行犯", category: "軽犯罪その他", fineType: "fixed", fineValue: 3000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  {
    name: "違法物取引法違反",
    category: "軽犯罪その他",
    fineType: "tiered",
    fineTiers: [
      { min: 1, max: 9, value: 300000, label: "1〜9個：300,000" },
      { min: 10, max: 99, value: 500000, label: "10〜99個：500,000" },
      { min: 100, max: null, value: 1000000, label: "100個以上：1,000,000" },
    ],
    prisonType: "fixed",
    prisonValue: 10,
    prisonLabel: "10min",
    revokeWhitePass: true,
    revokeGunLicense: true,
    note: "",
    attemptAllowed: false,
  },
  { name: "車両営業法違反", category: "軽犯罪その他", fineType: "fixed", fineValue: 5000000, prisonType: "none", prisonLabel: "無", revokeWhitePass: false, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "共犯罪", category: "軽犯罪その他", fineType: "same_as_master", prisonType: "same_as_master", prisonLabel: "主犯と同じ", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "逃走補助罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 2000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "汚職罪", category: "軽犯罪その他", fineType: "minimum", fineMin: 10000000, prisonType: "fixed", prisonValue: 30, prisonLabel: "30min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "職権乱用罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 3000000, prisonType: "fixed", prisonValue: 10, prisonLabel: "10min", revokeWhitePass: false, revokeGunLicense: false, note: "", attemptAllowed: false },
  { name: "贈賄罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 5000000, prisonType: "fixed", prisonValue: 15, prisonLabel: "15min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "収賄罪", category: "軽犯罪その他", fineType: "fixed", fineValue: 5000000, prisonType: "fixed", prisonValue: 15, prisonLabel: "15min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "公職選挙法違反", category: "軽犯罪その他", fineType: "fixed", fineValue: 5000000, prisonType: "fixed", prisonValue: 30, prisonLabel: "30min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },

  { name: "テロ罪", category: "国家転覆", fineType: "fixed", fineValue: 5000000, prisonType: "fixed", prisonValue: 30, prisonLabel: "30min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
  { name: "イベントテロ罪", category: "国家転覆", fineType: "fixed", fineValue: 5000000, prisonType: "fixed", prisonValue: 30, prisonLabel: "30min", revokeWhitePass: true, revokeGunLicense: true, note: "", attemptAllowed: false },
];

function formatYen(value) {
  return `${Number(value || 0).toLocaleString()}円`;
}

function formatBool(value) {
  return value ? "〇" : "-";
}

function getFineDisplay(crime) {
  if (crime.fineType === "fixed") return formatYen(crime.fineValue);
  if (crime.fineType === "range") return `${formatYen(crime.fineMin)} ～ ${formatYen(crime.fineMax)}`;
  if (crime.fineType === "minimum") return `最低 ${formatYen(crime.fineMin)}`;
  if (crime.fineType === "same_as_master") return "主犯と同じ";
  if (crime.fineType === "tiered") return crime.fineTiers.map((tier) => tier.label).join(" / ");
  return "-";
}

function getPrisonDisplay(crime) {
  if (crime.prisonType === "fixed") return `${crime.prisonValue}min`;
  if (crime.prisonType === "range") return crime.prisonLabel;
  return crime.prisonLabel || "無";
}

function getTierFine(tiers, qty) {
  const quantity = Number(qty || 0);
  for (const tier of tiers) {
    const hitMin = quantity >= tier.min;
    const hitMax = tier.max === null ? true : quantity <= tier.max;
    if (hitMin && hitMax) return tier.value;
  }
  return 0;
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: `1px solid ${active ? ACCENT.chipActive : ACCENT.border}`,
        padding: "10px 16px",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: 700,
        background: active ? ACCENT.chipActive : ACCENT.panel2,
        color: ACCENT.text,
      }}
    >
      {children}
    </button>
  );
}

function SectionCard({ title, children, subtext }) {
  return (
    <div
      style={{
        background: ACCENT.panel,
        borderRadius: "16px",
        padding: "18px",
        border: `1px solid ${ACCENT.border}`,
        boxShadow: "none",
      }}
    >
      <div style={{ marginBottom: "14px" }}>
        <h2 style={{ margin: 0, fontSize: "20px", color: ACCENT.text }}>{title}</h2>
        {subtext ? (
          <p style={{ margin: "6px 0 0", color: ACCENT.subtext, fontSize: "13px" }}>{subtext}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function CrimeChipSection({
  crimes,
  onAddCrime,
  chipCategoryFilter,
  chipSearchText,
  setChipCategoryFilter,
  setChipSearchText,
  categories,
}) {
  const filteredCrimes = useMemo(() => {
    return crimes.filter((crime) => {
      const hitCategory =
        chipCategoryFilter === "すべて" || crime.category === chipCategoryFilter;
      const keyword = chipSearchText.trim().toLowerCase();
      const hitSearch =
        !keyword ||
        `${crime.name} ${crime.category} ${crime.note || ""}`.toLowerCase().includes(keyword);
      return hitCategory && hitSearch;
    });
  }, [crimes, chipCategoryFilter, chipSearchText]);

  const groupedCrimes = useMemo(() => {
    const sorted = [...filteredCrimes].sort((a, b) => a.category.localeCompare(b.category));
    return sorted.reduce((acc, crime) => {
      if (!acc[crime.category]) acc[crime.category] = [];
      acc[crime.category].push(crime);
      return acc;
    }, {});
  }, [filteredCrimes]);

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "12px",
        }}
      >
        <select
          value={chipCategoryFilter}
          onChange={(e) => setChipCategoryFilter(e.target.value)}
          style={{
            padding: "9px 11px",
            border: `1px solid ${ACCENT.border}`,
            borderRadius: "10px",
            fontSize: "13px",
            background: ACCENT.input,
            color: ACCENT.text,
            minWidth: "160px",
          }}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="罪状名で絞り込み"
          value={chipSearchText}
          onChange={(e) => setChipSearchText(e.target.value)}
          style={{
            padding: "9px 11px",
            border: `1px solid ${ACCENT.border}`,
            borderRadius: "10px",
            minWidth: "220px",
            fontSize: "13px",
            background: ACCENT.input,
            color: ACCENT.text,
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {Object.entries(groupedCrimes).map(([category, crimes]) => (
          <div
            key={category}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "7px",
            }}
          >
            {crimes.map((crime) => (
              <button
                key={crime.name}
                onClick={() => onAddCrime(crime)}
                title={`${crime.category} / ${crime.name}`}
                style={{
                  border: `1px solid ${CATEGORY_COLORS[crime.category] || ACCENT.borderSoft}`,
                  background: CATEGORY_COLORS[crime.category] || ACCENT.chip,
                  color: getTextColor(crime.category),
                  borderRadius: "8px",
                  padding: "8px 12px",
                  cursor: "pointer",
                  fontSize: "14px",
                  lineHeight: 1.2,
                  whiteSpace: "nowrap",
                  fontWeight: 600,
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = CATEGORY_COLORS[crime.category] || ACCENT.chipHover;
                  e.currentTarget.style.borderColor = ACCENT.border;
                  e.currentTarget.style.color = getTextColor(crime.category);
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = CATEGORY_COLORS[crime.category] || ACCENT.chip;
                  e.currentTarget.style.borderColor = CATEGORY_COLORS[crime.category] || ACCENT.borderSoft;
                  e.currentTarget.style.color = getTextColor(crime.category);
                }}
              >
                {crime.name}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("calculator");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("すべて");
  const [chipCategoryFilter, setChipCategoryFilter] = useState("すべて");
  const [chipSearchText, setChipSearchText] = useState("");
  const [firstOffense, setFirstOffense] = useState(false);
  const [inputMode, setInputMode] = useState("現行犯");
  const [selected, setSelected] = useState([]);

  const categories = useMemo(
    () => ["すべて", ...new Set(CRIMES.map((crime) => crime.category))],
    []
  );

  const filteredListCrimes = useMemo(() => {
    return CRIMES.filter((crime) => {
      const hitCategory = categoryFilter === "すべて" || crime.category === categoryFilter;
      const keyword = search.trim().toLowerCase();
      const text = `${crime.name} ${crime.category} ${crime.note || ""}`.toLowerCase();
      const hitSearch = !keyword || text.includes(keyword);
      return hitCategory && hitSearch;
    });
  }, [search, categoryFilter]);

  const addCrime = (crime) => {
    setSelected((prev) => [
      ...prev,
      {
        id: `${crime.name}-${Date.now()}-${Math.random()}`,
        ...crime,
        mode: inputMode,
        manualFine: crime.fineType === "fixed" ? crime.fineValue : "",
        prisonManual:
          crime.prisonType === "fixed"
            ? crime.prisonValue
            : crime.prisonType === "range"
            ? ""
            : crime.prisonType === "same_as_master"
            ? ""
            : 0,
        quantity: "",
        attemptChecked: false,
      },
    ]);
    setActiveTab("calculator");
  };

  const updateSelected = (id, key, value) => {
    setSelected((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: value } : item))
    );
  };

  const removeSelected = (id) => {
    setSelected((prev) => prev.filter((item) => item.id !== id));
  };

  const computedRows = selected.map((item) => {
    let fine = 0;

    if (item.fineType === "fixed") fine = Number(item.fineValue || 0);
    if (item.fineType === "range") fine = Number(item.manualFine || 0);
    if (item.fineType === "minimum") fine = Number(item.manualFine || 0);
    if (item.fineType === "same_as_master") fine = Number(item.manualFine || 0);
    if (item.fineType === "tiered") fine = getTierFine(item.fineTiers, item.quantity);

    if (item.fineType === "minimum" && fine > 0 && fine < item.fineMin) {
      fine = item.fineMin;
    }

    if (item.attemptAllowed && item.attemptChecked) {
      fine = Math.floor(fine / 2);
    }

    let prison = 0;
    let prisonLabel = "無";

    if (item.prisonType === "fixed") {
      prison = Number(item.prisonValue || 0);
      prisonLabel = prison ? `${prison}min` : "無";
    } else if (item.prisonType === "range") {
      prison = Number(item.prisonManual || 0);
      prisonLabel = `${prison}min`;
    } else if (item.prisonType === "special") {
      prisonLabel = item.prisonLabel;
    } else if (item.prisonType === "same_as_master") {
      prison = Number(item.prisonManual || 0);
      prisonLabel = item.prisonManual ? `${item.prisonManual}min` : "主犯と同じ";
    }

    return {
      ...item,
      calcFine: fine,
      calcPrison: prison,
      calcPrisonLabel: prisonLabel,
    };
  });

  const subtotal = computedRows.reduce((sum, row) => sum + row.calcFine, 0);
  const total = firstOffense ? Math.floor(subtotal / 2) : subtotal;

  const maxPrisonRow = computedRows.reduce(
    (max, row) => (row.calcPrison > max.calcPrison ? row : max),
    { calcPrison: 0, calcPrisonLabel: "無", name: "-" }
  );

  const duplicateRows = useMemo(() => {
    const map = new Map();
    for (const item of selected) {
      map.set(item.name, (map.get(item.name) || 0) + 1);
    }
    return Array.from(map.entries())
      .filter(([, count]) => count >= 2)
      .map(([name, count]) => ({ name, count }));
  }, [selected]);

  const selectedGroups = useMemo(() => {
    const groups = new Map();
    for (const item of selected) {
      const key = `${item.name}|${item.mode}`;
      if (!groups.has(key)) {
        groups.set(key, { item, count: 0 });
      }
      groups.get(key).count += 1;
    }
    return Array.from(groups.values());
  }, [selected]);

  const removeSelectedInstance = (name, mode) => {
    setSelected((prev) => {
      const index = prev.findIndex((item) => item.name === name && item.mode === mode);
      if (index === -1) return prev;
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: ACCENT.page,
        padding: "20px",
        fontFamily: "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'YuGothic', 'Meiryo', 'Arial', sans-serif",
        color: ACCENT.text,
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div
          style={{
            background: `linear-gradient(180deg, ${ACCENT.bg} 0%, ${ACCENT.bg2} 100%)`,
            borderRadius: "16px",
            padding: "24px",
            border: "1px solid transparent",
            boxShadow: "none",
            marginBottom: "20px",
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "32px", color: ACCENT.text }}>
            罰金計算
          </h1>
          <p style={{ marginTop: "8px", color: ACCENT.subtext }}>
            計算・罪状一覧・補足をタブで切り替えて利用できます。
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
          <TabButton active={activeTab === "calculator"} onClick={() => setActiveTab("calculator")}> 計算 </TabButton>
          <TabButton active={activeTab === "list"} onClick={() => setActiveTab("list")}> 罪状一覧 </TabButton>
          <TabButton active={activeTab === "info"} onClick={() => setActiveTab("info")}> 補足 </TabButton>
        </div>

        {activeTab === "calculator" && (
          <>
            <SectionCard title="選択中の罪状">
              {selected.length === 0 ? (
                <p style={{ color: ACCENT.subtext, margin: 0 }}>罪状を追加すると、ここに表示されます。</p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "10px",
                    maxHeight: "120px",
                    overflowY: "auto",
                    paddingRight: "4px",
                  }}
                >
                  {selectedGroups.map(({ item, count }) => (
                    <div
                      key={`${item.name}-${item.mode}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: item.mode === "指名手配分" ? ACCENT.danger : ACCENT.panel2,
                        border: `1px solid ${ACCENT.border}`,
                        color: ACCENT.text,
                        fontSize: "13px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{item.name}</span>
                      {count > 1 && <span>x{count}</span>}
                      <button
                        onClick={() => removeSelectedInstance(item.name, item.mode)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: ACCENT.text,
                          cursor: "pointer",
                          fontSize: "16px",
                          lineHeight: 1,
                          padding: 0,
                        }}
                        aria-label={`${item.name} を削除`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            {duplicateRows.length > 0 && (
              <div style={{ marginTop: "20px", marginBottom: "20px" }}>
                <p style={{ color: ACCENT.warnText, margin: 0, fontSize: "14px", fontWeight: 600 }}>
                  同じ罪状が複数選択されています: {duplicateRows.map(d => `${d.name}(${d.count}個)`).join(', ')}
                </p>
              </div>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.2fr) minmax(300px, 0.8fr)",
                gap: "20px",
                marginBottom: "20px",
                marginTop: "30px",
                alignItems: "start",
              }}
            >
              <SectionCard title="罪状追加" subtext="クリックして罪状を追加してください">
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "14px" }}>
                  {[["現行犯", ACCENT.chipActive], ["指名手配分", ACCENT.button]].map(([mode, bg]) => (
                    <button
                      key={mode}
                      onClick={() => setInputMode(mode)}
                      style={{
                        border: `1px solid ${inputMode === mode ? ACCENT.chipActive : ACCENT.border}`,
                        borderRadius: "8px",
                        padding: "8px 12px",
                        background: inputMode === mode ? bg : ACCENT.panel2,
                        color: ACCENT.text,
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: 700,
                      }}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <CrimeChipSection
                  crimes={CRIMES}
                  onAddCrime={addCrime}
                  chipCategoryFilter={chipCategoryFilter}
                  chipSearchText={chipSearchText}
                  setChipCategoryFilter={setChipCategoryFilter}
                  setChipSearchText={setChipSearchText}
                  categories={categories}
                />
              </SectionCard>

              <div style={{ display: "grid", gap: "20px" }}>
                <SectionCard title="計算設定">
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      color: ACCENT.subtext2,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={firstOffense}
                      onChange={(e) => setFirstOffense(e.target.checked)}
                    />
                    初犯（全体半額）
                  </label>
                </SectionCard>

                <SectionCard title="結果">
                  <div style={{ display: "grid", gap: "10px" }}>
                    <div>
                      <div style={{ fontSize: "14px", color: ACCENT.subtext }}>小計</div>
                      <div style={{ fontSize: "24px", fontWeight: "bold", color: ACCENT.text }}>
                        {formatYen(subtotal)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: "14px", color: ACCENT.subtext }}>合計</div>
                      <div style={{ fontSize: "24px", fontWeight: "bold", color: ACCENT.text }}>
                        {formatYen(total)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: "14px", color: ACCENT.subtext }}>最長プリズン</div>
                      <div style={{ fontSize: "18px", color: ACCENT.text }}>
                        {maxPrisonRow.calcPrisonLabel}
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </div>
            </div>

          </>
        )}

        {activeTab === "list" && (
          <SectionCard title="罪状一覧">
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="刑法名・カテゴリ・備考で検索"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  padding: "10px 12px",
                  border: `1px solid ${ACCENT.border}`,
                  borderRadius: "10px",
                  minWidth: "260px",
                  background: ACCENT.input,
                  color: ACCENT.text,
                }}
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{
                  padding: "10px 12px",
                  border: `1px solid ${ACCENT.border}`,
                  borderRadius: "10px",
                  background: ACCENT.input,
                  color: ACCENT.text,
                }}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ overflowX: "hidden", maxHeight: "700px", overflowY: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                  tableLayout: "fixed",
                }}
              >
                <thead style={{ position: "sticky", top: 0, background: ACCENT.panel3, zIndex: 1 }}>
                  <tr>
                    <th style={{ width: "18%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}>
                      刑法名
                    </th>
                    <th style={{ width: "10%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}>
                      カテゴリ
                    </th>
                    <th style={{ width: "16%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}>
                      罰金額
                    </th>
                    <th style={{ width: "10%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}>
                      プリズン時間
                    </th>
                    <th style={{ width: "8%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}>
                      白市民パス
                    </th>
                    <th style={{ width: "9%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}>
                      ガンライセンス
                    </th>
                    <th style={{ width: "21%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}>
                      備考
                    </th>
                    <th style={{ width: "8%", padding: "12px 10px", textAlign: "left", borderBottom: `1px solid ${ACCENT.border}`, whiteSpace: "nowrap" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredListCrimes.map((crime) => (
                    <tr key={crime.name}>
                      <td
                        style={{
                          padding: "12px 10px",
                          borderBottom: `1px solid ${ACCENT.border}`,
                          verticalAlign: "top",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                        title={crime.name}
                      >
                        {crime.name}
                      </td>
                      <td style={{ padding: "12px 10px", borderBottom: `1px solid ${ACCENT.border}`, verticalAlign: "top" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 8px",
                              borderRadius: "8px",
                            background: CATEGORY_COLORS[crime.category] || ACCENT.chip,
                            color: getTextColor(crime.category),
                            border: `1px solid ${CATEGORY_COLORS[crime.category] || ACCENT.border}`,
                            fontSize: "11px",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {crime.category}
                        </span>
                      </td>
                      <td style={{ padding: "12px 10px", borderBottom: `1px solid ${ACCENT.border}`, verticalAlign: "top" }}>
                        {getFineDisplay(crime)}
                      </td>
                      <td
                        style={{
                          padding: "12px 10px",
                          borderBottom: `1px solid ${ACCENT.border}`,
                          verticalAlign: "top",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {getPrisonDisplay(crime)}
                      </td>
                      <td style={{ padding: "12px 10px", borderBottom: `1px solid ${ACCENT.border}`, verticalAlign: "top" }}>
                        {formatBool(crime.revokeWhitePass)}
                      </td>
                      <td style={{ padding: "12px 10px", borderBottom: `1px solid ${ACCENT.border}`, verticalAlign: "top" }}>
                        {formatBool(crime.revokeGunLicense)}
                      </td>
                      <td
                        style={{
                          padding: "12px 10px",
                          borderBottom: `1px solid ${ACCENT.border}`,
                          verticalAlign: "top",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {crime.note || "-"}
                      </td>
                      <td style={{ padding: "12px 10px", borderBottom: `1px solid ${ACCENT.border}`, verticalAlign: "top" }}>
                        <button
                          onClick={() => addCrime(crime)}
                          style={{
                            border: "none",
                            background: ACCENT.button,
                            color: "#fff",
                            padding: "8px 10px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                            fontWeight: 700,
                            fontSize: "12px",
                          }}
                        >
                          追加
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        )}

        {activeTab === "info" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "20px",
              alignItems: "start",
            }}
          >
            <SectionCard title="押収品一覧">
              <ul style={{ margin: 0, paddingLeft: "20px", lineHeight: 1.8, textAlign: "left" }}>
                {SEIZURE_ITEMS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard title="特別ルール">
              <ul style={{ margin: 0, paddingLeft: "20px", lineHeight: 1.8, textAlign: "left" }}>
                {SPECIAL_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
}