import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { HeroContent } from "../../../../cms/types";
import { scrollToHash } from "../../../../cms/nav";
import { getMediaUrl } from "../../../../utils/media";

export default function HeroCarousel({ content }: { content: HeroContent }) {
  const navigate = useNavigate();
  const slides = content.slides ?? [];
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (!isPlaying || slides.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isPlaying, slides.length]);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const goTo = (path: string) => {
    if (!path) return;
    if (/^(https?:)?\/\//.test(path)) {
      window.open(path, "_blank", "noopener,noreferrer");
      return;
    }
    const [route, hash] = path.split("#");
    navigate(route);
    scrollToHash(hash);
  };

  const slide = slides[currentSlide] ?? slides[0];
  if (!slide) return null;

  return (
    <div className="relative w-full h-screen md:h-[85vh] lg:h-[95vh] xl:h-screen overflow-hidden">
      {/* IMAGE */}
      <img
        src={getMediaUrl(slide.image)}
        alt="hero"
        className="w-full h-full object-cover object-center"
      />

      {/* OVERLAY */}
      <div className="absolute inset-0 bg-linear-to-r from-[#0B2545E6] to-[#0B254533]"></div>

      {/* CONTROL BAR */}
      <div className="absolute bottom-4 md:bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 md:gap-6">
        <button
          onClick={prevSlide}
          className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition"
        >
          <ChevronLeft className="text-white" />
        </button>

        {/* DOTS */}
        <div className="flex items-center gap-2 md:gap-3">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`transition-all rounded-full ${
                currentSlide === index
                  ? "w-8 md:w-12 h-3 bg-yellow-500"
                  : "w-2 h-2 bg-white/50"
              }`}
            />
          ))}
        </div>

        <button
          onClick={nextSlide}
          className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition"
        >
          <ChevronRight className="text-white" />
        </button>

        {/* Play button */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="hidden md:flex w-12 h-12 rounded-full bg-white/20 backdrop-blur-md items-center justify-center hover:bg-white/30 transition cursor-pointer scale-100 hover:scale-110"
        >
          {isPlaying ? (
            <Pause className="text-white" />
          ) : (
            <Play className="text-white" />
          )}
        </button>
      </div>

      {/* TEXT CONTENT */}
      <div className="absolute top-1/2 left-4 md:left-10 lg:left-20 -translate-y-1/2 text-white space-y-3 md:space-y-6 max-w-[90%] sm:max-w-[70%] lg:max-w-[45%]">
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
          {slide.title1}{" "}
          <span className="inline-block">{slide.title2}</span>{" "}
          <span className="inline-block">{slide.title3}</span>
        </h1>

        <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-[#D4A34A]">
          {slide.subtitle}
        </h2>

        <p className="text-sm sm:text-lg md:text-xl opacity-90">
          {slide.description}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {content.primaryLabel && (
          <button
            onClick={() => goTo(content.primaryLink)}
            className="bg-[#D4A34A] text-black px-5 py-3 rounded-md font-semibold hover:bg-[#D4A34A]/80 transition text-sm sm:text-base cursor-pointer"
          >
            {content.primaryLabel}
          </button>
          )}

          {content.secondaryLabel && (
          <button
            onClick={() => goTo(content.secondaryLink)}
            className="border border-white px-5 py-3 rounded-md font-semibold hover:bg-white hover:text-black transition text-sm sm:text-base cursor-pointer"
          >
            {content.secondaryLabel}
          </button>
          )}
        </div>
      </div>
    </div>
  );
}
