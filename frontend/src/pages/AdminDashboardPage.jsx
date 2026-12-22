import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, Send, Trash2 } from "lucide-react";
import api from "../api/client";

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState({ name: "", about: "", address: "", latitude: "", longitude: "", phone: "" });
  const [members, setMembers] = useState([]);
  const [notices, setNotices] = useState([]);
  const [culture, setCulture] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [newMember, setNewMember] = useState({ name: "", role: "", bio: "", photo: null });
  const [newNotice, setNewNotice] = useState({ title: "", summary: "", event_date: "", is_pinned: true });
  const [newCulture, setNewCulture] = useState({
    title: "",
    category: "dance",
    season_or_occasion: "",
    description: "",
    image: null,
  });

  const navigate = useNavigate();

  const loadAll = async () => {
    try {
      const [p, m, n, c, ch] = await Promise.all([
        api.get("/profile/"),
        api.get("/members/"),
        api.get("/notices/"),
        api.get("/culture/"),
        api.get("/admin/chats/"),
      ]);
      setProfile(p.data);
      setMembers(m.data);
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

  const flash = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3000);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    await api.put("/profile/", profile);
    flash("Organization profile updated.");
  };

  const addMember = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", newMember.name);
    fd.append("role", newMember.role);
    fd.append("bio", newMember.bio);
    if (newMember.photo) fd.append("photo", newMember.photo);
    await api.post("/members/", fd);
    setNewMember({ name: "", role: "", bio: "", photo: null });
    flash("Committee member added.");
    loadAll();
  };

  const addNotice = async (e) => {
    e.preventDefault();
    await api.post("/notices/", {
      ...newNotice,
      event_date: newNotice.event_date || null,
    });
    setNewNotice({ title: "", summary: "", event_date: "", is_pinned: true });
    flash("Notice published.");
    loadAll();
  };

  const addCulture = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", newCulture.title);
    fd.append("category", newCulture.category);
    fd.append("season_or_occasion", newCulture.season_or_occasion);
    fd.append("description", newCulture.description);
    if (newCulture.image) fd.append("image", newCulture.image);
    await api.post("/culture/", fd);
    setNewCulture({ title: "", category: "dance", season_or_occasion: "", description: "", image: null });
    flash("Culture showcase added.");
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
            ["members", `Members (${members.length})`],
            ["notices", `Notices (${notices.length})`],
            ["culture", `Culture & Dances (${culture.length})`],
            ["chats", `Visitor Inbox (${chats.length})`],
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
            <h2 className="font-serif-editorial text-lg font-bold">Organization Details &amp; Map Coordinates</h2>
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
            <button type="submit" className="rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white">
              Save Changes
            </button>
          </form>
        )}

        {/* Tab 2: Members */}
        {tab === "members" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={addMember} className="space-y-3 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <h2 className="font-serif-editorial text-lg font-bold">Add Committee Member</h2>
              <input
                type="text"
                placeholder="Full Name"
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Role (e.g., Chairperson, Cultural Coordinator)"
                value={newMember.role}
                onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <textarea
                rows={2}
                placeholder="Short bio"
                value={newMember.bio}
                onChange={(e) => setNewMember({ ...newMember, bio: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setNewMember({ ...newMember, photo: e.target.files?.[0] || null })}
                className="text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white"
              >
                <Plus size={16} /> Add Member
              </button>
            </form>

            <div className="space-y-3">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <p className="font-bold">{m.name}</p>
                    <p className="text-xs text-[#B45309]">{m.role}</p>
                  </div>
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
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Notices */}
        {tab === "notices" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={addNotice} className="space-y-3 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <h2 className="font-serif-editorial text-lg font-bold">Publish Program / Notice</h2>
              <input
                type="text"
                placeholder="Notice Title"
                value={newNotice.title}
                onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <textarea
                rows={3}
                placeholder="Notice summary..."
                value={newNotice.summary}
                onChange={(e) => setNewNotice({ ...newNotice, summary: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <input
                type="date"
                value={newNotice.event_date}
                onChange={(e) => setNewNotice({ ...newNotice, event_date: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white"
              >
                <Plus size={16} /> Publish Notice
              </button>
            </form>

            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n.id} className="flex items-start justify-between rounded-2xl border border-[#14281D]/10 bg-white p-4">
                  <div>
                    <p className="font-bold">{n.title}</p>
                    <p className="mt-1 text-xs text-[#5C5346]">{n.summary}</p>
                  </div>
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
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Culture & Dances */}
        {tab === "culture" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={addCulture} className="space-y-3 rounded-2xl border border-[#14281D]/10 bg-white p-6">
              <h2 className="font-serif-editorial text-lg font-bold">Add Tharu Dance / Tradition</h2>
              <input
                type="text"
                placeholder="Title (e.g., Sakhiya Naach)"
                value={newCulture.title}
                onChange={(e) => setNewCulture({ ...newCulture, title: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <select
                value={newCulture.category}
                onChange={(e) => setNewCulture({ ...newCulture, category: e.target.value })}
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
                value={newCulture.season_or_occasion}
                onChange={(e) => setNewCulture({ ...newCulture, season_or_occasion: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Detailed description..."
                value={newCulture.description}
                onChange={(e) => setNewCulture({ ...newCulture, description: e.target.value })}
                className="w-full rounded-xl border border-[#14281D]/20 px-3.5 py-2 text-sm"
                required
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setNewCulture({ ...newCulture, image: e.target.files?.[0] || null })}
                className="text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-sm font-semibold text-white"
              >
                <Plus size={16} /> Add Entry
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
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Visitor Chat Inbox */}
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
                  className={`w-full rounded-xl p-3 text-left text-xs transition ${
                    c.id === activeChatId ? "bg-[#14281D] text-white" : "bg-[#FAF5EC] text-[#14281D]"
                  }`}
                >
                  <p className="font-bold">{c.visitor_name}</p>
                  {c.visitor_contact && <p className="opacity-75">{c.visitor_contact}</p>}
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
