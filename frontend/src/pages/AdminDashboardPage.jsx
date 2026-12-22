import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Edit3, LogOut, Plus, Send, Trash2, X } from "lucide-react";
import api from "../api/client";

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState({ name: "", about: "", address: "", latitude: "", longitude: "", phone: "" });
  const [heroFile, setHeroFile] = useState(null);

  const [members, setMembers] = useState([]);
  const [homestays, setHomestays] = useState([]);
  const [notices, setNotices] = useState([]);
  const [culture, setCulture] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // Edit IDs (null = Create mode, number = Edit mode)
  const [editMemberId, setEditMemberId] = useState(null);
  const [editHomestayId, setEditHomestayId] = useState(null);
  const [editNoticeId, setEditNoticeId] = useState(null);
  const [editCultureId, setEditCultureId] = useState(null);

  const [memberForm, setMemberForm] = useState({ name: "", role: "", bio: "", photo: null });
  const [homestayForm, setHomestayForm] = useState({
    house_number: "",
    host_name: "",
    rooms_count: 2,
    capacity_guests: 4,
    nightly_rate_npr: 1500,
    amenities: "Traditional mud-plastered room, organic Tharu meals, courtyard access",
    photo: null,
  });
  const [noticeForm, setNoticeForm] = useState({ title: "", summary: "", event_date: "", is_pinned: true });
  const [cultureForm, setCultureForm] = useState({
    title: "",
    category: "dance",
    season_or_occasion: "",
    description: "",
    image: null,
  });

  const navigate = useNavigate();

  const flash = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3000);
  };

  const loadAll = async () => {
    try {
      const [p, m, h, n, c, ch] = await Promise.all([
        api.get("/profile/"),
        api.get("/members/"),
        api.get("/homestays/"),
        api.get("/notices/"),
        api.get("/culture/"),
        api.get("/admin/chats/"),
      ]);
      setProfile(p.data);
      setMembers(m.data);
      setHomestays(h.data);
      setNotices(n.data);
      setCulture(c.data);
      setChats(ch.data);
      if (!activeChatId && ch.data.length) setActiveChatId(ch.data[0].id);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("bhada_admin_access");
        navigate("/auth/admin", { replace: true });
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
      api.get("/admin/chats/").then((r) => setChats(r.data)).catch(() => {});
    }, 8000);
    return () => clearInterval(timer);
  }, [tab]);

  const saveProfile = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", profile.name || "");
    fd.append("about", profile.about || "");
    fd.append("address", profile.address || "");
    fd.append("latitude", profile.latitude || "28.704510");
    fd.append("longitude", profile.longitude || "80.736820");
    fd.append("phone", profile.phone || "");
    if (heroFile) fd.append("hero_image", heroFile);
    await api.patch("/profile/", fd);
    setHeroFile(null);
    flash("Organization profile & hero banner updated.");
    loadAll();
  };

  const submitMember = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", memberForm.name);
    fd.append("role", memberForm.role);
    fd.append("bio", memberForm.bio);
    if (memberForm.photo) fd.append("photo", memberForm.photo);

    if (editMemberId) {
      await api.patch(`/members/${editMemberId}/`, fd);
      flash("Member updated.");
    } else {
      await api.post("/members/", fd);
      flash("Committee member added.");
    }
    setEditMemberId(null);
    setMemberForm({ name: "", role: "", bio: "", photo: null });
    loadAll();
  };

  const submitHomestay = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("house_number", homestayForm.house_number);
    fd.append("host_name", homestayForm.host_name);
    fd.append("rooms_count", homestayForm.rooms_count);
    fd.append("capacity_guests", homestayForm.capacity_guests);
    fd.append("nightly_rate_npr", homestayForm.nightly_rate_npr);
    fd.append("amenities", homestayForm.amenities);
    if (homestayForm.photo) fd.append("photo", homestayForm.photo);

    if (editHomestayId) {
      await api.patch(`/homestays/${editHomestayId}/`, fd);
      flash("Homestay cottage updated.");
    } else {
      await api.post("/homestays/", fd);
      flash("Homestay cottage added.");
    }
    setEditHomestayId(null);
    setHomestayForm({
      house_number: "",
      host_name: "",
      rooms_count: 2,
      capacity_guests: 4,
      nightly_rate_npr: 1500,
      amenities: "Traditional mud-plastered room, organic Tharu meals, courtyard access",
      photo: null,
    });
    loadAll();
  };

  const submitNotice = async (e) => {
    e.preventDefault();
    const payload = { ...noticeForm, event_date: noticeForm.event_date || null };
    if (editNoticeId) {
      await api.patch(`/notices/${editNoticeId}/`, payload);
      flash("Notice updated.");
    } else {
      await api.post("/notices/", payload);
      flash("Notice published.");
    }
    setEditNoticeId(null);
    setNoticeForm({ title: "", summary: "", event_date: "", is_pinned: true });
    loadAll();
  };

  const submitCulture = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", cultureForm.title);
    fd.append("category", cultureForm.category);
    fd.append("season_or_occasion", cultureForm.season_or_occasion);
    fd.append("description", cultureForm.description);
    if (cultureForm.image) fd.append("image", cultureForm.image);

    if (editCultureId) {
      await api.patch(`/culture/${editCultureId}/`, fd);
      flash("Culture entry updated.");
    } else {
      await api.post("/culture/", fd);
      flash("Culture showcase added.");
    }
    setEditCultureId(null);
    setCultureForm({ title: "", category: "dance", season_or_occasion: "", description: "", image: null });
    loadAll();
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!activeChatId || !replyText.trim()) return;
    await api.post(`/admin/chats/${activeChatId}/reply/`, { body: replyText.trim() });
    setReplyText("");
    loadAll();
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

        {/* Navigation Tabs */}
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {[
            ["profile", "Organization Info"],
            ["homestays", `Homestays (${homestays.length})`],
            ["members", `Members (${members.length})`],
            ["notices", `Notices (${notices.length})`],
            ["culture", `Culture & Dances (${culture.length})`],
            ["chats", `Visitor Inbox (${chats.length})${unreadThreadsCount ? ` · ${unreadThreadsCount} new` : ""}`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === key ? "bg-[#B45309] text-white" : "border border-[#14281D]/15 bg-white text-[#14281D]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab 1: Organization Profile */}
        {tab === "profile" && (
          <form onSubmit={saveProfile} className="max-w-2xl space-y-4 rounded-2xl border border-[#14281D]/10 bg-white p-6">
            <h2 className="font-serif-editorial text-lg font-bold">Organization Details, Hero Banner &amp; Map Coordinates</h2>
            <input
              type="text"
              placeholder="Homestay Organization Name"
              value={profile.name || ""}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={4}
              placeholder="About Bhada Gau Homestay..."
              value={profile.about || ""}
              onChange={(e) => setProfile({ ...profile, about: e.target.value })}
              className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Address"
              value={profile.address || ""}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Latitude (28.704510)"
                value={profile.latitude || ""}
                onChange={(e) => setProfile({ ...profile, latitude: e.target.value })}
                className="rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Longitude (80.736820)"
                value={profile.longitude || ""}
                onChange={(e) => setProfile({ ...profile, longitude: e.target.value })}
                className="rounded-xl border border-[#14281D]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Homepage Hero Banner Image</label>
              <input type="file" accept="image/*" onChange={(e) => setHeroFile(e.target.files?.[0] || null)} className="text-xs" />
            </div>
            <button type="submit" className="rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white">
              Save Changes
            </button>
          </form>
        )}

        {/* Tab 2: Homestay Cottages */}
        {tab === "homestays" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={submitHomestay} className="space-y-3 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editHomestayId ? "Edit Host Cottage" : "Add Host Family Cottage"}
                </h2>
                {editHomestayId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditHomestayId(null);
                      setHomestayForm({
                        house_number: "",
                        host_name: "",
                        rooms_count: 2,
                        capacity_guests: 4,
                        nightly_rate_npr: 1500,
                        amenities: "Traditional mud-plastered room, organic Tharu meals, courtyard access",
                        photo: null,
                      });
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Cottage # (e.g. Cottage #01)"
                  value={homestayForm.house_number}
                  onChange={(e) => setHomestayForm({ ...homestayForm, house_number: e.target.value })}
                  className="rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Host Family Name"
                  value={homestayForm.host_name}
                  onChange={(e) => setHomestayForm({ ...homestayForm, host_name: e.target.value })}
                  className="rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  placeholder="Rooms"
                  value={homestayForm.rooms_count}
                  onChange={(e) => setHomestayForm({ ...homestayForm, rooms_count: e.target.value })}
                  className="rounded-xl border border-[#14281D]/20 px-3 py-2 text-sm"
                  required
                />
                <input
                  type="number"
                  placeholder="Guests"
                  value={homestayForm.capacity_guests}
                  onChange={(e) => setHomestayForm({ ...homestayForm, capacity_guests: e.target.value })}
                  className="rounded-xl border border-[#14281D]/20 px-3 py-2 text-sm"
                  required
                />
                <input
                  type="number"
                  placeholder="Rate (NPR)"
                  value={homestayForm.nightly_rate_npr}
                  onChange={(e) => setHomestayForm({ ...homestayForm, nightly_rate_npr: e.target.value })}
                  className="rounded-xl border border-[#14281D]/20 px-3 py-2 text-sm"
                  required
                />
              </div>
              <textarea
                rows={2}
                placeholder="Amenities & meals included..."
                value={homestayForm.amenities}
                onChange={(e) => setHomestayForm({ ...homestayForm, amenities: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setHomestayForm({ ...homestayForm, photo: e.target.files?.[0] || null })}
                className="text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white"
              >
                <Plus size={16} /> {editHomestayId ? "Update Cottage" : "Save Cottage"}
              </button>
            </form>

            <div className="space-y-3">
              {homestays.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <p className="text-xs font-bold text-[#B45309]">{h.house_number} · NPR {h.nightly_rate_npr}</p>
                    <p className="font-bold">{h.host_name}</p>
                    <p className="text-xs text-[#5C5346]">{h.rooms_count} rooms · {h.capacity_guests} guests</p>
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
                          photo: null,
                        });
                      }}
                      className="rounded-lg p-2 text-[#14281D] hover:bg-[#FAF5EC]"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/homestays/${h.id}/`);
                        loadAll();
                      }}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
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
            <form onSubmit={submitMember} className="space-y-3 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editMemberId ? "Edit Committee Member" : "Add Committee Member"}
                </h2>
                {editMemberId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditMemberId(null);
                      setMemberForm({ name: "", role: "", bio: "", photo: null });
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Full Name"
                value={memberForm.name}
                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Role (e.g., Chairperson, Cultural Coordinator)"
                value={memberForm.role}
                onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <textarea
                rows={2}
                placeholder="Short bio"
                value={memberForm.bio}
                onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setMemberForm({ ...memberForm, photo: e.target.files?.[0] || null })}
                className="text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white"
              >
                <Plus size={16} /> {editMemberId ? "Update Member" : "Add Member"}
              </button>
            </form>

            <div className="space-y-3">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <p className="font-bold">{m.name}</p>
                    <p className="text-xs text-[#B45309]">{m.role}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditMemberId(m.id);
                        setMemberForm({ name: m.name, role: m.role, bio: m.bio || "", photo: null });
                      }}
                      className="rounded-lg p-2 text-[#14281D] hover:bg-[#FAF5EC]"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/members/${m.id}/`);
                        loadAll();
                      }}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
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
            <form onSubmit={submitNotice} className="space-y-3 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editNoticeId ? "Edit Notice" : "Publish Program / Notice"}
                </h2>
                {editNoticeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditNoticeId(null);
                      setNoticeForm({ title: "", summary: "", event_date: "", is_pinned: true });
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Notice Title"
                value={noticeForm.title}
                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <textarea
                rows={3}
                placeholder="Notice summary..."
                value={noticeForm.summary}
                onChange={(e) => setNoticeForm({ ...noticeForm, summary: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <input
                type="date"
                value={noticeForm.event_date}
                onChange={(e) => setNoticeForm({ ...noticeForm, event_date: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white"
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
                      onClick={async () => {
                        await api.delete(`/notices/${n.id}/`);
                        loadAll();
                      }}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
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
            <form onSubmit={submitCulture} className="space-y-3 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-lg font-bold">
                  {editCultureId ? "Edit Culture Entry" : "Add Tharu Dance / Tradition"}
                </h2>
                {editCultureId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditCultureId(null);
                      setCultureForm({ title: "", category: "dance", season_or_occasion: "", description: "", image: null });
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5346]"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Title (e.g., Sakhiya Naach)"
                value={cultureForm.title}
                onChange={(e) => setCultureForm({ ...cultureForm, title: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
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
              <input
                type="text"
                placeholder="Occasion / Tag (e.g., Dashain & Courtyard Nights)"
                value={cultureForm.season_or_occasion}
                onChange={(e) => setCultureForm({ ...cultureForm, season_or_occasion: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Detailed description..."
                value={cultureForm.description}
                onChange={(e) => setCultureForm({ ...cultureForm, description: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCultureForm({ ...cultureForm, image: e.target.files?.[0] || null })}
                className="text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white"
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
                      onClick={async () => {
                        await api.delete(`/culture/${item.id}/`);
                        loadAll();
                      }}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: Visitor Chat Inbox */}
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
                  <button type="submit" className="rounded-xl bg-[#B45309] px-4 py-2 text-white">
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
