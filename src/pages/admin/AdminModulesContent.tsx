import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Globe,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  Article,
  ArticleStatus,
  Category,
  MediaItem,
  Project,
  ProjectCategory,
  ProjectPreviewMode,
} from '../../types/einsof';
import { evaluateSeoMeta, formatDateFr, slugify } from '../../utils/einsof';
import { ResilientImage } from '../../components/ResilientImage';

interface ModuleProps {
  token: string;
  notify: (msg: string) => void;
  askDelete: (label: string, onConfirm: () => Promise<void>) => void;
}

const DEFAULT_COVER = '/src/assets/images/service_web_design_1796527856668.jpg';

// ========================
// 1. ARTICLES (BLOG) MODULE
// ========================
export const ArticlesModule: React.FC<ModuleProps> = ({ token, notify, askDelete }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [categorySlug, setCategorySlug] = useState('sites-web-seo');
  const [tagsRaw, setTagsRaw] = useState('');
  const [coverImage, setCoverImage] = useState(DEFAULT_COVER);
  const [coverAlt, setCoverAlt] = useState('');
  const [status, setStatus] = useState<ArticleStatus>('draft');
  const [scheduledAt, setScheduledAt] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [autoSavedLabel, setAutoSavedLabel] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/articles', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { articles: Article[]; categories: Category[] };
        setArticles(data.articles);
        setCategories(data.categories);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  // Auto-save draft indicator every 15 seconds while editing
  useEffect(() => {
    if (!editingId || !title.trim() || content.trim().length < 10) return;
    const t = setTimeout(() => {
      try {
        window.sessionStorage.setItem(
          `einsof_draft_${editingId}`,
          JSON.stringify({ title, content, excerpt, updatedAt: new Date().toLocaleTimeString('fr-FR') })
        );
        setAutoSavedLabel(`Brouillon sauvegardé à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`);
      } catch {
        // ignore
      }
    }, 3500);
    return () => clearTimeout(t);
  }, [editingId, title, content, excerpt]);

  const startNew = () => {
    setEditingId('new');
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContent('## Introduction\n\nRédigez votre article optimisé pour le référencement naturel en Guinée.\n');
    setCategorySlug(categories[0]?.slug || 'sites-web-seo');
    setTagsRaw('création site web Conakry, agence digitale Guinée');
    setCoverImage(DEFAULT_COVER);
    setCoverAlt('');
    setStatus('draft');
    setScheduledAt('');
    setMetaTitle('');
    setMetaDescription('');
    setAutoSavedLabel(null);
  };

  const startEdit = (art: Article) => {
    setEditingId(art.id);
    setTitle(art.title);
    setSlug(art.slug);
    setExcerpt(art.excerpt);
    setContent(art.content);
    setCategorySlug(art.categorySlug);
    setTagsRaw(art.tags.join(', '));
    setCoverImage(art.coverImage);
    setCoverAlt(art.coverAlt);
    setStatus(art.status);
    setScheduledAt(art.scheduledAt ? art.scheduledAt.slice(0, 16) : '');
    setMetaTitle(art.metaTitle);
    setMetaDescription(art.metaDescription);
    setAutoSavedLabel(null);
  };

  const insertFormat = (before: string, after = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || 'texte';
    const next = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  };

  const handleSave = async (e: React.FormEvent, overrideStatus?: ArticleStatus) => {
    e.preventDefault();
    const finalStatus = overrideStatus ?? status;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || slugify(title),
        excerpt: excerpt.trim(),
        content,
        categorySlug,
        tags: tagsRaw
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        coverImage: coverImage.trim(),
        coverAlt: coverAlt.trim() || title.trim(),
        status: finalStatus,
        scheduledAt: finalStatus === 'scheduled' && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        metaTitle: metaTitle.trim() || title.trim().slice(0, 60),
        metaDescription: metaDescription.trim() || excerpt.trim().slice(0, 155),
      };
      const isNew = editingId === 'new';
      const url = isNew ? '/api/admin/articles' : `/api/admin/articles/${editingId}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { pushSent?: boolean; error?: string };
      if (!res.ok) {
        notify(json.error || 'Erreur lors de l’enregistrement.');
        return;
      }
      notify(
        json.pushSent
          ? 'Article publié et notification push envoyée automatiquement aux abonnés.'
          : 'Article enregistré avec succès.'
      );
      setEditingId(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const seoAudit = evaluateSeoMeta(metaTitle || title, metaDescription || excerpt);

  if (editingId) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">
              {editingId === 'new' ? 'Nouvel article de blog' : 'Modifier l’article'}
            </h2>
            {autoSavedLabel && <p className="text-xs text-[#8C6812] mt-0.5">{autoSavedLabel}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2 border border-[#E5E7EB] text-xs font-medium text-[#0B0D12] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#0B0D12] text-xs font-semibold text-[#0B0D12] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Enregistrer
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={(e) => void handleSave(e, 'published')}
              className="btn-gold-fill inline-flex items-center gap-1.5 px-5 py-2 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
            >
              Publier &amp; notifier
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div>
              <label htmlFor="art-title" className="block text-xs font-semibold mb-1">
                Titre de l’article *
              </label>
              <input
                id="art-title"
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (editingId === 'new') setSlug(slugify(e.target.value));
                }}
                placeholder="Ex. Guide complet du référencement naturel à Conakry"
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm bg-white focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="art-excerpt" className="block text-xs font-semibold mb-1">
                Chapeau / résumé
              </label>
              <textarea
                id="art-excerpt"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full px-3.5 py-2 border border-[#E5E7EB] text-sm bg-white focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <label htmlFor="art-content" className="text-xs font-semibold">
                  Contenu éditorial (Markdown) *
                </label>
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { label: 'H2', action: () => insertFormat('\n## ', '\n') },
                    { label: 'H3', action: () => insertFormat('\n### ', '\n') },
                    { label: 'Gras', action: () => insertFormat('**', '**') },
                    { label: 'Italique', action: () => insertFormat('*', '*') },
                    { label: 'Liste', action: () => insertFormat('\n- ') },
                    { label: 'Citation', action: () => insertFormat('\n> ') },
                    { label: 'Lien', action: () => insertFormat('[', '](https://)') },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={btn.action}
                      className="px-2 py-1 text-[11px] bg-[#F5F6F8] border border-[#E5E7EB] text-[#0B0D12] hover:border-[#C89B2B] cursor-pointer"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                ref={textareaRef}
                id="art-content"
                rows={14}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3.5 py-3 border border-[#E5E7EB] text-sm bg-white leading-relaxed focus:border-[#C89B2B] focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 bg-[#F5F6F8] border border-[#E5E7EB] space-y-3">
              <h3 className="font-serif text-base font-semibold">Publication</h3>
              <div>
                <label htmlFor="art-status" className="block text-xs font-medium mb-1">Statut</label>
                <select
                  id="art-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                >
                  <option value="draft">Brouillon</option>
                  <option value="scheduled">Programmé</option>
                  <option value="published">Publié</option>
                </select>
              </div>
              {status === 'scheduled' && (
                <div>
                  <label htmlFor="art-sched" className="block text-xs font-medium mb-1">
                    Date de publication
                  </label>
                  <input
                    id="art-sched"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                  />
                </div>
              )}
              <div>
                <label htmlFor="art-cat" className="block text-xs font-medium mb-1">Catégorie</label>
                <select
                  id="art-cat"
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="art-slug" className="block text-xs font-medium mb-1">Slug URL</label>
                <input
                  id="art-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                />
              </div>
              <div>
                <label htmlFor="art-tags" className="block text-xs font-medium mb-1">
                  Tags (séparés par virgule)
                </label>
                <input
                  id="art-tags"
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                />
              </div>
              <div>
                <label htmlFor="art-cover" className="block text-xs font-medium mb-1">
                  Image à la une (URL)
                </label>
                <input
                  id="art-cover"
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                />
              </div>
            </div>

            <div className="p-4 bg-[#F5F6F8] border border-[#E5E7EB] space-y-3">
              <h3 className="font-serif text-base font-semibold">SEO de l’article</h3>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="art-mtitle" className="font-medium">Balise Title</label>
                  <span className={`tabular-nums ${seoAudit.titleStatus === 'too_long' ? 'text-red-700 font-semibold' : 'text-[#5B616E]'}`}>
                    {seoAudit.titleLength} / 60
                  </span>
                </div>
                <input
                  id="art-mtitle"
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="60 caractères max."
                  className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="art-mdesc" className="font-medium">Méta-description</label>
                  <span className={`tabular-nums ${seoAudit.descriptionStatus === 'too_long' ? 'text-red-700 font-semibold' : 'text-[#5B616E]'}`}>
                    {seoAudit.descriptionLength} / 155
                  </span>
                </div>
                <textarea
                  id="art-mdesc"
                  rows={3}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="155 caractères max."
                  className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">Articles du blog</h2>
          <p className="text-xs text-[#5B616E] mt-0.5">
            La publication d’un article déclenche l’envoi automatique d’une notification push aux abonnés.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="btn-gold-fill inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Nouvel article
        </button>
      </div>

      {loading ? (
        <div className="h-48 bg-[#F5F6F8] border border-[#E5E7EB] animate-pulse" />
      ) : (
        <div className="overflow-x-auto border border-[#E5E7EB] bg-white">
          <table className="w-full text-left border-collapse min-w-[640px] text-sm">
            <thead>
              <tr className="bg-[#F5F6F8] border-b border-[#E5E7EB] text-xs font-semibold text-[#5B616E]">
                <th className="py-3 px-4">Titre</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Vues</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {articles.map((art) => (
                <tr key={art.id} className="hover:bg-[#F5F6F8]/60">
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#0B0D12]">{art.title}</p>
                    <p className="text-xs text-[#5B616E]">/blog/{art.slug}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {art.status === 'published' ? (
                      <span className="text-[#8C6812] font-semibold">Publié</span>
                    ) : art.status === 'scheduled' ? (
                      <span className="text-[#0B0D12] font-medium">Programmé</span>
                    ) : (
                      <span className="text-[#5B616E]">Brouillon</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#5B616E] tabular-nums">
                    {formatDateFr(art.publishedAt || art.updatedAt)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-right tabular-nums text-[#1E222B]">
                    {art.views.toLocaleString('fr-FR')}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(art)}
                        aria-label={`Modifier ${art.title}`}
                        className="p-1.5 text-[#5B616E] hover:text-[#0B0D12] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Supprimer ${art.title}`}
                        onClick={() =>
                          askDelete(`l’article « ${art.title} »`, async () => {
                            await fetch(`/api/admin/articles/${art.id}`, {
                              method: 'DELETE',
                              headers: { Authorization: `Bearer ${token}` },
                            });
                            notify('Article supprimé.');
                            await load();
                          })
                        }
                        className="p-1.5 text-[#5B616E] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ========================
