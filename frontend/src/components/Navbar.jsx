import { Link, useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";

export default function Navbar({ onOpenChat }) {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-[#14281D]/10 bg-[#FAF5EC]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B45309] font-serif-editorial text-lg font-bold text-white shadow-sm">
            भ
          </span>
          <div className="leading-tight">
            <p className="font-serif-editorial text-base font-bold text-[#14281D]">Bhada Gau</p>
            <p className="text-[11px] text-[#5C5346]">Tharu Homestay · Kailali</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={onOpenChat}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#14281D] px-3.5 py-1.5 text-xs font-medium text-[#FAF5EC] shadow-sm transition hover:bg-[#1E3B2B] active:scale-95"
        >
          <MessageCircle size={14} />
          Ask Host
        </button>
      </div>

      <nav className="no-scrollbar mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto border-t border-[#14281D]/5 px-4 py-2 text-xs font-medium text-[#3D372E] sm:border-t-0 sm:py-1.5 sm:text-sm">
        <Link
          to="/"
          className={`whitespace-nowrap pb-1 transition ${
            pathname === "/" ? "border-b-2 border-[#B45309] font-semibold text-[#14281D]" : "hover:text-[#B45309]"
          }`}
        >
          Home
        </Link>
        <Link
          to="/culture"
          className={`whitespace-nowrap pb-1 transition ${
            pathname === "/culture" ? "border-b-2 border-[#B45309] font-semibold text-[#14281D]" : "hover:text-[#B45309]"
          }`}
        >
          Culture
        </Link>
        <a href="/#homestays" className="whitespace-nowrap pb-1 hover:text-[#B45309]">
          Homestays
        </a>
        <a href="/#notices" className="whitespace-nowrap pb-1 hover:text-[#B45309]">
          Notices
        </a>
        <a href="/#map" className="whitespace-nowrap pb-1 hover:text-[#B45309]">
          Map
        </a>
        <button type="button" onClick={onOpenChat} className="whitespace-nowrap pb-1 hover:text-[#B45309]">
          Chat
        </button>
      </nav>
    </header>
  );
}
