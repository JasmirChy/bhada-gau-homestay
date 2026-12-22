import { useEffect, useState } from "react";
import api from "../api/client";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import VisitorChatWidget from "../components/VisitorChatWidget";

const DEFAULT_ENTRIES = [
  {
    id: 1,
    category: "dance",
    season_or_occasion: "Dashain & Maghi",
    title: "Sakhiya Naach",
    description:
      "Young women form concentric circles singing ancestral verses of Krishna and seasonal abundance while male elders keep tempo on the Madal.",
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    category: "dance",
    season_or_occasion: "Evening Courtyards",
    title: "Jhumra Naach",
    description:
      "A lyrical evening dance welcoming honored guests into the village courtyard, pairing synchronized footwork with call-and-response folk songs.",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    category: "craft",
    season_or_occasion: "Percussion",
    title: "Madal & Jhanj",
    description:
      "The double-headed hollowed-wood Madal tuned with black khari paste anchors every Tharu rhythm, accented by hand-cast brass Jhanj cymbals.",
    image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    category: "craft",
    season_or_occasion: "Handwoven",
    title: "Choli, Lehenga & Suthiya",
    description:
      "Pleated white cotton skirts paired with mirror-and-thread embroidered choli, silver Suthiya neck rings, and coin-strung Mangauri headbands.",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    category: "cuisine",
    season_or_occasion: "Harvest Delicacy",
    title: "Dhikri, Ghonghi & Anadi Rice",
    description:
      "Steamed rice-flour Dhikri served with spicy river-snail curry, roasted flaxseed chutney, and sticky Anadi rice.",
    image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80",
  },
];

const FILTERS = [
  { key: "all", label: "All Entries" },
  { key: "dance", label: "Dances" },
  { key: "craft", label: "Instruments & Attire" },
  { key: "cuisine", label: "Tharu Cuisine" },
  { key: "festival", label: "Festivals" },
];

export default function CulturePage() {
  const [entries, setEntries] = useState(DEFAULT_ENTRIES);
  const [activeFilter, setActiveFilter] = useState("all");
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    api
      .get("/culture/")
      .then((r) => {
        if (r.data?.length) setEntries(r.data);
      })
      .catch(() => {});
  }, []);

  const filtered = activeFilter === "all" ? entries : entries.filter((e) => e.category === activeFilter);

  return (
    <div className="min-h-screen bg-[#FAF5EC] text-[#14281D]">
      <Navbar onOpenChat={() => setChatOpen(true)} />

      <main className="mx-auto max-w-5xl px-4 py-10">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#B45309]">Living Heritage Archive</p>
        <h1 className="mt-1 font-serif-editorial text-3xl font-bold leading-tight sm:text-4xl">
          Tharu Dances, Instruments &amp; Village Traditions
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C5346]">
          An editorial field guide to the performances, hand-crafted instruments, ceremonial attire, seasonal calendar, and courtyard etiquette practiced in Bhada Gau.
        </p>

        {/* Filter Pills */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setActiveFilter(f.key)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeFilter === f.key
                  ? "bg-[#B45309] text-white shadow-xs"
                  : "border border-[#14281D]/15 bg-white text-[#14281D] hover:border-[#B45309]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Culture Cards */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#14281D]/10 bg-white shadow-xs"
            >
              {item.image && <img src={item.image} alt={item.title} className="h-56 w-full object-cover" />}
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                    {item.category}
                  </span>
                  {item.season_or_occasion && (
                    <span className="rounded-full border border-[#14281D]/15 px-2.5 py-0.5 text-[10px] font-medium text-[#5C5346]">
                      {item.season_or_occasion}
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 font-serif-editorial text-xl font-bold">{item.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#5C5346] sm:text-sm">{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Seasonal Calendar & Guest Etiquette Cards (from Stitch Screen 1) */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#14281D]/10 bg-white p-6">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">Seasonal Calendar</p>
            <h3 className="mt-1 font-serif-editorial text-xl font-bold">Annual Festival Cycle</h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#3D372E]">
              <li>
                <strong>Maghi (January):</strong> Tharu New Year, Dhikri feast &amp; community assembly.
              </li>
              <li>
                <strong>Hori / Phaguwa (March):</strong> Spring folk songs &amp; courtyard celebrations.
              </li>
              <li>
                <strong>Atwari (Aug/Sept):</strong> Sun-worship fast &amp; traditional roti breads.
              </li>
              <li>
                <strong>Dashain (October):</strong> Month-long Sakhiya &amp; Jhumra evenings.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#14281D]/15 bg-[#E3EFE6] p-6">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#14281D]">Village Etiquette</p>
            <h3 className="mt-1 font-serif-editorial text-xl font-bold">Guest Guidelines</h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#14281D]/85">
              <li>Greet elders warmly with &ldquo;Ram-Ram&rdquo;.</li>
              <li>Remove footwear before entering mud-plastered sleeping rooms or sacred Deurahi hearths.</li>
              <li>Ask permission before photographing dancers or family elders.</li>
            </ul>
          </div>
        </div>
      </main>

      <Footer onOpenChat={() => setChatOpen(true)} />
      <VisitorChatWidget isOpen={chatOpen} setIsOpen={setChatOpen} />
    </div>
  );
}
