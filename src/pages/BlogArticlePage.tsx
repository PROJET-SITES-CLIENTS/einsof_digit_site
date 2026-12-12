import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bell, Check, Copy, Share2 } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSeo } from '../hooks/usePageSeo';
import type { Article } from '../types/einsof';
import { extractMarkdownToc, formatDateFr } from '../utils/einsof';
import { Breadcrumb } from '../components/Layout';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { ResilientImage } from '../components/ResilientImage';

export const BlogArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, pushSubscribed, subscribeToPush } = useSite();
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [pushMsg, setPushMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    void fetch(`/api/articles/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { article: Article; related: Article[] } | null) => {
        setArticle(data?.article ?? null);
        setRelated(data?.related ?? []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const toc = useMemo(() => (article ? extractMarkdownToc(article.content) : []), [article]);

  const jsonLd = useMemo(() => {
    if (!article) return undefined;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@type': 'Article',
        headline: article.title,
        description: article.metaDescription || article.excerpt,
        image: article.coverImage,
        datePublished: article.publishedAt || article.updatedAt,
        dateModified: article.updatedAt,
        author: { '@type': 'Organization', name: article.authorName || 'EINSOF DIGIT' },
        publisher: { '@type': 'Organization', name: 'EINSOF DIGIT' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
          { '@type': 'ListItem', position: 3, name: article.title, item: `${origin}/blog/${article.slug}` },
        ],
      },
    ];
  }, [article]);

  usePageSeo({
    path: `/blog/${slug || ''}`,
    fallbackTitle: article?.metaTitle || article?.title || 'Article | EINSOF DIGIT',
    fallbackDescription: article?.metaDescription || article?.excerpt || 'Blog EINSOF DIGIT Conakry.',
    ogImage: article?.ogImage || article?.coverImage,
    ogType: 'article',
    jsonLd,
  });

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const categoryName = (cSlug: string) =>
    categories.find((c) => c.slug === cSlug)?.name || cSlug;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-24 space-y-4">
        <div className="h-6 w-40 bg-[#F2F2F2] animate-pulse" />
        <div className="h-12 w-full bg-[#F2F2F2] animate-pulse" />
        <div className="h-80 w-full bg-[#F2F2F2] animate-pulse" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-28 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#0B0D12]">Article introuvable</h1>
        <p className="mt-3 text-sm text-[#5B616E]">
          Cet article n’existe plus ou n’est pas encore publié.
        </p>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#8C6812] underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au blog
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-white text-[#0B0D12]">
      {/* Article header */}
      <header className="bg-[#F5F6F8] border-b border-[#E5E7EB] py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Breadcrumb
            items={[
              { label: 'Accueil', to: '/' },
              { label: 'Blog', to: '/blog' },
              { label: categoryName(article.categorySlug) },
            ]}
          />
          <p className="text-xs text-[#5B616E]">
            <span className="text-[#8C6812] font-semibold">{categoryName(article.categorySlug)}</span>
            <span aria-hidden="true"> · </span>
            <span>Publié le {formatDateFr(article.publishedAt)}</span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{article.readingTimeMinutes} min de lecture</span>
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0B0D12] mt-4 leading-[1.14]">
            {article.title}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#5B616E] leading-relaxed">
            {article.excerpt}
          </p>
          <p className="mt-5 text-xs text-[#5B616E]">Par {article.authorName}</p>
        </div>
      </header>

      {/* Cover image */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8 -mt-2 pt-10">
        <div className="aspect-[16/9] max-h-[500px] w-full overflow-hidden border border-[#E5E7EB] bg-[#F5F6F8]">
          <ResilientImage
            src={article.coverImage}
            alt={article.coverAlt || article.title}
            fallbackLabel={article.title}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Body + Sticky Sommaire (Table of Contents) */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-18 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Sidebar: TOC + Share + Push */}
        <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-28 lg:self-start order-2 lg:order-1">
          {toc.length > 0 && (
            <div className="p-6 bg-[#F5F6F8] border border-[#E5E7EB]">
              <h2 className="font-serif text-base font-semibold text-[#0B0D12] mb-3">
                Sommaire
              </h2>
              <nav aria-label="Sommaire de l'article">
                <ul className="space-y-2 text-xs">
                  {toc.map((h) => (
                    <li key={h.id} className={h.level === 3 ? 'pl-3.5' : ''}>
                      <a
                        href={`#${h.id}`}
                        className="text-[#5B616E] hover:text-[#8C6812] transition-colors leading-snug block"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          )}

          {/* Share buttons */}
          <div className="p-6 border border-[#E5E7EB] bg-white">
            <h2 className="font-serif text-base font-semibold text-[#0B0D12] flex items-center gap-2 mb-3">
              <Share2 className="w-4 h-4 text-[#C89B2B]" aria-hidden="true" />
              Partager cet article
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5E7EB] text-xs font-medium text-[#0B0D12] hover:border-[#C89B2B] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#8C6812]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Lien copié' : 'Copier le lien'}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${article.title} — ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 border border-[#E5E7EB] text-xs font-medium text-[#0B0D12] hover:border-[#C89B2B]"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 border border-[#E5E7EB] text-xs font-medium text-[#0B0D12] hover:border-[#C89B2B]"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* Push subscription invite */}
          <div className="p-6 bg-[#0B0D12] text-white border border-[#C89B2B]/45">
            <h2 className="font-serif text-base font-semibold text-[#E2BC56]">
              Ne manquez aucun article
            </h2>
            <p className="mt-2 text-xs text-white/75 leading-relaxed">
              Recevez une alerte discrète dès qu’EINSOF DIGIT publie un nouveau guide.
            </p>
            <button
              type="button"
              disabled={pushSubscribed}
              onClick={async () => {
                const res = await subscribeToPush();
                setPushMsg(res.message);
              }}
              className="mt-4 w-full py-2.5 bg-[#C89B2B] text-[#0B0D12] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#E2BC56] cursor-pointer disabled:opacity-75"
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              {pushSubscribed ? 'Abonnement actif' : 'Activer les alertes'}
            </button>
            {pushMsg && <p className="mt-2 text-[11px] text-[#E2BC56]">{pushMsg}</p>}
          </div>
        </aside>

        {/* Main prose */}
        <div className="lg:col-span-8 order-1 lg:order-2">
          <MarkdownRenderer content={article.content} />

          {article.tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-[#E5E7EB] text-xs text-[#5B616E]">
              Mots-clés : {article.tags.join(' · ')}
            </div>
          )}

          <div className="mt-10 p-7 bg-[#F5F6F8] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif text-xl font-semibold text-[#0B0D12]">
                Un projet digital à lancer en Guinée ?
              </p>
              <p className="text-sm text-[#5B616E] mt-1">
                Discutons de vos objectifs et recevez un devis détaillé en GNF.
              </p>
            </div>
            <Link
              to="/contact"
              className="btn-gold-fill inline-flex items-center gap-2 px-5 py-3 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold whitespace-nowrap"
            >
              Demander un devis
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#F5F6F8] border-t border-[#E5E7EB]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] mb-8">
              Articles liés
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/blog/${r.slug}`}
                  className="group bg-white border border-[#E5E7EB] hover:border-[#C89B2B] p-6 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-[#8C6812]">{categoryName(r.categorySlug)}</p>
                    <h3 className="font-serif text-lg font-semibold text-[#0B0D12] mt-2 group-hover:text-[#8C6812] transition-colors">
                      {r.title}
                    </h3>
                  </div>
                  <p className="mt-4 text-xs text-[#5B616E] tabular-nums">
                    {formatDateFr(r.publishedAt)} · {r.readingTimeMinutes} min
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
};
