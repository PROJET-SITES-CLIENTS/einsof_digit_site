import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, Orbit } from 'lucide-react';
import type { MediaItem, Project, ProjectCategory } from '../types/einsof';
import { usePageSeo } from '../hooks/usePageSeo';
import { Breadcrumb } from '../components/Layout';
import { CircularCarousel } from '../components/CircularCarousel';
import {
  InteractiveProjectPreview,
  ProjectPreviewModal,
} from '../components/InteractiveProjectPreview';
import { ResilientImage } from '../components/ResilientImage';

export const PortfolioPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProjectCategory>('all');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('grid');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'production' | 'evenement'>('all');

  usePageSeo({
    path: '/portfolio',
    fallbackTitle: 'Portfolio & réalisations web Conakry | EINSOF DIGIT',
    fallbackDescription:
      'Explorez nos sites web avec aperçu interactif navigable, nos logiciels métiers livrés et notre galerie média en Guinée.',
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/projects').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/media/public').then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([projData, medData]: [Project[], MediaItem[]]) => {
        setProjects(projData);
        setMedia(medData);
      })
      .finally(() => setLoading(false));
  }, []);

  const sectors = useMemo(() => {
    const set = new Set(projects.map((p) => p.sector));
    return ['all', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (sectorFilter !== 'all' && p.sector !== sectorFilter) return false;
      return true;
    });
  }, [projects, categoryFilter, sectorFilter]);

  const webProjects = filtered.filter((p) => p.category === 'site-web');
  const softwareProjects = filtered.filter((p) => p.category === 'logiciel');

  const galleryMedia = useMemo(() => {
    const relevant = media.filter((m) => m.collection === 'production' || m.collection === 'evenement');
    if (mediaFilter === 'all') return relevant;
    return relevant.filter((m) => m.collection === mediaFilter);
  }, [media, mediaFilter]);

  return (
    <div className="bg-white text-[#0B0D12]">
      {/* Obsidian Header */}
      <section className="relative obsidian-hero-bg text-white border-b border-white/[0.08] py-16 sm:py-22 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 grid-fade-dark pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumb items={[{ label: 'Accueil', to: '/' }, { label: 'Portfolio' }]} onDark />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F0D47A] mb-4">
                Galerie interactive
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-[-0.025em]">
                Galerie des <span className="metallic-gold-text">réalisations</span>
              </h1>
              <p className="mt-4 text-base text-white/65 leading-relaxed">
                Faites défiler directement nos sites web dans leur cadre d’aperçu interactif navigable, ou découvrez nos logiciels métiers et applications mobiles déployés en Guinée.
              </p>
            </div>

            {/* Dual View Mode Switch */}
            <div className="inline-flex items-center p-1 bg-[#0B0D12] border border-white/15 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'grid'
                    ? 'metallic-gold-bg text-[#050608]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                Grille filtrable
              </button>
              <button
                type="button"
                onClick={() => setViewMode('carousel')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'carousel'
                    ? 'metallic-gold-bg text-[#050608]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
                Carrousel circulaire
              </button>
            </div>
          </div>

          {/* Interactive Filters */}
          <div className="mt-10 pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5E7EB]">
              {[
                { key: 'all' as const, label: 'Toutes les réalisations' },
                { key: 'site-web' as const, label: 'Sites web' },
                { key: 'logiciel' as const, label: 'Logiciels et applications' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategoryFilter(tab.key)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    categoryFilter === tab.key
                      ? 'bg-[#C89B2B] text-[#0B0D12] font-semibold'
                      : 'text-[#5B616E] hover:text-[#0B0D12]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sector-select" className="text-xs text-[#5B616E]">
                Secteur :
              </label>
              <select
                id="sector-select"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-[#E5E7EB] text-[#0B0D12] focus:border-[#C89B2B]"
              >
                {sectors.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec === 'all' ? 'Tous les secteurs' : sec}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Showcase */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-[420px] bg-[#F5F6F8] border border-[#E5E7EB] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center border border-[#E5E7EB] bg-[#F5F6F8]">
              <p className="font-serif text-xl text-[#0B0D12]">
                Aucune réalisation ne correspond à ces filtres.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setSectorFilter('all');
                }}
                className="mt-4 px-5 py-2 bg-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : viewMode === 'carousel' ? (
            <CircularCarousel
              projects={filtered}
              onSelectProject={(project) => setSelectedProject(project)}
            />
          ) : (
            <div className="space-y-20">
              {/* Category 1: Sites web */}
              {(categoryFilter === 'all' || categoryFilter === 'site-web') && webProjects.length > 0 && (
                <div>
                  <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#E5E7EB] mb-8">
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12]">
                      Sites web
                    </h2>
                    <span className="text-xs text-[#5B616E] tabular-nums">
                      {webProjects.length} projet{webProjects.length > 1 ? 's' : ''} · Aperçu défilable intégré
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {webProjects.map((project) => (
                      <article key={project.id} className="flex flex-col bg-white">
                        <InteractiveProjectPreview
                          project={project}
                          compact
                          onExpand={() => setSelectedProject(project)}
                        />
                        <div className="pt-5 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-xs text-[#5B616E]">
                              <span className="text-[#8C6812] font-medium">{project.sector}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{project.client}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="tabular-nums">{project.year}</span>
                            </p>
                            <h3 className="font-serif text-xl font-semibold text-[#0B0D12] mt-1.5">
                              {project.title}
                            </h3>
                            <p className="mt-2 text-sm text-[#5B616E] leading-relaxed">
                              {project.shortDescription}
                            </p>
                          </div>
                          <div className="mt-4 pt-3 border-t border-[#E5E7EB] space-y-2">
                            <p className="text-xs text-[#5B616E]">
                              {project.technologies.join(' · ')}
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="text-xs font-semibold text-[#0B0D12] hover:text-[#8C6812] transition-colors cursor-pointer"
                            >
                              Ouvrir en plein écran →
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* Category 2: Logiciels et applications */}
              {(categoryFilter === 'all' || categoryFilter === 'logiciel') &&
                softwareProjects.length > 0 && (
                  <div>
                    <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#E5E7EB] mb-8">
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12]">
                        Logiciels et applications
                      </h2>
                      <span className="text-xs text-[#5B616E] tabular-nums">
                        {softwareProjects.length} solution{softwareProjects.length > 1 ? 's' : ''} métier
                      </span>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {softwareProjects.map((project) => (
                        <article
                          key={project.id}
                          className="border border-[#C89B2B]/40 bg-white flex flex-col overflow-hidden hover:border-[#C89B2B] transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="block h-56 w-full overflow-hidden bg-[#F5F6F8] text-left cursor-pointer"
                          >
                            <ResilientImage
                              src={project.screenshotUrl}
                              alt={`${project.title} — ${project.client}`}
                              fallbackLabel={project.client}
                              className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                            />
                          </button>
                          <div className="p-6 flex-1 flex flex-col justify-between">
                            <div>
                              <p className="text-xs text-[#5B616E]">
                                <span className="text-[#8C6812] font-medium">{project.sector}</span>
                                <span aria-hidden="true"> · </span>
                                <span>{project.client}</span>
                              </p>
                              <h3 className="font-serif text-xl font-semibold text-[#0B0D12] mt-1.5">
                                {project.title}
                              </h3>
                              <p className="mt-2 text-sm text-[#5B616E] leading-relaxed">
                                {project.shortDescription}
                              </p>
                            </div>
                            <div className="mt-5 pt-3 border-t border-[#E5E7EB] space-y-2">
                              <p className="text-xs font-medium text-[#8C6812]">
                                {project.resultsHighlight}
                              </p>
                              <p className="text-xs text-[#5B616E]">
                                {project.technologies.join(' · ')}
                              </p>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      </section>

      {/* Secondary section: Galerie média (fed from /admin) */}
      {galleryMedia.length > 0 && (
        <section className="py-18 sm:py-24 bg-[#F5F6F8] border-t border-[#E5E7EB]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <div className="w-12 h-0.5 bg-[#C89B2B] mb-4" aria-hidden="true" />
                <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#0B0D12]">
                  Galerie média
                </h2>
                <p className="mt-2 text-sm text-[#5B616E]">
                  Coulisses de nos productions photo/vidéo et couvertures d’événements à Conakry.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-white border border-[#E5E7EB]">
                {[
                  { key: 'all' as const, label: 'Tout' },
                  { key: 'production' as const, label: 'Productions' },
                  { key: 'evenement' as const, label: 'Événements' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setMediaFilter(f.key)}
                    className={`px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                      mediaFilter === f.key
                        ? 'bg-[#0B0D12] text-white'
                        : 'text-[#5B616E] hover:text-[#0B0D12]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {galleryMedia.map((m) => (
                <figure key={m.id} className="bg-white border border-[#E5E7EB] overflow-hidden">
                  <div className="h-52 overflow-hidden bg-[#F5F6F8]">
                    <ResilientImage
                      src={m.url}
                      alt={m.alt || m.title}
                      fallbackLabel={m.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="p-3.5">
                    <p className="text-xs font-medium text-[#0B0D12] truncate">{m.title}</p>
                    <p className="text-[11px] text-[#5B616E] mt-0.5">
                      {m.collection === 'production' ? 'Production' : 'Événement'} · {m.format}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <ProjectPreviewModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};
