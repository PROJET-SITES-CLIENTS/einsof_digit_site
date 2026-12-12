import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Eye, Pause, Play } from 'lucide-react';
import type { Project } from '../types/einsof';
import { computeCarouselCardTransform } from '../utils/einsof';
import { ResilientImage } from './ResilientImage';

interface CircularCarouselProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

/**
 * 60fps GPU-accelerated circular rotating card carousel (CDC Section 2.3).
 * Vertical obsidian glass cards orbit horizontally using transform + opacity only.
 */
export const CircularCarousel: React.FC<CircularCarouselProps> = ({
  projects,
  onSelectProject,
}) => {
  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [radiusX, setRadiusX] = useState(410);
  const dragStartRef = useRef<{ x: number; startAngle: number } | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  const count = projects.length;
  const stepDeg = count > 0 ? 360 / count : 60;

  useEffect(() => {
    const updateRadius = () => {
      const w = window.innerWidth;
      if (w < 640) setRadiusX(190);
      else if (w < 1024) setRadiusX(310);
      else setRadiusX(430);
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  useEffect(() => {
    if (count <= 1 || paused || hovered) {
      lastFrameRef.current = null;
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    const speedDegPerSec = 9.5;

    const loop = (now: number) => {
      if (lastFrameRef.current !== null && !dragStartRef.current) {
        const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
        setAngle((prev) => (prev + speedDegPerSec * dt) % 360);
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [count, paused, hovered]);

  const handleStep = useCallback(
    (dir: 1 | -1) => {
      setAngle((prev) => {
        const snapped = Math.round(prev / stepDeg) * stepDeg;
        return snapped + dir * stepDeg;
      });
    },
    [stepDeg]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragStartRef.current = { x: e.clientX, startAngle: angle };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    setAngle(dragStartRef.current.startAngle + dx * 0.25);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
  };

  if (count === 0) return null;

  return (
    <div
      className="relative select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-roledescription="carousel"
      aria-label="Carrousel circulaire des réalisations EINSOF DIGIT"
    >
      {/* Orbital 3D stage */}
      <div
        className="relative h-[470px] sm:h-[520px] w-full overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing"
        style={{ perspective: '1300px' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="relative w-[275px] sm:w-[320px] h-[420px] sm:h-[455px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {projects.map((project, idx) => {
            const pose = computeCarouselCardTransform(idx, count, angle, radiusX, 210);
            const isWeb = project.category === 'site-web';

            return (
              <article
                key={project.id}
                style={{
                  transform: `translate3d(${pose.x}px, ${pose.y}px, ${pose.z}px) rotateY(${pose.rotateY}deg) scale(${pose.scale})`,
                  opacity: pose.opacity,
                  zIndex: pose.zIndex,
                  willChange: 'transform, opacity',
                }}
                className="absolute inset-0 bg-[#0B0D12] border border-white/[0.12] shadow-studio-lg flex flex-col overflow-hidden transition-colors duration-300 hover:border-[#F0D47A]/60"
              >
                <div className="relative h-[56%] overflow-hidden bg-[#11141C]">
                  <ResilientImage
                    src={project.screenshotUrl}
                    alt={`${project.title} — ${project.client}`}
                    fallbackLabel={project.client}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/20 to-transparent" />
                </div>

                <div className="flex-1 p-5 flex flex-col justify-between bg-[#0B0D12]">
                  <div>
                    <p className="text-xs text-[#F0D47A] font-medium tabular-nums">
                      {isWeb ? 'Site web' : 'Logiciel & app'} · {project.sector} · {project.year}
                    </p>
                    <h3 className="font-serif text-lg font-bold text-white mt-2 leading-snug line-clamp-2">
                      {project.title}
                    </h3>
                    <p className="text-xs text-white/60 mt-2 line-clamp-2 leading-relaxed">
                      {project.resultsHighlight}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#F0D47A] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                      {isWeb ? 'Aperçu navigable' : 'Voir le détail'}
                    </button>
                    {isWeb && project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visiter le site ${project.title}`}
                        className="inline-flex items-center gap-1 text-xs text-white/55 hover:text-white transition-colors whitespace-nowrap"
                      >
                        Visiter
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Sharp architectural carousel controls */}
      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Réalisation précédente"
          className="w-11 h-11 flex items-center justify-center border border-white/15 bg-[#0B0D12] text-white hover:border-[#F0D47A] hover:text-[#F0D47A] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Reprendre la rotation du carrousel' : 'Mettre en pause la rotation du carrousel'}
          className="px-5 h-11 inline-flex items-center gap-2 border border-white/15 bg-[#0B0D12] text-xs font-semibold text-white hover:border-[#F0D47A] transition-colors cursor-pointer whitespace-nowrap"
        >
          {paused ? <Play className="w-3.5 h-3.5 text-[#F0D47A]" /> : <Pause className="w-3.5 h-3.5 text-[#F0D47A]" />}
          {paused ? 'Lecture' : 'Pause'}
        </button>

        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Réalisation suivante"
          className="w-11 h-11 flex items-center justify-center border border-white/15 bg-[#0B0D12] text-white hover:border-[#F0D47A] hover:text-[#F0D47A] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
