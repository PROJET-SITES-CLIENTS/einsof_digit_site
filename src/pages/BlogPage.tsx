import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, Check, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSeo } from '../hooks/usePageSeo';
import type { Article } from '../types/einsof';
import { formatDateFr } from '../utils/einsof';
import { Breadcrumb } from '../components/Layout';
import { ResilientImage } from '../components/ResilientImage';

export const BlogPage: React.FC = () => {
  const { categories, pushSubscribed, subscribeToPush } = useSite();
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [pushFeedback, setPushFeedback] = useState<string | null>(null);

  usePageSeo({
    path: '/blog',
    fallbackTitle: 'Blog SEO, web & marketing digital Guinée | EINSOF',
    fallbackDescription:
      'Conseils d’experts sur la création de site web, le référencement naturel, les logiciels de gestion et les réseaux sociaux à Conakry.',
  });

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: '6',
    });
    if (category !== 'all') params.set('category', category);
    if (query.trim()) params.set('q', query.trim());

    void fetch(`/api/articles?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { items: [], totalPages: 1 }))
      .then((data: { items: Article[]; totalPages: number }) => {
        setArticles(data.items || []);
        setTotalPages(data.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [page, category, query]);

  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name || slug;

  const handleSubscribe = async () => {
    const res = await subscribeToPush();
    setPushFeedback(res.message);
  };

  return (
    <div className="bg-white text-[#0B0D12]">
      <section className="relative obsidian-hero-bg text-white border-b border-white/[0.08] py-16 sm:py-22 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 grid-fade-dark pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumb items={[{ label: 'Accueil', to: '/' }, { label: 'Blog' }]} onDark />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F0D47A] mb-4">
                Journal &amp; SEO
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-[-0.025em]">
                Le journal <span className="metallic-gold-text">digital</span> d’EINSOF DIGIT
              </h1>
              <p className="mt-4 text-base text-white/65 leading-relaxed">
                Stratégie web, tarifs transparents, logiciels métiers, SEO en Guinée et marketing social. Chaque nouvel article est notifié automatiquement aux abonnés.
              </p>
            </div>

            <div className="w-full lg:w-80">
              <label htmlFor="blog-search" className="sr-only">
                Rechercher un article
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="blog-search"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Rechercher un sujet, mot-clé…"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0B0D12] border border-white/15 text-sm text-white placeholder:text-white/40 focus:border-[#F0D47A] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Categories filter bar */}
          <div className="mt-9 flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5E7EB] w-fit max-w-full">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setPage(1);
              }}
              className={`px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
                category === 'all'
                  ? 'bg-[#0B0D12] text-white'
                  : 'text-[#5B616E] hover:text-[#0B0D12]'
              }`}
            >
              Tous les articles
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setPage(1);
                }}
                className={`px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  category === cat.slug
                    ? 'bg-[#0B0D12] text-white'
                    : 'text-[#5B616E] hover:text-[#0B0D12]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 bg-[#F5F6F8] border border-[#E5E7EB] animate-pulse" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="py-16 text-center bg-[#F5F6F8] border border-[#E5E7EB]">
              <p className="font-serif text-xl text-[#0B0D12]">Aucun article trouvé.</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setQuery('');
                  setPage(1);
                }}
                className="mt-4 px-5 py-2 bg-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
              >
                Afficher tous les articles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map((art) => (
                <article
                  key={art.id}
                  className="group bg-white border border-[#E5E7EB] hover:border-[#C89B2B] transition-colors flex flex-col overflow-hidden"
                >
                  <Link to={`/blog/${art.slug}`} className="block h-56 overflow-hidden bg-[#F5F6F8]">
                    <ResilientImage
                      src={art.coverImage}
                      alt={art.coverAlt || art.title}
                      fallbackLabel={art.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#5B616E]">
                        <span className="text-[#8C6812] font-medium">
                          {categoryName(art.categorySlug)}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{formatDateFr(art.publishedAt)}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{art.readingTimeMinutes} min</span>
                      </p>
                      <h2 className="font-serif text-2xl font-semibold text-[#0B0D12] mt-2.5 leading-snug group-hover:text-[#8C6812] transition-colors">
                        <Link to={`/blog/${art.slug}`}>{art.title}</Link>
                      </h2>
                      <p className="mt-3 text-sm text-[#5B616E] leading-relaxed line-clamp-3">
                        {art.excerpt}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
                      <Link
                        to={`/blog/${art.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0D12] group-hover:text-[#8C6812]"
                      >
                        Lire l’article
                        <ArrowRight className="w-3.5 h-3.5 text-[#C89B2B]" aria-hidden="true" />
                      </Link>
                      <span className="text-[11px] text-[#5B616E] tabular-nums">
                        {art.views.toLocaleString('fr-FR')} vues
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav aria-label="Pagination du blog" className="mt-14 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 border border-[#E5E7EB] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Précédent
              </button>
              <span className="px-4 text-xs text-[#5B616E] tabular-nums">
                Page {page} sur {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 border border-[#E5E7EB] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Suivant
              </button>
            </nav>
          )}

          {/* Elegant Push Notification Subscription Callout */}
          <div className="mt-20 p-8 sm:p-10 bg-[#F5F6F8] border border-[#C89B2B]/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">
                Recevez nos prochaines publications en avant-première
              </h2>
              <p className="mt-2 text-sm text-[#5B616E] leading-relaxed">
                Activez les notifications push de notre application web (Android, iOS et ordinateur) pour être alerté dès la parution d’un nouveau guide SEO ou d’une offre commerciale.
              </p>
              {pushFeedback && (
                <p role="status" className="mt-2.5 text-xs font-medium text-[#8C6812]">
                  {pushFeedback}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleSubscribe}
              disabled={pushSubscribed}
              className="btn-gold-fill inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-75"
            >
              {pushSubscribed ? (
                <>
                  <Check className="w-4 h-4 text-[#E2BC56]" aria-hidden="true" />
                  Abonné aux alertes
                </>
              ) : (
                <>
                  <Bell className="w-4 h-4 text-[#E2BC56]" aria-hidden="true" />
                  S’abonner aux notifications
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