// 2. PORTFOLIO MODULE
// ========================
export const PortfolioModule: React.FC<ModuleProps> = ({ token, notify, askDelete }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('site-web');
  const [sector, setSector] = useState('Services & Conseil');
  const [url, setUrl] = useState('https://');
  const [previewMode, setPreviewMode] = useState<ProjectPreviewMode>('iframe');
  const [screenshotUrl, setScreenshotUrl] = useState('/src/assets/images/portfolio_bank_preview_1796527858858.jpg');
  const [shortDescription, setShortDescription] = useState('');
  const [techRaw, setTechRaw] = useState('React, TypeScript, PostgreSQL');
  const [resultsHighlight, setResultsHighlight] = useState('');
  const [year, setYear] = useState('2026');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [published, setPublished] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [frameAllowed, setFrameAllowed] = useState<boolean | undefined>(undefined);
  const [checkingPreview, setCheckingPreview] = useState(false);
  const [previewNote, setPreviewNote] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch('/api/admin/projects', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setProjects((await res.json()) as Project[]);
  };

  useEffect(() => {
    void load();
  }, [token]);

  const openNew = () => {
    setEditingId('new');
    setTitle('');
    setClient('');
    setCategory('site-web');
    setSector('Finance & Services');
    setUrl('https://');
    setPreviewMode('iframe');
    setScreenshotUrl('/src/assets/images/portfolio_bank_preview_1796527858858.jpg');
    setShortDescription('');
    setTechRaw('React, TypeScript, Tailwind CSS');
    setResultsHighlight('');
    setYear('2026');
    setDisplayOrder(projects.length + 1);
    setPublished(true);
    setFeatured(true);
    setFrameAllowed(undefined);
    setPreviewNote(null);
  };

  const openEdit = (p: Project) => {
    setEditingId(p.id);
    setTitle(p.title);
    setClient(p.client);
    setCategory(p.category);
    setSector(p.sector);
    setUrl(p.url);
    setPreviewMode(p.previewMode);
    setScreenshotUrl(p.screenshotUrl);
    setShortDescription(p.shortDescription);
    setTechRaw(p.technologies.join(', '));
    setResultsHighlight(p.resultsHighlight);
    setYear(p.year);
    setDisplayOrder(p.displayOrder);
    setPublished(p.published);
    setFeatured(p.featured);
    setFrameAllowed(p.frameAllowed);
    setPreviewNote(null);
  };

  const checkUrlPreview = async () => {
    if (!url.startsWith('http')) {
      setPreviewNote('Veuillez saisir une URL commençant par https://');
      return;
    }
    setCheckingPreview(true);
    setPreviewNote(null);
    try {
      const res = await fetch(`/api/preview-check?url=${encodeURIComponent(url.trim())}`);
      const json = (await res.json()) as {
        frameAllowed?: boolean;
        reason?: string;
        error?: string;
      };
      if (!res.ok) {
        setPreviewNote(json.error || 'Vérification impossible.');
        return;
      }
      setFrameAllowed(Boolean(json.frameAllowed));
      setPreviewMode(json.frameAllowed ? 'iframe' : 'screenshot');
      setPreviewNote(json.reason || 'Aperçu analysé.');
    } finally {
      setCheckingPreview(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: title.trim(),
      client: client.trim(),
      category,
      sector: sector.trim(),
      url: url.trim() || 'https://example.com',
      previewMode: category === 'logiciel' ? 'screenshot' : previewMode,
      screenshotUrl: screenshotUrl.trim(),
      shortDescription: shortDescription.trim(),
      technologies: techRaw.split(',').map((t) => t.trim()).filter(Boolean),
      resultsHighlight: resultsHighlight.trim() || 'Livraison conforme aux objectifs',
      year: year.trim() || '2026',
      displayOrder: Number(displayOrder) || 1,
      published,
      featured,
      frameAllowed,
    };
    const isNew = editingId === 'new';
    const res = await fetch(isNew ? '/api/admin/projects' : `/api/admin/projects/${editingId}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      notify(err.error || 'Erreur lors de l’enregistrement.');
      return;
    }
    notify('Réalisation enregistrée dans le portfolio.');
    setEditingId(null);
    await load();
  };

  if (editingId) {
    return (
      <form onSubmit={save} className="space-y-5 max-w-3xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
          <h2 className="font-serif text-2xl font-semibold">
            {editingId === 'new' ? 'Ajouter une réalisation' : 'Modifier la réalisation'}
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2 border border-[#E5E7EB] text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-gold-fill px-5 py-2 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pr-title" className="block text-xs font-semibold mb-1">Titre *</label>
            <input
              id="pr-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>
          <div>
            <label htmlFor="pr-client" className="block text-xs font-semibold mb-1">Client *</label>
            <input
              id="pr-client"
              required
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>
          <div>
            <label htmlFor="pr-cat" className="block text-xs font-semibold mb-1">Catégorie</label>
            <select
              id="pr-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-sm"
            >
              <option value="site-web">Site web</option>
              <option value="logiciel">Logiciel / Application mobile</option>
            </select>
          </div>
          <div>
            <label htmlFor="pr-sec" className="block text-xs font-semibold mb-1">Secteur *</label>
            <input
              id="pr-sec"
              required
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>
        </div>

        {/* Project URL + auto preview detector */}
        <div className="p-4 bg-[#F5F6F8] border border-[#E5E7EB] space-y-2.5">
          <label htmlFor="pr-url" className="block text-xs font-semibold">
            Lien du projet (vérification automatique de l’aperçu navigable)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="pr-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://client-exemple.gn"
              className="flex-1 px-3 py-2 border border-[#E5E7EB] bg-white text-sm"
            />
            <button
              type="button"
              onClick={checkUrlPreview}
              disabled={checkingPreview}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0B0D12] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingPreview ? 'animate-spin' : ''}`} />
              Tester l’aperçu
            </button>
          </div>
          {previewNote && <p className="text-xs text-[#8C6812]">{previewNote}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pr-shot" className="block text-xs font-semibold mb-1">
              Capture d’écran de substitution / visuel *
            </label>
            <input
              id="pr-shot"
              required
              value={screenshotUrl}
              onChange={(e) => setScreenshotUrl(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>
          <div>
            <label htmlFor="pr-tech" className="block text-xs font-semibold mb-1">
              Technologies (séparées par virgule)
            </label>
            <input
              id="pr-tech"
              value={techRaw}
              onChange={(e) => setTechRaw(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="pr-desc" className="block text-xs font-semibold mb-1">
            Description courte *
          </label>
          <textarea
            id="pr-desc"
            required
            rows={3}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label htmlFor="pr-year" className="block text-xs font-semibold mb-1">Année</label>
            <input
              id="pr-year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="pr-order" className="block text-xs font-semibold mb-1">Ordre</label>
            <input
              id="pr-order"
              type="number"
              min={1}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="pr-res" className="block text-xs font-semibold mb-1">Résultat clé</label>
            <input
              id="pr-res"
              value={resultsHighlight}
              onChange={(e) => setResultsHighlight(e.target.value)}
              placeholder="+120 % de contacts"
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            Publié sur le portfolio public
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            En vedette dans le carrousel circulaire de l’Accueil
          </label>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">Portfolio</h2>
          <p className="text-xs text-[#5B616E] mt-0.5">
            Gérez vos sites web (avec aperçu navigable) et vos logiciels métiers.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="btn-gold-fill inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Ajouter une réalisation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((p) => (
          <div key={p.id} className="bg-white border border-[#E5E7EB] flex flex-col overflow-hidden">
            <div className="h-40 bg-[#F5F6F8] relative overflow-hidden">
              <ResilientImage src={p.screenshotUrl} alt={p.title} className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 px-2 py-0.5 bg-white/95 text-[11px] font-medium text-[#0B0D12] border border-[#E5E7EB]">
                #{p.displayOrder} · {p.category === 'site-web' ? 'Site web' : 'Logiciel'}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#8C6812]">{p.sector} · {p.client}</p>
                <h3 className="font-serif text-lg font-semibold text-[#0B0D12] mt-1">{p.title}</h3>
                <p className="text-xs text-[#5B616E] mt-1">
                  {p.published ? 'Publié' : 'Masqué'} · {p.featured ? 'Carrousel accueil' : 'Grille uniquement'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E5E7EB] flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#5B616E]">
                  <Globe className="w-3 h-3 text-[#C89B2B]" />
                  {p.previewMode === 'iframe' ? 'Cadre live' : p.previewMode === 'interactive-mock' ? 'Aperçu défilable' : 'Capture'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Modifier ${p.title}`}
                    className="p-1.5 text-[#5B616E] hover:text-[#0B0D12] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Supprimer ${p.title}`}
                    onClick={() =>
                      askDelete(`la réalisation « ${p.title} »`, async () => {
                        await fetch(`/api/admin/projects/${p.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        notify('Réalisation supprimée.');
                        await load();
                      })
                    }
                    className="p-1.5 text-[#5B616E] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ========================
// 3. MEDIA GALLERY MODULE
// ========================
export const MediaModule: React.FC<ModuleProps> = ({ token, notify, askDelete }) => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [collection, setCollection] = useState<MediaItem['collection']>('production');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const res = await fetch('/api/admin/media', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setItems((await res.json()) as MediaItem[]);
  };

  useEffect(() => {
    void load();
  }, [token]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Sélectionnez une image (JPEG, PNG, WebP).');
      return;
    }
    setUploading(true);
    try {
      // Client-side WebP compression using Canvas
      const bitmap = await createImageBitmap(file);
      const maxDim = 1280;
      const ratio = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * ratio);
      canvas.height = Math.round(bitmap.height * ratio);
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const webpDataUrl = canvas.toDataURL('image/webp', 0.82);
      const sizeKb = Math.max(1, Math.round((webpDataUrl.length * 3) / 4 / 1024));

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
          alt: title.trim() || file.name,
          url: webpDataUrl,
          mediaType: 'image',
          collection,
          format: 'WEBP',
          sizeKb,
        }),
      });
      if (!res.ok) {
        notify('Échec de l’import de l’image.');
        return;
      }
      setTitle('');
      notify(`Image compressée en WebP (${sizeKb} Ko) et ajoutée à la médiathèque.`);
      await load();
    } catch {
      notify('Impossible de compresser ce fichier.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleUrlAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    const res = await fetch('/api/admin/media', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: title.trim(),
        alt: title.trim(),
        url: url.trim(),
        mediaType: 'image',
        collection,
        format: 'WEBP',
        sizeKb: 160,
      }),
    });
    if (res.ok) {
      setTitle('');
      setUrl('');
      notify('Média ajouté.');
      await load();
    } else {
      notify('URL de média invalide.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">Galerie média</h2>
        <p className="text-xs text-[#5B616E] mt-0.5">
          Compression automatique en format moderne WebP lors de l’import local. Les collections Productions et Événements alimentent la page Portfolio.
        </p>
      </div>

      <form onSubmit={handleUrlAdd} className="p-5 bg-[#F5F6F8] border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-3">
          <label htmlFor="med-title" className="block text-xs font-semibold mb-1">Titre / texte alt</label>
          <input
            id="med-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shooting Kaloum"
            className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="med-col" className="block text-xs font-semibold mb-1">Collection</label>
          <select
            id="med-col"
            value={collection}
            onChange={(e) => setCollection(e.target.value as MediaItem['collection'])}
            className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
          >
            <option value="production">Production</option>
            <option value="evenement">Événement</option>
            <option value="portfolio">Portfolio</option>
            <option value="blog">Blog</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <label htmlFor="med-url" className="block text-xs font-semibold mb-1">URL image (optionnel)</label>
          <input
            id="med-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/src/assets/images/..."
            className="w-full px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full py-2 border border-[#0B0D12] text-xs font-semibold text-[#0B0D12] hover:bg-[#0B0D12] hover:text-white cursor-pointer"
          >
            Ajouter URL
          </button>
        </div>
        <div className="md:col-span-2">
          <label className="w-full py-2 bg-[#0B0D12] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#1E222B]">
            <Upload className="w-3.5 h-3.5 text-[#E2BC56]" />
            {uploading ? 'WebP…' : 'Importer'}
            <input type="file" accept="image/*" onChange={handleFileUpload} className="sr-only" />
          </label>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((m) => (
          <div key={m.id} className="bg-white border border-[#E5E7EB] overflow-hidden flex flex-col">
            <div className="h-40 bg-[#F5F6F8] overflow-hidden">
              <ResilientImage src={m.url} alt={m.alt} className="w-full h-full object-cover" />
            </div>
            <div className="p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#0B0D12] truncate">{m.title}</p>
                <p className="text-[11px] text-[#5B616E] tabular-nums">
                  {m.collection} · {m.format} · {m.sizeKb} Ko
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Copier l'URL de ${m.title}`}
                  onClick={async () => {
                    await navigator.clipboard.writeText(m.url).catch(() => {});
                    setCopiedId(m.id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }}
                  className="p-1 text-[#5B616E] hover:text-[#0B0D12] cursor-pointer"
                >
                  {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-[#8C6812]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label={`Supprimer ${m.title}`}
                  onClick={() =>
                    askDelete(`le média « ${m.title} »`, async () => {
                      await fetch(`/api/admin/media/${m.id}`, {
                        method: 'DELETE',
                        headers: { Authorization: `Bearer ${token}` },
                      });
                      notify('Média supprimé.');
                      await load();
                    })
                  }
                  className="p-1 text-[#5B616E] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
