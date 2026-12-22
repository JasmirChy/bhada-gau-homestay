import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Edit3, LogOut, Plus, Send, Trash2, X } from "lucide-react";
import api from "../api/client";

function Field({ label, hint, children }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#14281D]">{label}</label>
        {hint && <span className="text-[11px] text-[#5C5346]">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function formatApiError(err, fallback) {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data === "string") return data;
  if (data.detail) return String(data.detail);
  try {
    return Object.entries(data)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : JSON.stringify(v)}`)
      .join(" | ");
  } catch {
    return fallback;
  }
}

const CURRENT_YEAR = new Date().getFullYear();

const DEFAULT_HOMESTAY_FORM = {
  house_number: "",
  host_name: "",
  rooms_count: 2,
  capacity_guests: 4,
  nightly_rate_npr: 1500,
  amenities: "Traditional mud-plastered room, organic Tharu meals, courtyard access",
  is_available: true,
  photo: null,
};

const DEFAULT_MEMBER_FORM = { name: "", role: "", bio: "", is_active: true, photo: null };
const DEFAULT_NOTICE_FORM = { title: "", summary: "", event_date: "", is_pinned: true };
const DEFAULT_CULTURE_FORM = {
  title: "",
  category: "dance",
  season_or_occasion: "",
  description: "",
  image: null,
};
const DEFAULT_GALLERY_FORM = {
  title: "",
  year: CURRENT_YEAR,
  category: "dance",
  caption: "",
  image: null,
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState({
    name: "",
    about: "",
    address: "",
    latitude: "",
    longitude: "",
    phone: "",
  });
  const [heroFile, setHeroFile] = useState(null);

  const [members, setMembers] = useState([]);
  const [homestays, setHomestays] = useState([]);
  const [notices, setNotices] = useState([]);
  const [culture, setCulture] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeChatIdRef = useRef(activeChatId);
  activeChatIdRef.current = activeChatId;

  // Edit IDs (null = Create mode, number = Edit mode)
  const [editMemberId, setEditMemberId] = useState(null);
  const [editHomestayId, setEditHomestayId] = useState(null);
  const [editNoticeId, setEditNoticeId] = useState(null);
  const [editCultureId, setEditCultureId] = useState(null);
  const [editGalleryId, setEditGalleryId] = useState(null);

  const [memberForm, setMemberForm] = useState(DEFAULT_MEMBER_FORM);
  const [homestayForm, setHomestayForm] = useState(DEFAULT_HOMESTAY_FORM);
  const [noticeForm, setNoticeForm] = useState(DEFAULT_NOTICE_FORM);
  const [cultureForm, setCultureForm] = useState(DEFAULT_CULTURE_FORM);
  const [galleryForm, setGalleryForm] = useState(DEFAULT_GALLERY_FORM);

  const navigate = useNavigate();

  const flash = (msg) => {
    setErrorMsg("");
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3500);
  };

  const flashError = (msg) => {
    setStatusMsg("");
    setErrorMsg(msg);
  };

  const handleAuthRedirect = (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("bhada_admin_access");
      localStorage.removeItem("bhada_admin_refresh");
      navigate("/auth/admin", { replace: true });
      return true;
    }
    return false;
  };

  const loadAll = async () => {
    try {
      const [p, m, h, n, c, g, ch] = await Promise.all([
        api.get("/profile/"),
        api.get("/members/"),
        api.get("/homestays/"),
        api.get("/notices/"),
        api.get("/culture/"),
        api.get("/gallery/").catch(() => ({ data: [] })),
        api.get("/admin/chats/"),
      ]);
      setProfile(p.data || {});
      setMembers(Array.isArray(m.data) ? m.data : m.data?.results || []);
      setHomestays(Array.isArray(h.data) ? h.data : h.data?.results || []);
      setNotices(Array.isArray(n.data) ? n.data : n.data?.results || []);
      setCulture(Array.isArray(c.data) ? c.data : c.data?.results || []);
      setGallery(Array.isArray(g.data) ? g.data : g.data?.results || []);
      const chatList = Array.isArray(ch.data) ? ch.data : ch.data?.results || [];
      setChats(chatList);
      if (!activeChatIdRef.current && chatList.length) {
        setActiveChatId(chatList[0].id);
      }
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Failed to load admin console data."));
      }
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Poll visitor chats every 8 seconds when on Chats tab
  useEffect(() => {
    if (tab !== "chats") return;
    const timer = setInterval(() => {
      api
        .get("/admin/chats/")
        .then((r) => {
          const list = Array.isArray(r.data) ? r.data : r.data?.results || [];
          setChats(list);
        })
        .catch(() => {});
    }, 8000);
    return () => clearInterval(timer);
  }, [tab]);

  const galleryByYear = useMemo(() => {
    const map = new Map();
    for (const item of gallery) {
      const yr = Number(item.year) || CURRENT_YEAR;
      if (!map.has(yr)) map.set(yr, []);
      map.get(yr).push(item);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [gallery]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", (profile.name || "").trim());
      fd.append("about", (profile.about || "").trim());
      fd.append("address", (profile.address || "").trim());
      fd.append("latitude", String(profile.latitude || "28.704510").trim());
      fd.append("longitude", String(profile.longitude || "80.736820").trim());
      fd.append("phone", (profile.phone || "").trim());
      if (heroFile) fd.append("hero_image", heroFile);

      await api.patch("/profile/", fd);
      setHeroFile(null);
      flash("Organization profile & hero banner updated.");
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Could not save organization profile."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitMember = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", memberForm.name.trim());
      fd.append("role", memberForm.role.trim());
      if (memberForm.bio?.trim()) fd.append("bio", memberForm.bio.trim());
      fd.append("is_active", memberForm.is_active ? "true" : "false");
      if (memberForm.photo) fd.append("photo", memberForm.photo);

      if (editMemberId) {
        await api.patch(`/members/${editMemberId}/`, fd);
        flash("Member updated.");
      } else {
        await api.post("/members/", fd);
        flash("Committee member added.");
      }
      setEditMemberId(null);
      setMemberForm(DEFAULT_MEMBER_FORM);
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Could not save committee member."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitHomestay = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("house_number", homestayForm.house_number.trim());
      fd.append("host_name", homestayForm.host_name.trim());
      fd.append("rooms_count", String(Number(homestayForm.rooms_count)));
      fd.append("capacity_guests", String(Number(homestayForm.capacity_guests)));
      fd.append("nightly_rate_npr", String(Number(homestayForm.nightly_rate_npr)));
      fd.append("amenities", (homestayForm.amenities || "").trim());
      fd.append("is_available", homestayForm.is_available ? "true" : "false");
      if (homestayForm.photo) fd.append("photo", homestayForm.photo);

      if (editHomestayId) {
        await api.patch(`/homestays/${editHomestayId}/`, fd);
        flash("Homestay cottage updated.");
      } else {
        await api.post("/homestays/", fd);
        flash("Homestay cottage added.");
      }
      setEditHomestayId(null);
      setHomestayForm(DEFAULT_HOMESTAY_FORM);
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Could not save homestay cottage."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitNotice = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: noticeForm.title.trim(),
        summary: noticeForm.summary.trim(),
        event_date: noticeForm.event_date || null,
        is_pinned: Boolean(noticeForm.is_pinned),
      };
      if (editNoticeId) {
        await api.patch(`/notices/${editNoticeId}/`, payload);
        flash("Notice updated.");
      } else {
        await api.post("/notices/", payload);
        flash("Notice published.");
      }
      setEditNoticeId(null);
      setNoticeForm(DEFAULT_NOTICE_FORM);
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Could not save notice."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitCulture = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", cultureForm.title.trim());
      fd.append("category", cultureForm.category);
      fd.append("season_or_occasion", (cultureForm.season_or_occasion || "").trim());
      fd.append("description", cultureForm.description.trim());
      if (cultureForm.image) fd.append("image", cultureForm.image);

      if (editCultureId) {
        await api.patch(`/culture/${editCultureId}/`, fd);
        flash("Culture entry updated.");
      } else {
        await api.post("/culture/", fd);
        flash("Culture showcase added.");
      }
      setEditCultureId(null);
      setCultureForm(DEFAULT_CULTURE_FORM);
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Could not save culture entry."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitGallery = async (e) => {
    e.preventDefault();
    if (!editGalleryId && !galleryForm.image) {
      flashError("Please choose a cultural photo to upload.");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", galleryForm.title.trim());
      fd.append("year", String(Number(galleryForm.year) || CURRENT_YEAR));
      fd.append("category", galleryForm.category);
      fd.append("caption", (galleryForm.caption || "").trim());
      if (galleryForm.image) fd.append("image", galleryForm.image);

      if (editGalleryId) {
        await api.patch(`/gallery/${editGalleryId}/`, fd);
        flash("Gallery photo updated.");
      } else {
        await api.post("/gallery/", fd);
        flash("Cultural photo added to gallery.");
      }
      setEditGalleryId(null);
      setGalleryForm(DEFAULT_GALLERY_FORM);
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Could not save gallery photo."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (url, label) => {
    setSubmitting(true);
    try {
      await api.delete(url);
      flash(`${label} deleted.`);
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, `Could not delete ${label.toLowerCase()}.`));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!activeChatId || !replyText.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/admin/chats/${activeChatId}/reply/`, { body: replyText.trim() });
      setReplyText("");
      await loadAll();
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        flashError(formatApiError(err, "Could not send reply."));
      }
    } finally {
      setSubmitting(false);
    }
  };
 
  const tabStripRef = useRef(null);

  const scrollTabs = (direction) => {
    const el = tabStripRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 240, behavior: "smooth" });
  };


  const logout = () => {
    localStorage.removeItem("bhada_admin_access");
    localStorage.removeItem("bhada_admin_refresh");
    navigate("/auth/admin", { replace: true });
  };

  const unreadThreadsCount = chats.filter((c) => c.last_sender === "visitor").length;
  const activeThread = chats.find((c) => c.id === activeChatId);

  return (
    <div className="min-h-screen bg-[#FAF5EC] text-[#14281D]">
      <header className="bg-[#14281D] px-4 py-4 text-[#FAF5EC]">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#F59E0B]">Bhada Gau Management</p>
            <h1 className="font-serif-editorial text-xl font-bold">Committee Admin Console</h1>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-medium hover:bg-white/20"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {statusMsg && (
          <div className="mb-4 rounded-xl bg-[#E3EFE6] px-4 py-2.5 text-xs font-semibold text-[#14281D]">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-800">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg("")} className="shrink-0 text-red-700 hover:text-red-950">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Navigation Tabs — Horizontal Scroll Strip */}
        <div className="relative mb-6 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollTabs(-1)}
            aria-label="Scroll tabs left"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#14281D]/15 bg-white text-sm font-bold text-[#14281D] shadow-xs transition hover:border-[#B45309] hover:text-[#B45309] sm:flex"
          >
            ‹
          </button>

          <div
            ref={tabStripRef}
            role="tablist"
            aria-label="Admin sections"
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}

            className="no-scrollbar flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto scroll-smooth pb-1 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {[
              ["profile", "Organization Info"],
              ["homestays", `Homestays (${homestays.length})`],
              ["members", `Members (${members.length})`],
              ["notices", `Notices (${notices.length})`],
              ["culture", `Culture & Dances (${culture.length})`],
              ["gallery", `Gallery (${gallery.length})`],
              ["chats", `Visitor Inbox (${chats.length})${unreadThreadsCount ? ` · ${unreadThreadsCount} new` : ""}`],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={(e) => {
                  setTab(key);
                  e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
                }}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                  tab === key
                    ? "bg-[#B45309] text-white"
                    : "border border-[#14281D]/15 bg-white text-[#14281D] hover:border-[#B45309]/50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollTabs(1)}
            aria-label="Scroll tabs right"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#14281D]/15 bg-white text-sm font-bold text-[#14281D] shadow-xs transition hover:border-[#B45309] hover:text-[#B45309] sm:flex"
          >
            ›
          </button>
        </div>

        {/* Tab 1: Organization Profile */}
        {tab === "profile" && (
          <form onSubmit={saveProfile} className="max-w-2xl space-y-4 rounded-2xl border border-[#14281D]/10 bg-white p-6">
            <h2 className="font-serif-editorial text-lg font-bold">Organization Details, Hero Banner &amp; Map Coordinates</h2>
            <Field label="Homestay Organization Name">
              <input
                type="text"
                placeholder="Tharu Homestay Bhada Gau"
                value={profile.name || ""}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
              />
            </Field>
            <Field label="About Description">
              <textarea
                rows={4}
                placeholder="About Bhada Gau Homestay..."
                value={profile.about || ""}
                onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
              />
            </Field>
            <Field label="Village Address">
              <input
                type="text"
                placeholder="Dhangadhi-16, Kailali"
                value={profile.address || ""}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Latitude" hint="e.g. 28.704510">
                <input
                  type="text"
                  placeholder="28.704510"
                  value={profile.latitude || ""}
                  onChange={(e) => setProfile({ ...profile, latitude: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
                />
              </Field>
              <Field label="Longitude" hint="e.g. 80.736820">
                <input
                  type="text"
                  placeholder="80.736820"
                  value={profile.longitude || ""}
                  onChange={(e) => setProfile({ ...profile, longitude: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
                />
              </Field>
            </div>
            <Field label="Contact Phone" hint="Optional">
              <input
                type="text"
                placeholder="+977-98XXXXXXXX"
                value={profile.phone || ""}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
              />
            </Field>
            <Field label="Homepage Hero Banner Image" hint="JPG / PNG / WebP">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setHeroFile(e.target.files?.[0] || null)}
                className="text-xs"
              />
            </Field>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}

        {/* Tab 2: Homestay Cottages */}
        {tab === "homestays" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={submitHomestay} className="space-y-3.5 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editHomestayId ? "Edit Host Cottage" : "Add Host Family Cottage"}
                </h2>
                {editHomestayId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditHomestayId(null);
                      setHomestayForm(DEFAULT_HOMESTAY_FORM);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Cottage Number" hint="e.g. Cottage #01">
                  <input
                    type="text"
                    placeholder="Cottage #01"
                    value={homestayForm.house_number}
                    onChange={(e) => setHomestayForm({ ...homestayForm, house_number: e.target.value })}
                    className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                    required
                  />
                </Field>
                <Field label="Host Family Name">
                  <input
                    type="text"
                    placeholder="Full name"
                    value={homestayForm.host_name}
                    onChange={(e) => setHomestayForm({ ...homestayForm, host_name: e.target.value })}
                    className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                    required
                  />
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Rooms">
                  <input
                    type="number"
                    min="1"
                    value={homestayForm.rooms_count}
                    onChange={(e) => setHomestayForm({ ...homestayForm, rooms_count: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                    required
                  />
                </Field>
                <Field label="Max Guests">
                  <input
                    type="number"
                    min="1"
                    value={homestayForm.capacity_guests}
                    onChange={(e) => setHomestayForm({ ...homestayForm, capacity_guests: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                    required
                  />
                </Field>
                <Field label="Rate (NPR / night)">
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={homestayForm.nightly_rate_npr}
                    onChange={(e) => setHomestayForm({ ...homestayForm, nightly_rate_npr: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                    required
                  />
                </Field>
              </div>
              <Field label="Amenities & Meals Included">
                <textarea
                  rows={2}
                  placeholder="Amenities & meals included..."
                  value={homestayForm.amenities}
                  onChange={(e) => setHomestayForm({ ...homestayForm, amenities: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                />
              </Field>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#14281D]">
                <input
                  type="checkbox"
                  checked={Boolean(homestayForm.is_available)}
                  onChange={(e) => setHomestayForm({ ...homestayForm, is_available: e.target.checked })}
                  className="rounded border-[#14281D]/30"
                />
                Available for guest bookings
              </label>
              <Field label="Cottage Photo" hint="Optional">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setHomestayForm({ ...homestayForm, photo: e.target.files?.[0] || null })}
                  className="text-xs"
                />
              </Field>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Plus size={16} /> {editHomestayId ? "Update Cottage" : "Save Cottage"}
              </button>
            </form>

            <div className="space-y-3">
              {homestays.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <p className="text-xs font-bold text-[#B45309]">
                      {h.house_number} · NPR {h.nightly_rate_npr}
                      {h.is_available === false ? " · Unavailable" : ""}
                    </p>
                    <p className="font-bold">{h.host_name}</p>
                    <p className="text-xs text-[#5C5346]">
                      {h.rooms_count} rooms · {h.capacity_guests} guests
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditHomestayId(h.id);
                        setHomestayForm({
                          house_number: h.house_number,
                          host_name: h.host_name,
                          rooms_count: h.rooms_count,
                          capacity_guests: h.capacity_guests,
                          nightly_rate_npr: h.nightly_rate_npr,
                          amenities: h.amenities,
                          is_available: h.is_available ?? true,
                          photo: null,
                        });
                      }}
                      className="rounded-lg p-2 text-[#14281D] hover:bg-[#FAF5EC]"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDelete(`/homestays/${h.id}/`, "Homestay cottage")}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Members */}
        {tab === "members" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={submitMember} className="space-y-3.5 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editMemberId ? "Edit Committee Member" : "Add Committee Member"}
                </h2>
                {editMemberId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditMemberId(null);
                      setMemberForm(DEFAULT_MEMBER_FORM);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <Field label="Full Name">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Committee Role" hint="e.g. Chairperson">
                <input
                  type="text"
                  placeholder="Chairperson, Cultural Coordinator"
                  value={memberForm.role}
                  onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Short Bio" hint="Optional">
                <textarea
                  rows={2}
                  placeholder="Short bio"
                  value={memberForm.bio}
                  onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                />
              </Field>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#14281D]">
                <input
                  type="checkbox"
                  checked={Boolean(memberForm.is_active)}
                  onChange={(e) => setMemberForm({ ...memberForm, is_active: e.target.checked })}
                  className="rounded border-[#14281D]/30"
                />
                Show on public committee list
              </label>
              <Field label="Member Photo" hint="Optional">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setMemberForm({ ...memberForm, photo: e.target.files?.[0] || null })}
                  className="text-xs"
                />
              </Field>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Plus size={16} /> {editMemberId ? "Update Member" : "Add Member"}
              </button>
            </form>

            <div className="space-y-3">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <p className="font-bold">
                      {m.name} {m.is_active === false && <span className="text-xs font-normal text-[#5C5346]">(Inactive)</span>}
                    </p>
                    <p className="text-xs text-[#B45309]">{m.role}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditMemberId(m.id);
                        setMemberForm({
                          name: m.name,
                          role: m.role,
                          bio: m.bio || "",
                          is_active: m.is_active ?? true,
                          photo: null,
                        });
                      }}
                      className="rounded-lg p-2 text-[#14281D] hover:bg-[#FAF5EC]"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDelete(`/members/${m.id}/`, "Committee member")}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Notices */}
        {tab === "notices" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={submitNotice} className="space-y-3.5 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editNoticeId ? "Edit Notice" : "Publish Program / Notice"}
                </h2>
                {editNoticeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditNoticeId(null);
                      setNoticeForm(DEFAULT_NOTICE_FORM);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <Field label="Notice Title">
                <input
                  type="text"
                  placeholder="Notice Title"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Summary">
                <textarea
                  rows={3}
                  placeholder="Notice summary..."
                  value={noticeForm.summary}
                  onChange={(e) => setNoticeForm({ ...noticeForm, summary: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Event Date" hint="Optional">
                <input
                  type="date"
                  value={noticeForm.event_date || ""}
                  onChange={(e) => setNoticeForm({ ...noticeForm, event_date: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                />
              </Field>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#14281D]">
                <input
                  type="checkbox"
                  checked={Boolean(noticeForm.is_pinned)}
                  onChange={(e) => setNoticeForm({ ...noticeForm, is_pinned: e.target.checked })}
                  className="rounded border-[#14281D]/30"
                />
                Pin to top notice strip
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Plus size={16} /> {editNoticeId ? "Update Notice" : "Publish Notice"}
              </button>
            </form>

            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n.id} className="flex items-start justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <p className="font-bold">{n.title}</p>
                    <p className="mt-1 text-xs text-[#5C5346]">{n.summary}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditNoticeId(n.id);
                        setNoticeForm({
                          title: n.title,
                          summary: n.summary,
                          event_date: n.event_date || "",
                          is_pinned: n.is_pinned,
                        });
                      }}
                      className="rounded-lg p-2 text-[#14281D] hover:bg-[#FAF5EC]"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDelete(`/notices/${n.id}/`, "Notice")}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Culture & Dances */}
        {tab === "culture" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={submitCulture} className="space-y-3.5 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editCultureId ? "Edit Culture Entry" : "Add Tharu Dance / Tradition"}
                </h2>
                {editCultureId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditCultureId(null);
                      setCultureForm(DEFAULT_CULTURE_FORM);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <Field label="Title">
                <input
                  type="text"
                  placeholder="Sakhiya Naach"
                  value={cultureForm.title}
                  onChange={(e) => setCultureForm({ ...cultureForm, title: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Category">
                <select
                  value={cultureForm.category}
                  onChange={(e) => setCultureForm({ ...cultureForm, category: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                >
                  <option value="dance">Traditional Dance</option>
                  <option value="festival">Festival &amp; Ritual</option>
                  <option value="cuisine">Tharu Cuisine</option>
                  <option value="craft">Instruments &amp; Attire</option>
                </select>
              </Field>
              <Field label="Occasion / Season" hint="Optional">
                <input
                  type="text"
                  placeholder="Dashain & Courtyard Nights"
                  value={cultureForm.season_or_occasion}
                  onChange={(e) => setCultureForm({ ...cultureForm, season_or_occasion: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                />
              </Field>
              <Field label="Description">
                <textarea
                  rows={3}
                  placeholder="Detailed description..."
                  value={cultureForm.description}
                  onChange={(e) => setCultureForm({ ...cultureForm, description: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Showcase Image" hint="Optional">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCultureForm({ ...cultureForm, image: e.target.files?.[0] || null })}
                  className="text-xs"
                />
              </Field>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Plus size={16} /> {editCultureId ? "Update Entry" : "Add Entry"}
              </button>
            </form>

            <div className="space-y-3">
              {culture.map((item) => (
                <div key={item.id} className="flex items-start justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#B45309]">{item.category}</span>
                    <p className="font-bold">{item.title}</p>
                    <p className="mt-1 text-xs text-[#5C5346]">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditCultureId(item.id);
                        setCultureForm({
                          title: item.title,
                          category: item.category,
                          season_or_occasion: item.season_or_occasion || "",
                          description: item.description,
                          image: null,
                        });
                      }}
                      className="rounded-lg p-2 text-[#14281D] hover:bg-[#FAF5EC]"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDelete(`/culture/${item.id}/`, "Culture entry")}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: Year-Grouped Image Gallery */}
        {tab === "gallery" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={submitGallery} className="space-y-3.5 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editGalleryId ? "Edit Gallery Photo" : "Upload Cultural Gallery Photo"}
                </h2>
                {editGalleryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditGalleryId(null);
                      setGalleryForm(DEFAULT_GALLERY_FORM);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>

              <Field label="Photo Title">
                <input
                  type="text"
                  placeholder="Maghi Sakhiya Courtyard Dance"
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Year" hint="Groups gallery by year">
                  <input
                    type="number"
                    min="2000"
                    max="2100"
                    value={galleryForm.year}
                    onChange={(e) => setGalleryForm({ ...galleryForm, year: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                    required
                  />
                </Field>
                <Field label="Category">
                  <select
                    value={galleryForm.category}
                    onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                    className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  >
                    <option value="dance">Traditional Dance</option>
                    <option value="festival">Festival &amp; Ritual</option>
                    <option value="cuisine">Tharu Cuisine</option>
                    <option value="village">Village &amp; Cottages</option>
                    <option value="craft">Instruments &amp; Attire</option>
                  </select>
                </Field>
              </div>

              <Field label="Caption" hint="Optional">
                <textarea
                  rows={2}
                  placeholder="Short context shown in the slideable viewer..."
                  value={galleryForm.caption}
                  onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                  className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                />
              </Field>

              <Field label="Cultural Image" hint={editGalleryId ? "Leave empty to keep current" : "Required"}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setGalleryForm({ ...galleryForm, image: e.target.files?.[0] || null })}
                  className="text-xs"
                />
              </Field>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Plus size={16} /> {editGalleryId ? "Update Photo" : "Upload to Gallery"}
              </button>
            </form>

            <div className="space-y-5">
              {galleryByYear.length === 0 && (
                <div className="rounded-2xl border border-[#14281D]/10 bg-white p-5 text-xs text-[#5C5346]">
                  No gallery photos yet.
                </div>
              )}
              {galleryByYear.map(([yr, items]) => (
                <div key={yr} className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#14281D]">
                    Year {yr} ({items.length})
                  </p>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#14281D]/10 bg-white p-3"
                    >
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img src={item.image} alt={item.title} className="h-14 w-20 rounded-lg object-cover" />
                        )}
                        <div>
                          <span className="text-[10px] font-bold uppercase text-[#B45309]">{item.category}</span>
                          <p className="text-sm font-bold">{item.title}</p>
                          {item.caption && <p className="line-clamp-1 text-xs text-[#5C5346]">{item.caption}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditGalleryId(item.id);
                            setGalleryForm({
                              title: item.title,
                              year: item.year || CURRENT_YEAR,
                              category: item.category || "dance",
                              caption: item.caption || "",
                              image: null,
                            });
                          }}
                          className="rounded-lg p-2 text-[#14281D] hover:bg-[#FAF5EC]"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleDelete(`/gallery/${item.id}/`, "Gallery photo")}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 7: Visitor Chat Inbox */}
        {tab === "chats" && (
          <div className="grid gap-4 rounded-2xl border border-[#14281D]/10 bg-white p-4 md:grid-cols-3">
            <div className="space-y-2 border-b pb-3 md:border-b-0 md:border-r md:pr-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5C5346]">Visitor Threads</p>
              {chats.length === 0 && <p className="text-xs text-[#5C5346]">No visitor messages yet.</p>}
              {chats.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveChatId(c.id)}
                  className={`flex w-full items-center justify-between rounded-xl p-3 text-left text-xs transition ${
                    c.id === activeChatId ? "bg-[#14281D] text-white" : "bg-[#FAF5EC] text-[#14281D]"
                  }`}
                >
                  <div>
                    <p className="font-bold">{c.visitor_name}</p>
                    {c.visitor_contact && <p className="opacity-75">{c.visitor_contact}</p>}
                  </div>
                  {c.last_sender === "visitor" && (
                    <span className="rounded-full bg-[#B45309] px-2 py-0.5 text-[10px] font-bold text-white">New</span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex flex-col justify-between md:col-span-2">
              <div className="max-h-80 space-y-2 overflow-y-auto p-2">
                {activeThread?.messages?.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs ${
                      m.sender === "admin"
                        ? "ml-auto bg-[#14281D] text-white"
                        : "mr-auto bg-[#FAF5EC] text-[#14281D]"
                    }`}
                  >
                    {m.body}
                  </div>
                ))}
              </div>
              {activeThread && (
                <form onSubmit={sendReply} className="mt-3 flex gap-2 border-t pt-3">
                  <input
                    type="text"
                    placeholder="Reply to visitor..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-xs"
                    required
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-[#B45309] px-4 py-2 text-white disabled:opacity-60"
                  >
                    <Send size={15} />
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
