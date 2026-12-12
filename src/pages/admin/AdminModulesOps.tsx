import React, { useEffect, useState } from 'react';
import { Bell, Download, ExternalLink, Plus, Save, Send, Trash2 } from 'lucide-react';
import type {
  AdminUser,
  AgencySettings,
  AuditLog,
  ContactMessage,
  MessageStatus,
  PackThreeInOne,
  PageMeta,
  PushBroadcast,
  PushSubscriber,
  RedirectRule,
  ServiceRecord,
  UserRole,
} from '../../types/einsof';
import { buildCsvRow, evaluateSeoMeta, formatDateFr } from '../../utils/einsof';

interface OpsProps {
  token: string;
  notify: (msg: string) => void;
  askDelete: (label: string, onConfirm: () => Promise<void>) => void;
  onPublicDataChanged: () => Promise<void>;
}

// ========================
// 4. SERVICES & TARIFS
// ========================
export const ServicesPricingModule: React.FC<OpsProps> = ({
  token,
  notify,
  onPublicDataChanged,
}) => {
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [pack, setPack] = useState<PackThreeInOne | null>(null);
  const [activeTab, setActiveTab] = useState<string>('sites-web');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void fetch('/api/admin/services', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { services: ServiceRecord[]; pack: PackThreeInOne } | null) => {
        if (data) {
          setServices(data.services);
          setPack(data.pack);
        }
      });
  }, [token]);

  const currentService = services.find((s) => s.id === activeTab);

  const updateCurrentService = (patch: Partial<ServiceRecord>) => {
    setServices((prev) =>
      prev.map((s) => (s.id === activeTab ? { ...s, ...patch } : s))
    );
  };

  const saveService = async () => {
    if (!currentService) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/services/${currentService.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(currentService),
      });
      if (res.ok) {
        notify(`Grille tarifaire « ${currentService.shortTitle} » mise à jour.`);
        await onPublicDataChanged();
      } else {
        notify('Erreur lors de la sauvegarde des tarifs.');
      }
    } finally {
      setSaving(false);
    }
  };

  const savePack = async () => {
    if (!pack) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/pack', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pack),
      });
      if (res.ok) {
        notify('Pack digital trois-en-un mis à jour.');
        await onPublicDataChanged();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">Services &amp; tarifs (GNF)</h2>
        <p className="text-xs text-[#5B616E] mt-0.5">
          Toute modification est immédiatement publiée sur les pages publiques Services et Accueil.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-[#F5F6F8] border border-[#E5E7EB] w-fit">
        {services.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveTab(s.id)}
            className={`px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
              activeTab === s.id ? 'bg-[#0B0D12] text-white' : 'text-[#5B616E] hover:text-[#0B0D12]'
            }`}
          >
            {s.shortTitle}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setActiveTab('pack')}
          className={`px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
            activeTab === 'pack' ? 'bg-[#C89B2B] text-[#0B0D12] font-semibold' : 'text-[#5B616E] hover:text-[#0B0D12]'
          }`}
        >
          Pack 3-en-1
        </button>
      </div>

      {activeTab !== 'pack' && currentService && (
        <div className="bg-white border border-[#E5E7EB] p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Titre du service</label>
              <input
                value={currentService.title}
                onChange={(e) => updateCurrentService({ title: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Libellé tarif d’entrée (GNF)</label>
              <input
                value={currentService.startingPriceLabel}
                onChange={(e) => updateCurrentService({ startingPriceLabel: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E7EB] text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Mention de validité obligatoire</label>
            <input
              value={currentService.validityNotice}
              onChange={(e) => updateCurrentService({ validityNotice: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description détaillée</label>
            <textarea
              rows={3}
              value={currentService.description}
              onChange={(e) => updateCurrentService({ description: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>

          {currentService.pricingTiers && (
            <div className="space-y-3 pt-2 border-t border-[#E5E7EB]">
              <h3 className="font-serif text-lg font-semibold">Formules tarifaires</h3>
              {currentService.pricingTiers.map((tier, idx) => (
                <div key={tier.id} className="p-4 bg-[#F5F6F8] border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-3">
                    <label className="block text-[11px] text-[#5B616E] mb-1">Formule</label>
                    <input
                      value={tier.name}
                      onChange={(e) => {
                        const next = [...currentService.pricingTiers!];
                        next[idx] = { ...tier, name: e.target.value };
                        updateCurrentService({ pricingTiers: next });
                      }}
                      className="w-full px-2.5 py-1.5 border border-[#E5E7EB] bg-white text-xs font-medium"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[11px] text-[#5B616E] mb-1">Préfixe</label>
                    <input
                      value={tier.pricePrefix || ''}
                      onChange={(e) => {
                        const next = [...currentService.pricingTiers!];
                        next[idx] = { ...tier, pricePrefix: e.target.value };
                        updateCurrentService({ pricingTiers: next });
                      }}
                      className="w-full px-2.5 py-1.5 border border-[#E5E7EB] bg-white text-xs"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[11px] text-[#5B616E] mb-1">Montant (GNF)</label>
                    <input
                      value={tier.priceAmount}
                      onChange={(e) => {
                        const next = [...currentService.pricingTiers!];
                        next[idx] = { ...tier, priceAmount: e.target.value };
                        updateCurrentService({ pricingTiers: next });
                      }}
                      className="w-full px-2.5 py-1.5 border border-[#E5E7EB] bg-white text-xs tabular-nums font-semibold"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label className="block text-[11px] text-[#5B616E] mb-1">Contenu principal</label>
                    <input
                      value={tier.summary}
                      onChange={(e) => {
                        const next = [...currentService.pricingTiers!];
                        next[idx] = { ...tier, summary: e.target.value };
                        updateCurrentService({ pricingTiers: next });
                      }}
                      className="w-full px-2.5 py-1.5 border border-[#E5E7EB] bg-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentService.socialVolets && (
            <div className="space-y-3 pt-2 border-t border-[#E5E7EB]">
              <h3 className="font-serif text-lg font-semibold">Volets de l’abonnement mensuel</h3>
              {currentService.socialVolets.map((v, idx) => (
                <div key={v.id} className="p-3 bg-[#F5F6F8] border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-12 gap-3">
                  <input
                    value={v.volet}
                    onChange={(e) => {
                      const next = [...currentService.socialVolets!];
                      next[idx] = { ...v, volet: e.target.value };
                      updateCurrentService({ socialVolets: next });
                    }}
                    className="md:col-span-3 px-2.5 py-1.5 border border-[#E5E7EB] bg-white text-xs font-medium"
                  />
                  <input
                    value={v.details}
                    onChange={(e) => {
                      const next = [...currentService.socialVolets!];
                      next[idx] = { ...v, details: e.target.value };
                      updateCurrentService({ socialVolets: next });
                    }}
                    className="md:col-span-6 px-2.5 py-1.5 border border-[#E5E7EB] bg-white text-xs"
                  />
                  <input
                    value={v.frequency}
                    onChange={(e) => {
                      const next = [...currentService.socialVolets!];
                      next[idx] = { ...v, frequency: e.target.value };
                      updateCurrentService({ socialVolets: next });
                    }}
                    className="md:col-span-3 px-2.5 py-1.5 border border-[#E5E7EB] bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={saveService}
              className="btn-gold-fill inline-flex items-center gap-2 px-6 py-2.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Enregistrement…' : 'Enregistrer les tarifs'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'pack' && pack && (
        <div className="bg-white border border-[#E5E7EB] p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Nom du pack</label>
              <input
                value={pack.title}
                onChange={(e) => setPack({ ...pack, title: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tarif mensuel (GNF)</label>
              <input
                value={pack.priceLabel}
                onChange={(e) => setPack({ ...pack, priceLabel: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E7EB] text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <textarea
              rows={2}
              value={pack.description}
              onChange={(e) => setPack({ ...pack, description: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
            />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={savePack}
            className="btn-gold-fill inline-flex items-center gap-2 px-6 py-2.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Enregistrer le Pack 3-en-1
          </button>
        </div>
      )}
    </div>
  );
};

// ========================
// 5. MESSAGES (INBOX)
// ========================
export const MessagesModule: React.FC<OpsProps> = ({ token, notify, askDelete }) => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filter, setFilter] = useState<'all' | MessageStatus>('all');

  const load = async () => {
    const res = await fetch('/api/admin/messages', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setMessages((await res.json()) as ContactMessage[]);
  };

  useEffect(() => {
    void load();
  }, [token]);

  const updateStatus = async (id: string, status: MessageStatus) => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Statut mis à jour : ${status}.`);
      await load();
    }
  };

  const exportCsv = () => {
    const header = buildCsvRow([
      'Date',
      'Nom',
      'Entreprise',
      'Email',
      'Téléphone',
      'Service',
      'Budget',
      'Statut',
      'Message',
    ]);
    const rows = messages.map((m) =>
      buildCsvRow([
        m.createdAt,
        m.name,
        m.company,
        m.email,
        m.phone,
        m.service,
        m.budget,
        m.status,
        m.message,
      ])
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `einsof-messages-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visible = filter === 'all' ? messages : messages.filter((m) => m.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">Messages &amp; devis</h2>
          <p className="text-xs text-[#5B616E] mt-0.5 tabular-nums">
            {messages.length} demande{messages.length > 1 ? 's' : ''} au total
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#0B0D12] text-xs font-semibold text-[#0B0D12] hover:bg-[#0B0D12] hover:text-white cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Exporter CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-[#F5F6F8] border border-[#E5E7EB] w-fit">
        {[
          { k: 'all' as const, label: 'Tous' },
          { k: 'nouveau' as const, label: 'Nouveaux' },
          { k: 'traite' as const, label: 'Traités' },
          { k: 'archive' as const, label: 'Archivés' },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setFilter(t.k)}
            className={`px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              filter === t.k ? 'bg-[#0B0D12] text-white' : 'text-[#5B616E] hover:text-[#0B0D12]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="p-10 text-center bg-[#F5F6F8] border border-[#E5E7EB] text-sm text-[#5B616E]">
          Aucun message dans cette vue.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((m) => (
            <div key={m.id} className="bg-white border border-[#E5E7EB] p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-serif text-lg font-semibold text-[#0B0D12]">
                    {m.name} {m.company && <span className="font-sans text-xs font-normal text-[#5B616E]">· {m.company}</span>}
                  </p>
                  <p className="text-xs text-[#5B616E] mt-0.5 tabular-nums">
                    {m.email} · {m.phone} · {formatDateFr(m.createdAt)}
                  </p>
                  <p className="text-xs text-[#8C6812] font-medium mt-1">
                    {m.service} · Budget : {m.budget}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Statut du message de ${m.name}`}
                    value={m.status}
                    onChange={(e) => void updateStatus(m.id, e.target.value as MessageStatus)}
                    className="px-2.5 py-1.5 border border-[#E5E7EB] bg-[#F5F6F8] text-xs font-medium"
                  >
                    <option value="nouveau">Nouveau</option>
                    <option value="traite">Traité</option>
                    <option value="archive">Archivé</option>
                  </select>
                  <button
                    type="button"
                    aria-label={`Supprimer le message de ${m.name}`}
                    onClick={() =>
                      askDelete(`le message de ${m.name}`, async () => {
                        await fetch(`/api/admin/messages/${m.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        notify('Message supprimé.');
                        await load();
                      })
                    }
                    className="p-1.5 text-[#5B616E] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#1E222B] leading-relaxed bg-[#F5F6F8] p-3.5 border border-[#E5E7EB]">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ========================
// 6. NOTIFICATIONS PUSH
// ========================
export const PushModule: React.FC<OpsProps> = ({ token, notify }) => {
  const [subscribers, setSubscribers] = useState<PushSubscriber[]>([]);
  const [broadcasts, setBroadcasts] = useState<PushBroadcast[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [url, setUrl] = useState('/blog');
  const [sending, setSending] = useState(false);

  const load = async () => {
    const res = await fetch('/api/admin/push', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        subscribers: PushSubscriber[];
        broadcasts: PushBroadcast[];
      };
      setSubscribers(data.subscribers);
      setBroadcasts(data.broadcasts);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const sendPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/admin/push/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: title.trim(), body: body.trim(), url: url.trim() || '/' }),
      });
      if (res.ok) {
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(title.trim(), { body: body.trim(), icon: '/pwa-192x192.png' });
          } catch {
            // ignore in headless/iframe contexts
          }
        }
        setTitle('');
        setBody('');
        notify(`Notification diffusée à ${subscribers.length} abonné(s).`);
        await load();
      } else {
        notify('Impossible d’envoyer la notification.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">Notifications push PWA</h2>
        <p className="text-xs text-[#5B616E] mt-0.5 tabular-nums">
          {subscribers.length} abonné{subscribers.length > 1 ? 's' : ''} actif{subscribers.length > 1 ? 's' : ''} (Android, iOS 16.4+ et desktop).
        </p>
      </div>

      <form onSubmit={sendPush} className="bg-white border border-[#E5E7EB] p-6 space-y-4 max-w-2xl">
        <h3 className="font-serif text-lg font-semibold flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#C89B2B]" />
          Envoyer une notification manuelle
        </h3>
        <div>
          <label htmlFor="push-title" className="block text-xs font-semibold mb-1">Titre *</label>
          <input
            id="push-title"
            required
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Nouvelle réalisation en ligne"
            className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
          />
        </div>
        <div>
          <label htmlFor="push-body" className="block text-xs font-semibold mb-1">Message *</label>
          <textarea
            id="push-body"
            required
            rows={2}
            maxLength={240}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Texte court et clair affiché sur l’écran mobile…"
            className="w-full px-3 py-2 border border-[#E5E7EB] text-sm"
          />
        </div>
        <div>
          <label htmlFor="push-url" className="block text-xs font-semibold mb-1">Lien de destination</label>
          <input
            id="push-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="btn-gold-fill inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          {sending ? 'Diffusion…' : `Diffuser (${subscribers.length} abonnés)`}
        </button>
      </form>

      <div className="bg-white border border-[#E5E7EB] p-6">
        <h3 className="font-serif text-lg font-semibold mb-4">Historique des envois</h3>
        <div className="divide-y divide-[#E5E7EB] text-sm">
          {broadcasts.map((b) => (
            <div key={b.id} className="py-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-[#0B0D12]">{b.title}</p>
                <p className="text-xs text-[#5B616E] mt-0.5">{b.body}</p>
              </div>
              <div className="text-right text-xs text-[#5B616E] tabular-nums">
                <p className="text-[#8C6812] font-medium">
                  {b.trigger === 'article_published' ? 'Automatique (article)' : 'Manuel'} · {b.recipientCount} dest.
                </p>
                <p>{formatDateFr(b.sentAt)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ========================
// 7. SEO & REDIRECTIONS
// ========================
export const SeoModule: React.FC<OpsProps> = ({
  token,
  notify,
  askDelete,
  onPublicDataChanged,
}) => {
  const [metas, setMetas] = useState<PageMeta[]>([]);
  const [redirects, setRedirects] = useState<RedirectRule[]>([]);
  const [fromPath, setFromPath] = useState('/ancienne-page');
  const [toPath, setToPath] = useState('/services');

  const load = async () => {
    const res = await fetch('/api/admin/seo', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as { pageMetas: PageMeta[]; redirects: RedirectRule[] };
      setMetas(data.pageMetas);
      setRedirects(data.redirects);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const saveMeta = async (m: PageMeta) => {
    const res = await fetch('/api/admin/seo/meta', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(m),
    });
    if (res.ok) {
      notify(`SEO de ${m.path} enregistré.`);
      await onPublicDataChanged();
    }
  };

  const addRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/seo/redirects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ fromPath: fromPath.trim(), toPath: toPath.trim(), statusCode: 301 }),
    });
    if (res.ok) {
      notify('Redirection 301 ajoutée.');
      setFromPath('/');
      await load();
    } else {
      notify('Chemin de redirection invalide.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">SEO &amp; indexation</h2>
          <p className="text-xs text-[#5B616E] mt-0.5">
            Sitemap XML et robots.txt régénérés automatiquement. Recommandations : title ≤ 60 car., description ≤ 155 car.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5E7EB] text-xs font-medium hover:border-[#C89B2B]"
          >
            sitemap.xml <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5E7EB] text-xs font-medium hover:border-[#C89B2B]"
          >
            robots.txt <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      <div className="space-y-3">
        {metas.map((m, idx) => {
          const audit = evaluateSeoMeta(m.title, m.description);
          return (
            <div key={m.path} className="bg-white border border-[#E5E7EB] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#0B0D12]">
                  {m.label} <span className="text-[#8C6812] font-normal">({m.path})</span>
                </p>
                <button
                  type="button"
                  onClick={() => void saveMeta(m)}
                  className="px-3 py-1 bg-[#0B0D12] text-white text-[11px] font-semibold cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-[#5B616E] mb-0.5">
                    <span>Title</span>
                    <span className={`tabular-nums ${audit.titleStatus === 'too_long' ? 'text-red-700 font-semibold' : ''}`}>
                      {audit.titleLength}/60
                    </span>
                  </div>
                  <input
                    value={m.title}
                    onChange={(e) => {
                      const next = [...metas];
                      next[idx] = { ...m, title: e.target.value };
                      setMetas(next);
                    }}
                    className="w-full px-2.5 py-1.5 border border-[#E5E7EB] text-xs"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-[#5B616E] mb-0.5">
                    <span>Description</span>
                    <span className={`tabular-nums ${audit.descriptionStatus === 'too_long' ? 'text-red-700 font-semibold' : ''}`}>
                      {audit.descriptionLength}/155
                    </span>
                  </div>
                  <input
                    value={m.description}
                    onChange={(e) => {
                      const next = [...metas];
                      next[idx] = { ...m, description: e.target.value };
                      setMetas(next);
                    }}
                    className="w-full px-2.5 py-1.5 border border-[#E5E7EB] text-xs"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 301 Redirects */}
      <div className="bg-white border border-[#E5E7EB] p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold">Redirections 301</h3>
        <form onSubmit={addRedirect} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            value={fromPath}
            onChange={(e) => setFromPath(e.target.value)}
            placeholder="/ancien-chemin"
            className="sm:col-span-5 px-3 py-2 border border-[#E5E7EB] text-xs"
          />
          <input
            value={toPath}
            onChange={(e) => setToPath(e.target.value)}
            placeholder="/nouveau-chemin"
            className="sm:col-span-5 px-3 py-2 border border-[#E5E7EB] text-xs"
          />
          <button
            type="submit"
            className="sm:col-span-2 py-2 bg-[#0B0D12] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> 301
          </button>
        </form>
        <div className="divide-y divide-[#E5E7EB] text-xs">
          {redirects.map((r) => (
            <div key={r.id} className="py-2.5 flex items-center justify-between">
              <span>
                <strong>{r.fromPath}</strong> → {r.toPath} <span className="text-[#8C6812]">({r.statusCode})</span>
              </span>
              <button
                type="button"
                aria-label={`Supprimer la redirection ${r.fromPath}`}
                onClick={() =>
                  askDelete(`la redirection ${r.fromPath}`, async () => {
                    await fetch(`/api/admin/seo/redirects/${r.id}`, {
                      method: 'DELETE',
                      headers: { Authorization: `Bearer ${token}` },
                    });
                    notify('Redirection supprimée.');
                    await load();
                  })
                }
                className="p-1 text-[#5B616E] hover:text-red-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ========================
// 8. PARAMÈTRES, UTILISATEURS & JOURNAL
// ========================
export const SettingsModule: React.FC<OpsProps> = ({
  token,
  notify,
  askDelete,
  onPublicDataChanged,
}) => {
  const [settings, setSettings] = useState<AgencySettings | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('redactor');
  const [newPassword, setNewPassword] = useState('');

  const load = async () => {
    const res = await fetch('/api/admin/settings', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        settings: AgencySettings;
        users: AdminUser[];
        auditLogs: AuditLog[];
      };
      setSettings(data.settings);
      setUsers(data.users);
      setLogs(data.auditLogs);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      notify('Paramètres de l’agence enregistrés.');
      await onPublicDataChanged();
    }
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: newName.trim(),
        email: newEmail.trim(),
        role: newRole,
        password: newPassword,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      notify(json.error || 'Création impossible.');
      return;
    }
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    notify('Compte utilisateur créé.');
    await load();
  };

  const toggle2FA = async (u: AdminUser) => {
    const res = await fetch(`/api/admin/users/${u.id}/2fa`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ enabled: !u.twoFactorEnabled }),
    });
    if (res.ok) {
      notify(`Double authentification ${!u.twoFactorEnabled ? 'activée' : 'désactivée'} pour ${u.email}.`);
      await load();
    }
  };

  if (!settings) return <div className="h-40 bg-[#F5F6F8] animate-pulse" />;

  return (
    <div className="space-y-8">
      <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">Paramètres &amp; sécurité</h2>

      <form onSubmit={saveSettings} className="bg-white border border-[#E5E7EB] p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold">Coordonnées &amp; réseaux sociaux</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Adresse</label>
            <input
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Téléphone</label>
            <input
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Numéro WhatsApp (format international)</label>
            <input
              value={settings.whatsappNumber}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">E-mail de contact</label>
            <input
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Horaires semaine</label>
            <input
              value={settings.hoursWeek}
              onChange={(e) => setSettings({ ...settings, hoursWeek: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Horaires samedi</label>
            <input
              value={settings.hoursSaturday}
              onChange={(e) => setSettings({ ...settings, hoursSaturday: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E7EB]"
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={settings.autoPushOnArticlePublish}
            onChange={(e) =>
              setSettings({ ...settings, autoPushOnArticlePublish: e.target.checked })
            }
          />
          Envoyer automatiquement une notification push lors de la publication d’un article
        </label>
        <div>
          <button
            type="submit"
            className="btn-gold-fill inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Enregistrer les coordonnées
          </button>
        </div>
      </form>

      {/* Accounts & Roles */}
      <div className="bg-white border border-[#E5E7EB] p-6 space-y-5">
        <div>
          <h3 className="font-serif text-lg font-semibold">Comptes &amp; rôles</h3>
          <p className="text-xs text-[#5B616E]">
            Administrateur : accès complet · Rédacteur : blog, portfolio et galerie média uniquement.
          </p>
        </div>
        <form onSubmit={createUser} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            required
            placeholder="Nom complet"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="sm:col-span-3 px-3 py-2 border border-[#E5E7EB] text-xs"
          />
          <input
            required
            type="email"
            placeholder="email@einsofdigit.gn"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="sm:col-span-3 px-3 py-2 border border-[#E5E7EB] text-xs"
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as UserRole)}
            className="sm:col-span-2 px-3 py-2 border border-[#E5E7EB] bg-white text-xs"
          >
            <option value="redactor">Rédacteur</option>
            <option value="admin">Administrateur</option>
          </select>
          <input
            required
            type="password"
            minLength={8}
            placeholder="Mot de passe (8+)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="sm:col-span-2 px-3 py-2 border border-[#E5E7EB] text-xs"
          />
          <button
            type="submit"
            className="sm:col-span-2 py-2 bg-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
          >
            Créer
          </button>
        </form>

        <div className="divide-y divide-[#E5E7EB] text-xs">
          {users.map((u) => (
            <div key={u.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#0B0D12]">
                  {u.name} <span className="font-normal text-[#5B616E]">· {u.email}</span>
                </p>
                <p className="text-[#8C6812]">
                  Rôle : {u.role === 'admin' ? 'Administrateur' : 'Rédacteur'} · 2FA :{' '}
                  {u.twoFactorEnabled ? 'activée' : 'désactivée'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggle2FA(u)}
                  className="px-3 py-1 border border-[#E5E7EB] hover:border-[#C89B2B] cursor-pointer"
                >
                  {u.twoFactorEnabled ? 'Désactiver 2FA' : 'Activer 2FA'}
                </button>
                <button
                  type="button"
                  aria-label={`Supprimer ${u.email}`}
                  onClick={() =>
                    askDelete(`le compte ${u.email}`, async () => {
                      const r = await fetch(`/api/admin/users/${u.id}`, {
                        method: 'DELETE',
                        headers: { Authorization: `Bearer ${token}` },
                      });
                      const j = (await r.json().catch(() => ({}))) as { error?: string };
                      notify(r.ok ? 'Compte supprimé.' : j.error || 'Suppression refusée.');
                      await load();
                    })
                  }
                  className="p-1 text-[#5B616E] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Audit Log */}
      <div className="bg-white border border-[#E5E7EB] p-6">
        <h3 className="font-serif text-lg font-semibold mb-3">Journal des actions sensibles</h3>
        <div className="max-h-64 overflow-y-auto divide-y divide-[#E5E7EB] text-xs">
          {logs.map((l) => (
            <div key={l.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-[#8C6812]">{l.action}</strong> — {l.target}{' '}
                <span className="text-[#5B616E]">({l.actorEmail})</span>
              </span>
              <span className="text-[#5B616E] tabular-nums">
                {new Date(l.timestamp).toLocaleString('fr-FR')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
