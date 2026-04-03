import { useMemo, useState } from "react";

const CATEGORY_COLORS = {
  犯罪: { bg: "#fce7f3", text: "#9d174d", border: "#f9a8d4" },
  重犯罪: { bg: "#dcfce7", text: "#166534", border: "#86efac" },
  強盗: { bg: "#ffedd5", text: "#9a3412", border: "#fdba74" },
  準重強盗: { bg: "#dbeafe", text: "#1d4ed8", border: "#93c5fd" },
  中強盗: { bg: "#fee2e2", text: "#b91c1c", border: "#fca5a5" },
  重強盗: { bg: "#ede9fe", text: "#6d28d9", border: "#c4b5fd" },
  軽犯罪その他: { bg: "#fef3c7", text: "#92400e", border: "#fcd34d" },
  国家転覆: { bg: "#e5e7eb", text: "#111827", border: "#9ca3af" },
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
  "初犯は全体罰金額を最後に半額にする",
  "未遂は該当罪状ごとに半額にする",
  "求刑は最も重い罪の収監時間を対象とし、重複しない",
  "同じ罪状で罰金を重複して徴収してはならない",
  "共犯罪は主犯と同じ金額・時間を手入力で処理する",
  "最低額の罪状は、入力額が最低額未満でも最低額を適用する",
];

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

