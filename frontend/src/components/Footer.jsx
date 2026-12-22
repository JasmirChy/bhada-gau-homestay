import { Link } from "react-router-dom";

export default function Footer({ onOpenChat }) {
  return (
    <footer className="bg-[#14281D] px-4 py-10 text-[#FAF5EC]">
      <div className="mx-auto max-w-6xl space-y-4">
        <h3 className="font-serif-editorial text-xl font-bold">Tharu Homestay Bhada Gau</h3>
        <p className="max-w-md text-xs leading-relaxed text-[#FAF5EC]/75">
          Dhangadhi Sub-Metropolitan City Ward 16, Kailali, Sudurpashchim Province, Nepal.
        </p>
        <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium">
          <Link to="/" className="text-[#FAF5EC]/85 hover:text-white">
            Home
          </Link>
          <Link to="/culture" className="text-[#FAF5EC]/85 hover:text-white">
            Culture Archive
          </Link>
          <a href="/#map" className="text-[#FAF5EC]/85 hover:text-white">
            Directions
          </a>
          <button type="button" onClick={onOpenChat} className="font-semibold text-[#F59E0B] hover:underline">
            Message Village Host
          </button>
        </div>
      </div>
    </footer>
  );
}
