import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BedDouble, Calendar, Home, Sparkles, Users } from "lucide-react";
import api from "../api/client";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BhadaMap from "../components/BhadaMap";
import CulturalGallerySection from "../components/CulturalGallerySection";
import VisitorChatWidget from "../components/VisitorChatWidget";

const FALLBACK_CULTURE = [
  {
    id: 1,
    category: "dance",
    season_or_occasion: "Dashain & Courtyard Nights",
    title: "Sakhiya Naach",
    description:
      "Young women form concentric circles singing ancestral verses of Krishna while elders keep tempo on the Madal.",
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    category: "dance",
    season_or_occasion: "Evening Courtyards",
    title: "Jhumra Naach",
    description:
      "A lyrical evening dance welcoming honored guests into the village courtyard with call-and-response folk songs.",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    category: "cuisine",
    season_or_occasion: "Organic Village Kitchen",
    title: "Dhikri & Ghonghi Feast",
    description:
      "Steamed rice-flour dumplings served with spiced local delicacies, garden greens, and earthen-pot hospitality.",
    image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80",
  },
];

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [members, setMembers] = useState([]);
  const [homestays, setHomestays] = useState([]);
  const [notices, setNotices] = useState([]);
  const [culture, setCulture] = useState(FALLBACK_CULTURE);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    api.get("/profile/").then((r) => setProfile(r.data)).catch(() => {});
    api
      .get("/members/")
      .then((r) => setMembers(Array.isArray(r.data) ? r.data : r.data?.results || []))
      .catch(() => {});
    api
      .get("/homestays/")
      .then((r) => setHomestays(Array.isArray(r.data) ? r.data : r.data?.results || []))
      .catch(() => {});
    api
      .get("/notices/")
      .then((r) => setNotices(Array.isArray(r.data) ? r.data : r.data?.results || []))
      .catch(() => {});
    api
      .get("/culture/")
      .then((r) => {
        const list = Array.isArray(r.data) ? r.data : r.data?.results || [];
        if (list.length) setCulture(list.slice(0, 3));
      })
      .catch(() => {});
    api
      .get("/gallery/")
      .then((r) => setGalleryPhotos(Array.isArray(r.data) ? r.data : r.data?.results || []))
      .catch(() => {});
  }, []);

  const topNotice = notices[0];

  return (
    <div className="min-h-screen bg-[#FAF5EC] text-[#14281D]">
      <Navbar onOpenChat={() => setChatOpen(true)} />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#14281D] text-[#FAF5EC]">
        <img
          src={
            profile?.hero_image ||
            "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1400&q=80"
          }
          alt="Tharu Homestay Bhada Gau"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <span className="inline-block rounded-full bg-[#B45309] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
            Dhangadhi-16 · Kailali
          </span>
          <h1 className="mt-4 max-w-xl font-serif-editorial text-3xl font-bold leading-tight sm:text-5xl">
            Hand-Plastered Mud Homes &amp; Living Tharu Hospitality
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#FAF5EC]/85 sm:text-base">
            {profile?.about ||
              "Welcome to Bhada Gau, a community-managed Dangaura Tharu village sanctuary offering traditional courtyard stays, ancestral dances, and organic cuisine."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#92400E]"
            >
              Inquire &amp; Book Stay
            </button>
            <Link
              to="/culture"
              className="rounded-xl border border-[#FAF5EC]/40 bg-[#14281D]/60 px-5 py-2.5 text-sm font-medium text-[#FAF5EC] backdrop-blur-sm transition hover:bg-[#14281D]"
            >
              View Culture Archive
            </Link>
          </div>
        </div>
      </section>

      {/* Notice Strip & All Notices */}
      <section id="notices" className="border-b border-[#14281D]/10 bg-[#F3EAD8] px-4 py-4">
        <div className="mx-auto max-w-6xl space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 rounded-md bg-[#B45309] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Notice
            </span>
            <div>
              <p className="text-xs font-semibold text-[#14281D] sm:text-sm">
                {topNotice ? topNotice.title : "Maghi Mahotsav Cultural Program & Homestay Bookings Open"}
              </p>
              <p className="text-xs text-[#5C5346]">
                {topNotice
                  ? topNotice.summary
                  : "Join evening Sakhiya & Jhumra performances and traditional Tharu feasts in Bhada Gau."}
              </p>
            </div>
          </div>
          {notices.length > 1 && (
            <div className="grid gap-2 pt-1 sm:grid-cols-2">
              {notices.slice(1, 5).map((n) => (
                <div key={n.id} className="rounded-xl border border-[#14281D]/10 bg-[#FAF5EC] px-3.5 py-2 text-xs">
                  <p className="font-semibold text-[#14281D]">{n.title}</p>
                  <p className="mt-0.5 text-[#5C5346]">{n.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Community Stats & Host Cottages */}
      <section id="homestays" className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#B45309]">Community Heritage</p>
        <h2 className="mt-1 font-serif-editorial text-2xl font-bold sm:text-3xl">
          Nineteen Families Preserving Kailali&apos;s Tharu Craft
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C5346]">
          Every stay directly supports local Tharu households, women&apos;s cultural groups, and sustainable rural tourism in Ward 16.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#14281D]/10 bg-white p-5 shadow-xs">
            <Home size={20} className="text-[#B45309]" />
            <p className="mt-3 font-serif-editorial text-2xl font-bold">{homestays.length || 19}</p>
            <p className="text-xs font-semibold text-[#14281D]">Host Cottages</p>
            <p className="mt-1 text-xs text-[#5C5346]">Hand-plastered earthen homes with private guest rooms.</p>
          </div>
          <div className="rounded-2xl border border-[#14281D]/10 bg-white p-5 shadow-xs">
            <Sparkles size={20} className="text-[#B45309]" />
            <p className="mt-3 font-serif-editorial text-2xl font-bold">100%</p>
            <p className="text-xs font-semibold text-[#14281D]">Village Managed</p>
            <p className="text-xs text-[#5C5346]">Operated by the Bhada Gau Homestay Management Committee.</p>
          </div>
          <div className="rounded-2xl border border-[#14281D]/10 bg-white p-5 shadow-xs">
            <Calendar size={20} className="text-[#B45309]" />
            <p className="mt-3 font-serif-editorial text-2xl font-bold">2067 BS</p>
            <p className="text-xs font-semibold text-[#14281D]">Established</p>
            <p className="mt-1 text-xs text-[#5C5346]">Over a decade of welcoming domestic and international guests.</p>
          </div>
        </div>

        {/* Dynamic Host Family Cottages */}
        {homestays.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
              <BedDouble size={16} /> Village Host Cottages
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {homestays.map((h) => (
                <article
                  key={h.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#14281D]/10 bg-white shadow-xs"
                >
                  <div>
                    {h.photo && <img src={h.photo} alt={h.host_name} className="h-44 w-full object-cover" />}
                    <div className="p-5">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#FAF5EC] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#B45309]">
                          {h.house_number}
                        </span>
                        <span className="text-xs font-bold text-[#14281D]">NPR {h.nightly_rate_npr} / night</span>
                      </div>
                      <h3 className="mt-2 font-serif-editorial text-lg font-bold">{h.host_name}</h3>
                      <p className="mt-1 text-xs text-[#5C5346]">
                        {h.rooms_count} Rooms · Up to {h.capacity_guests} Guests
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#3D372E]">{h.amenities}</p>
                    </div>
                  </div>
                  <div className="border-t border-[#14281D]/10 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => setChatOpen(true)}
                      className="w-full rounded-xl bg-[#14281D] py-2 text-xs font-semibold text-[#FAF5EC] transition hover:bg-[#1E3B2B]"
                    >
                      Ask Host About {h.house_number}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 1. Living Traditions */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#B45309]">Living Traditions</p>
            <h2 className="mt-1 font-serif-editorial text-2xl font-bold sm:text-3xl">
              Rhythms &amp; Flavors of Bhada Gau
            </h2>
          </div>
          <Link
            to="/culture"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#14281D]/20 bg-white px-4 py-2 text-xs font-semibold text-[#14281D] transition hover:border-[#B45309] hover:text-[#B45309]"
          >
            Open Full Archive <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {culture.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#14281D]/10 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {item.image && <img src={item.image} alt={item.title} className="h-48 w-full object-cover" />}
              <div className="p-5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                  {item.season_or_occasion || item.category}
                </span>
                <h3 className="mt-1 font-serif-editorial text-lg font-bold">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C5346]">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 2. Management Committee */}
      {members.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
            <Users size={15} /> Management Committee
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {members.map((m) => (
              <div key={m.id} className="rounded-2xl border border-[#14281D]/10 bg-white p-4">
                {m.photo && <img src={m.photo} alt={m.name} className="mb-3 h-36 w-full rounded-xl object-cover" />}
                <p className="font-serif-editorial text-base font-bold">{m.name}</p>
                <p className="text-xs font-medium text-[#B45309]">{m.role}</p>
                {m.bio && <p className="mt-1.5 text-xs text-[#5C5346]">{m.bio}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Year-Grouped Slideable Image Gallery */}
      <CulturalGallerySection photos={galleryPhotos} />

      {/* Leaflet Street Map Section */}
      <section id="map" className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#B45309]">Find Your Way</p>
        <h2 className="mt-1 font-serif-editorial text-2xl font-bold sm:text-3xl">
          {profile?.address || "Dhangadhi-16, Kailali"}
        </h2>
        <p className="mt-2 mb-5 max-w-xl text-sm text-[#5C5346]">
          Located ~17 km east of Dhangadhi Bazaar via Behadababa road. Tap below for turn-by-turn street navigation.
        </p>
        <BhadaMap
          lat={Number(profile?.latitude || 28.70451)}
          lng={Number(profile?.longitude || 80.73682)}
          title={profile?.name || "Tharu Homestay Bhada Gau"}
        />
      </section>

      <Footer onOpenChat={() => setChatOpen(true)} />
      <VisitorChatWidget isOpen={chatOpen} setIsOpen={setChatOpen} />
    </div>
  );
}
