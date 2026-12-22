import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";

export default function CulturalGallerySection({ photos = [] }) {
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const touchStartX = useRef(null);

  const years = useMemo(() => {
    const set = new Set(photos.map((p) => Number(p.year)).filter(Boolean));
    return Array.from(set).sort((a, b) => b - a);
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    if (selectedYear === "ALL") return photos;
    return photos.filter((p) => Number(p.year) === Number(selectedYear));
  }, [photos, selectedYear]);

  const groupedByYear = useMemo(() => {
    const map = new Map();
    for (const photo of filteredPhotos) {
      const yr = Number(photo.year) || 2026;
      if (!map.has(yr)) map.set(yr, []);
      map.get(yr).push(photo);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [filteredPhotos]);

  const activePhoto =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  const goPrev = () => {
    if (!filteredPhotos.length) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  };

  const goNext = () => {
    if (!filteredPhotos.length) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % filteredPhotos.length
    );
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  return (
    <section id="gallery" className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#B45309]">
            <Images size={14} /> Cultural Photo Archive
          </p>
          <h2 className="mt-1 font-serif-editorial text-2xl font-bold sm:text-3xl">
            Image Gallery of Bhada Gau
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-[#5C5346]">
            Browse courtyard dances, festivals, and village moments organized year by year. Tap any photo to slide through full-size views.
          </p>
        </div>

        {years.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedYear("ALL");
                setLightboxIndex(null);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedYear === "ALL"
                  ? "bg-[#14281D] text-[#FAF5EC]"
                  : "border border-[#14281D]/15 bg-white text-[#14281D]"
              }`}
            >
              All Years ({photos.length})
            </button>
            {years.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => {
                  setSelectedYear(yr);
                  setLightboxIndex(null);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedYear === yr
                    ? "bg-[#B45309] text-white"
                    : "border border-[#14281D]/15 bg-white text-[#14281D]"
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        )}
      </div>

      {groupedByYear.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#14281D]/20 bg-white p-8 text-center text-sm text-[#5C5346]">
          No cultural gallery photos uploaded yet. Committee admins can upload photos by year from the admin console.
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {groupedByYear.map(([yr, items]) => (
            <div key={yr} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-[#14281D]/15 pb-2">
                <span className="rounded-lg bg-[#14281D] px-3 py-1 font-serif-editorial text-sm font-bold text-[#FAF5EC]">
                  {yr}
                </span>
                <span className="text-xs font-medium text-[#5C5346]">
                  {items.length} {items.length === 1 ? "photo" : "photos"}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((photo) => {
                  const globalIdx = filteredPhotos.findIndex((p) => p.id === photo.id);
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIndex(globalIdx)}
                      className="group overflow-hidden rounded-2xl border border-[#14281D]/10 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative h-48 w-full overflow-hidden bg-[#F3EAD8]">
                        <img
                          src={photo.image}
                          alt={photo.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-[#14281D]/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF5EC]">
                          {photo.year}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                          {photo.category}
                        </p>
                        <h3 className="mt-0.5 font-serif-editorial text-sm font-bold text-[#14281D]">
                          {photo.title}
                        </h3>
                        {photo.caption && (
                          <p className="mt-1 line-clamp-2 text-xs text-[#5C5346]">{photo.caption}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slideable Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/92 p-4 text-white backdrop-blur-xs"
          onClick={() => setLightboxIndex(null)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            if (diff > 50) goPrev();
            if (diff < -50) goNext();
            touchStartX.current = null;
          }}
        >
          <div
            className="mx-auto flex w-full max-w-5xl items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs text-white/80">
              <span className="font-bold text-[#F59E0B]">{activePhoto.year}</span> ·{" "}
              {lightboxIndex + 1} / {filteredPhotos.length}
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Close gallery viewer"
            >
              <X size={20} />
            </button>
          </div>

          <div
            className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-4"
            onClick={(e) => e.stopPropagation()}
          >
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-2 z-10 rounded-full bg-black/60 p-3 text-white transition hover:bg-[#B45309]"
                aria-label="Previous image"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            <div className="flex max-h-[72vh] flex-col items-center">
              <img
                src={activePhoto.image}
                alt={activePhoto.title}
                className="max-h-[62vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
              <div className="mt-3 max-w-2xl text-center">
                <p className="font-serif-editorial text-lg font-bold">{activePhoto.title}</p>
                {activePhoto.caption && (
                  <p className="mt-1 text-xs text-white/80">{activePhoto.caption}</p>
                )}
              </div>
            </div>

            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                className="absolute right-2 z-10 rounded-full bg-black/60 p-3 text-white transition hover:bg-[#B45309]"
                aria-label="Next image"
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>

          {/* Thumbnail Strip */}
          <div
            className="mx-auto flex max-w-5xl gap-2 overflow-x-auto pb-1"
            onClick={(e) => e.stopPropagation()}
          >
            {filteredPhotos.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  idx === lightboxIndex ? "border-[#F59E0B] opacity-100" : "border-transparent opacity-50 hover:opacity-85"
                }`}
              >
                <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
