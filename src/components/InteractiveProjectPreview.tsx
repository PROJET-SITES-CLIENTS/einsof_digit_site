import React, { useState } from 'react';
import { ExternalLink, Globe, Maximize2, Monitor, ShieldAlert, X } from 'lucide-react';
import type { Project } from '../types/einsof';
import { isSafeHttpUrl } from '../utils/einsof';
import { ResilientImage } from './ResilientImage';

interface InteractiveProjectPreviewProps {
  project: Project;
  compact?: boolean;
  onExpand?: () => void;
}

/**
 * Interactive scrollable browser preview (CDC Section 3.5).
 * - When previewMode === 'iframe' and frameAllowed !== false, renders sandboxed scrollable iframe
 *   with automatic fallback toggle if a third-party site refuses framing (X-Frame-Options).
 * - When previewMode === 'interactive-mock', renders a rich scrollable editorial mini-site inside
 *   the browser frame so visitors can navigate and scroll every featured realization seamlessly.
 * - For software / screenshot mode, displays crisp high-resolution visual frame.
 */
export const InteractiveProjectPreview: React.FC<InteractiveProjectPreviewProps> = ({
  project,
  compact = false,
  onExpand,
}) => {
  const [iframeFailed, setIframeFailed] = useState(project.frameAllowed === false);
  const isWeb = project.category === 'site-web';
  const safeUrl = isSafeHttpUrl(project.url) ? project.url : '#';
  const displayDomain = (() => {
    const derived =
      project.client
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') + '.gn';
    try {
      const host = new URL(project.url).hostname.replace(/^www\./, '');
      return host === 'example.com' || host.endsWith('.example.com') ? derived : host;
    } catch {
      return derived;
    }
  })();

  const heightClass = compact ? 'h-[260px]' : 'h-[62vh] min-h-[420px]';

  return (
    <div className="rounded-2xl border border-black/[0.08] bg-white overflow-hidden flex flex-col shadow-studio">
      {/* Refined macOS-inspired light browser chrome */}
      <div className="px-4 py-2.5 bg-[#F8F9FB] text-[#0B0D12] border-b border-black/[0.06] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0 mr-1" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-black/15" />
            <span className="w-2 h-2 rounded-full bg-black/15" />
            <span className="w-2 h-2 rounded-full bg-[#C89B2B]/70" />
          </div>
          {isWeb ? (
            <Globe className="w-3.5 h-3.5 text-[#C89B2B] shrink-0" aria-hidden="true" />
          ) : (
            <Monitor className="w-3.5 h-3.5 text-[#C89B2B] shrink-0" aria-hidden="true" />
          )}
          <span className="text-xs text-[#5B616E] font-medium truncate">
            {isWeb ? displayDomain : `${project.client} · Application interne`}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onExpand && (
            <button
              type="button"
              onClick={onExpand}
              aria-label={`Agrandir l'aperçu de ${project.title}`}
              className="p-1.5 rounded-full text-[#5B616E] hover:text-[#0B0D12] hover:bg-black/[0.05] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          {isWeb && safeUrl !== '#' && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6812] hover:text-[#0B0D12] transition-colors whitespace-nowrap"
            >
              Visiter le site
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Viewport */}
      <div className={`relative w-full ${heightClass} bg-white overflow-hidden`}>
        {isWeb && project.previewMode === 'iframe' && !iframeFailed && safeUrl !== '#' ? (
          <>
            <iframe
              src={safeUrl}
              title={`Aperçu navigable de ${project.title}`}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
              onError={() => setIframeFailed(true)}
              className="w-full h-full border-0 bg-white"
            />
            <button
              type="button"
              onClick={() => setIframeFailed(true)}
              className="absolute bottom-2 right-2 px-2.5 py-1 bg-white/95 border border-[#E5E7EB] text-[11px] text-[#5B616E] hover:text-[#0B0D12] cursor-pointer"
            >
              Afficher la capture
            </button>
          </>
        ) : isWeb && project.mockSections && project.mockSections.length > 0 ? (
          <div
            tabIndex={0}
            aria-label={`Aperçu défilable du site ${project.title}`}
            className="w-full h-full overflow-y-auto overscroll-contain bg-white scroll-smooth"
          >
            {/* Mini site header */}
            <div className="sticky top-0 z-10 px-5 py-3 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB] flex items-center justify-between text-[11px]">
              <span className="font-serif font-semibold text-[#0B0D12] tracking-tight">
                {project.client}
              </span>
              <span className="text-[#5B616E]">Accueil · Expertises · Contact</span>
            </div>

            {/* Mini site hero */}
            <div className="relative h-44 sm:h-52 overflow-hidden bg-[#0B0D12]">
              <ResilientImage
                src={project.screenshotUrl}
                alt={project.title}
                fallbackLabel={project.client}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/85 via-[#0B0D12]/35 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <p className="text-[11px] text-[#E2BC56]">{project.mockSections[0].eyebrow}</p>
                <p className="font-serif text-base sm:text-lg font-semibold leading-snug mt-0.5">
                  {project.mockSections[0].heading}
                </p>
              </div>
            </div>

            {/* Scrollable mini site sections */}
            <div className="divide-y divide-[#E5E7EB]">
              {project.mockSections.map((sec, idx) => (
                <div
                  key={idx}
                  className={`px-5 py-5 ${idx % 2 === 1 ? 'bg-[#F5F6F8]' : 'bg-white'}`}
                >
                  <p className="text-[11px] text-[#8C6812]">{sec.eyebrow}</p>
                  <p className="font-serif text-sm sm:text-base font-semibold text-[#0B0D12] mt-1">
                    {sec.heading}
                  </p>
                  <p className="text-xs text-[#5B616E] mt-1.5 leading-relaxed">{sec.body}</p>
                  {sec.metricValue && (
                    <div className="mt-3 pt-2.5 border-t border-[#E5E7EB] flex items-baseline justify-between">
                      <span className="text-[11px] text-[#5B616E]">{sec.metricLabel}</span>
                      <span className="font-serif text-sm font-semibold text-[#8C6812] tabular-nums">
                        {sec.metricValue}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Scroll hint footer */}
            <div className="px-5 py-3 bg-[#0B0D12] text-white/80 text-[11px] flex items-center justify-between">
              <span>© {project.year} {project.client}</span>
              <span className="text-[#E2BC56]">Réalisé par EINSOF DIGIT</span>
            </div>
          </div>
        ) : (
          <div className="relative w-full h-full bg-[#F5F6F8]">
            <ResilientImage
              src={project.screenshotUrl}
              alt={`${project.title} — capture d'écran`}
              fallbackLabel={project.client}
              className="w-full h-full object-cover"
            />
            {isWeb && iframeFailed && (
              <div className="absolute bottom-3 left-3 right-3 px-3 py-2 bg-white/95 border border-[#E5E7EB] text-xs text-[#1E222B] flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-[#8C6812] shrink-0" aria-hidden="true" />
                <span>Capture de substitution affichée (le site tiers limite l’inclusion en cadre).</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface ProjectPreviewModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectPreviewModal: React.FC<ProjectPreviewModalProps> = ({ project, onClose }) => {
  if (!project) return null;
  const isWeb = project.category === 'site-web';
  const safeUrl = isSafeHttpUrl(project.url) ? project.url : '#';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 bg-[#0B0D12]/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white border border-[#C89B2B]/60 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-start justify-between gap-4 bg-[#F5F6F8]">
          <div>
            <p className="text-xs text-[#8C6812]">
              {isWeb ? 'Site web' : 'Logiciel & application'} · {project.sector} · {project.year}
            </p>
            <h2 id="project-modal-title" className="font-serif text-2xl font-semibold text-[#0B0D12] mt-0.5">
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'aperçu du projet"
            className="w-10 h-10 flex items-center justify-center border border-[#E5E7EB] bg-white text-[#0B0D12] hover:border-[#C89B2B] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <InteractiveProjectPreview project={project} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="md:col-span-2">
              <p className="text-sm text-[#1E222B] leading-relaxed">{project.shortDescription}</p>
              <p className="text-xs text-[#5B616E] mt-3">
                Technologies : {project.technologies.join(' · ')}
              </p>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-[#E5E7EB] pt-4 md:pt-0 md:pl-6 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B616E]">Client</p>
                <p className="text-sm font-semibold text-[#0B0D12]">{project.client}</p>
                <p className="text-xs text-[#5B616E] mt-3">Résultat obtenu</p>
                <p className="text-sm font-medium text-[#8C6812]">{project.resultsHighlight}</p>
              </div>
              {isWeb && safeUrl !== '#' && (
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold-fill inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B0D12] text-white border border-[#0B0D12] text-xs font-semibold whitespace-nowrap"
                >
                  Visiter le site
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