function getCategoryStyle(category) {
  return CATEGORY_COLORS[category] || {
    bg: "#f3f4f6",
    text: "#111827",
    border: "#d1d5db",
  };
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
        border: "none",
        padding: "10px 16px",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: "bold",
        background: active ? "#111827" : "#e5e7eb",
        color: active ? "#fff" : "#111827",
      }}
    >
      {children}
    </button>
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
      const hitSearch = !keyword || crime.name.toLowerCase().includes(keyword);
      return hitCategory && hitSearch;
    });
  }, [crimes, chipCategoryFilter, chipSearchText]);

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
            padding: "8px 10px",
            border: "1px solid #d1d5db",
            borderRadius: "10px",
            fontSize: "13px",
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
            padding: "8px 10px",
            border: "1px solid #d1d5db",
            borderRadius: "10px",
            minWidth: "220px",
            fontSize: "13px",
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px",
        }}
      >
        {filteredCrimes.map((crime) => {
          const color = getCategoryStyle(crime.category);
          return (
            <button
              key={crime.name}
              onClick={() => onAddCrime(crime)}
              title={`${crime.category} / ${crime.name}`}
              style={{
                border: `1px solid ${color.border}`,
                background: color.bg,
                color: color.text,
                borderRadius: "999px",
                padding: "5px 9px",
                cursor: "pointer",
                fontSize: "12px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {crime.name}
            </button>
          );
        })}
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
  const [selected, setSelected] = useState([]);

  const categories = useMemo(
    () => ["すべて", ...new Set(CRIMES.map((crime) => crime.category))],
    []
  );

  const filteredCrimes = useMemo(() => {
    return CRIMES.filter((crime) => {
      const hitCategory =
        categoryFilter === "すべて" || crime.category === categoryFilter;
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

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f4f6",
        padding: "20px",
        fontFamily: "sans-serif",
        color: "#111827",
      }}
    >
      <div style={{ maxWidth: "1600px", margin: "0 auto" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
            marginBottom: "20px",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "34px" }}>ストグラ警察 罰金計算サイト</h1>
          <p style={{ marginTop: "8px", color: "#6b7280" }}>
            計算・罪状確認・補足情報をタブで切り替え
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <TabButton active={activeTab === "calculator"} onClick={() => setActiveTab("calculator")}>
            計算
          </TabButton>
          <TabButton active={activeTab === "list"} onClick={() => setActiveTab("list")}>
            罪状一覧
          </TabButton>
          <TabButton active={activeTab === "info"} onClick={() => setActiveTab("info")}>
            補足
          </TabButton>
        </div>

        {activeTab === "calculator" && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.1fr 0.9fr",
                gap: "20px",
                alignItems: "start",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  background: "#fff",
                  borderRadius: "16px",
                  padding: "20px",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                }}
              >
                <h2 style={{ marginTop: 0, marginBottom: "12px" }}>罪状追加</h2>
                <CrimeChipSection
                  crimes={CRIMES}
                  onAddCrime={addCrime}
                  chipCategoryFilter={chipCategoryFilter}
                  chipSearchText={chipSearchText}
                  setChipCategoryFilter={setChipCategoryFilter}
                  setChipSearchText={setChipSearchText}
                  categories={categories}
                />
              </div>

              <div style={{ display: "grid", gap: "20px" }}>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: "16px",
                    padding: "20px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                  }}
                >
                  <h2 style={{ marginTop: 0 }}>計算設定</h2>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="checkbox"
                      checked={firstOffense}
                      onChange={(e) => setFirstOffense(e.target.checked)}
                    />
                    初犯（最後に全体半額）
                  </label>
                </div>

                <div
                  style={{
                    background: "#fff",
                    borderRadius: "16px",
                    padding: "20px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                  }}
                >
                  <h2 style={{ marginTop: 0 }}>結果</h2>
                  <p>小計: {formatYen(subtotal)}</p>
                  <p style={{ fontWeight: "bold", fontSize: "22px" }}>合計: {formatYen(total)}</p>
                  <p>
                    最長プリズン: {maxPrisonRow.calcPrisonLabel}
                    {maxPrisonRow.name !== "-" ? `（${maxPrisonRow.name}）` : ""}
                  </p>
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "20px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>選択中の罪状</h2>

              {selected.length === 0 ? (
                <p style={{ color: "#6b7280" }}>まだ罪状が追加されていません。</p>
              ) : (
                <div style={{ display: "grid", gap: "14px" }}>
                  {computedRows.map((item) => {
                    const color = getCategoryStyle(item.category);

                    return (
                      <div
                        key={item.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: "14px",
                          padding: "16px",
                          background: "#fafafa",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "12px",
                            alignItems: "start",
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
                              <strong>{item.name}</strong>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "4px 8px",
                                  borderRadius: "999px",
                                  background: color.bg,
                                  color: color.text,
                                  border: `1px solid ${color.border}`,
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                }}
                              >
                                {item.category}
                              </span>
                            </div>

                            <div style={{ color: "#4b5563", marginBottom: "10px", fontSize: "14px" }}>
                              罰金表示: {getFineDisplay(item)} / プリズン表示: {getPrisonDisplay(item)}
                            </div>

                            {(item.fineType === "range" ||
                              item.fineType === "minimum" ||
                              item.fineType === "same_as_master") && (
                              <div style={{ marginBottom: "10px" }}>
                                <label style={{ display: "block", marginBottom: "6px" }}>罰金額入力</label>
                                <input
                                  type="number"
                                  value={item.manualFine}
                                  onChange={(e) => updateSelected(item.id, "manualFine", e.target.value)}
                                  style={{
                                    padding: "8px 10px",
                                    borderRadius: "8px",
                                    border: "1px solid #d1d5db",
                                    width: "220px",
                                  }}
                                />
                                {item.fineType === "minimum" && (
                                  <div style={{ color: "#b45309", fontSize: "12px", marginTop: "4px" }}>
                                    最低額: {formatYen(item.fineMin)}
                                  </div>
                                )}
                              </div>
                            )}

                            {item.fineType === "tiered" && (
                              <div style={{ marginBottom: "10px" }}>
                                <label style={{ display: "block", marginBottom: "6px" }}>個数入力</label>
                                <input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) => updateSelected(item.id, "quantity", e.target.value)}
                                  style={{
                                    padding: "8px 10px",
                                    borderRadius: "8px",
                                    border: "1px solid #d1d5db",
                                    width: "160px",
                                  }}
                                />
                                <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
                                  {item.fineTiers.map((tier) => tier.label).join(" / ")}
                                </div>
                              </div>
                            )}

                            {item.prisonType === "range" && (
                              <div style={{ marginBottom: "10px" }}>
                                <label style={{ display: "block", marginBottom: "6px" }}>プリズン時間入力（分）</label>
                                <input
                                  type="number"
                                  value={item.prisonManual}
                                  onChange={(e) => updateSelected(item.id, "prisonManual", e.target.value)}
                                  style={{
                                    padding: "8px 10px",
                                    borderRadius: "8px",
                                    border: "1px solid #d1d5db",
                                    width: "160px",
                                  }}
                                />
                              </div>
                            )}

                            {item.prisonType === "same_as_master" && (
                              <div style={{ marginBottom: "10px" }}>
                                <label style={{ display: "block", marginBottom: "6px" }}>プリズン時間入力（主犯と同じ）</label>
                                <input
                                  type="number"
                                  value={item.prisonManual}
                                  onChange={(e) => updateSelected(item.id, "prisonManual", e.target.value)}
                                  style={{
                                    padding: "8px 10px",
                                    borderRadius: "8px",
                                    border: "1px solid #d1d5db",
                                    width: "160px",
                                  }}
                                />
                              </div>
                            )}

                            {item.attemptAllowed && (
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                                <input
                                  type="checkbox"
                                  checked={item.attemptChecked}
                                  onChange={(e) => updateSelected(item.id, "attemptChecked", e.target.checked)}
                                />
                                未遂（この罪状の罰金を半額）
                              </label>
                            )}

                            <div style={{ fontSize: "14px", color: "#374151" }}>
                              計算後罰金: <strong>{formatYen(item.calcFine)}</strong>
                              {" / "}
                              プリズン: <strong>{item.calcPrisonLabel}</strong>
                            </div>
                          </div>

                          <button
                            onClick={() => removeSelected(item.id)}
                            style={{
                              border: "none",
                              background: "#ef4444",
                              color: "#fff",
                              borderRadius: "8px",
                              padding: "8px 12px",
                              cursor: "pointer",
                            }}
                          >
                            削除
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "list" && (
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "20px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
            }}
          >
            <h2 style={{ marginTop: 0 }}>罪状一覧</h2>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginBottom: "16px",
              }}
            >
              <input
                type="text"
                placeholder="刑法名・カテゴリ・備考で検索"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  padding: "10px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "10px",
                  minWidth: "260px",
                }}
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{
                  padding: "10px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "10px",
                }}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ overflowX: "auto", maxHeight: "700px", overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <thead style={{ position: "sticky", top: 0, background: "#f9fafb", zIndex: 1 }}>
                  <tr>
                    {["刑法名", "カテゴリ", "罰金額", "プリズン時間", "白市民パス", "ガンライセンス", "備考", ""].map((head) => (
                      <th
                        key={head}
                        style={{
                          padding: "12px 10px",
                          textAlign: "left",
                          borderBottom: "1px solid #e5e7eb",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCrimes.map((crime) => {
                    const color = getCategoryStyle(crime.category);
                    return (
                      <tr key={crime.name}>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" }}>
                          {crime.name}
                        </td>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "4px 8px",
                              borderRadius: "999px",
                              background: color.bg,
                              color: color.text,
                              border: `1px solid ${color.border}`,
                              fontSize: "12px",
                              fontWeight: "bold",
                            }}
                          >
                            {crime.category}
                          </span>
                        </td>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" }}>
                          {getFineDisplay(crime)}
                        </td>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" }}>
                          {getPrisonDisplay(crime)}
                        </td>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" }}>
                          {formatBool(crime.revokeWhitePass)}
                        </td>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" }}>
                          {formatBool(crime.revokeGunLicense)}
                        </td>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top", minWidth: "260px" }}>
                          {crime.note || "-"}
                        </td>
                        <td style={{ padding: "12px 10px", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" }}>
                          <button
                            onClick={() => addCrime(crime)}
                            style={{
                              border: "none",
                              background: "#111827",
                              color: "#fff",
                              padding: "8px 12px",
                              borderRadius: "8px",
                              cursor: "pointer",
                              whiteSpace: "nowrap",
                            }}
                          >
                            追加
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "info" && (
          <div style={{ display: "grid", gap: "20px" }}>
            <div
              style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "20px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>押収品一覧</h2>
              <ul style={{ margin: 0, paddingLeft: "20px", lineHeight: 1.8 }}>
                {SEIZURE_ITEMS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div
              style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "20px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>特別ルール</h2>
              <ul style={{ margin: 0, paddingLeft: "20px", lineHeight: 1.8 }}>
                {SPECIAL_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}