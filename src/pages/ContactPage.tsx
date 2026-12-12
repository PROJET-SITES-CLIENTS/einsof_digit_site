import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSeo } from '../hooks/usePageSeo';
import { Breadcrumb } from '../components/Layout';

const SERVICE_OPTIONS = [
  'Création de site web',
  'Création de site web — Démarrage (1 500 000 GNF)',
  'Création de site web — Essentielle (5 000 000 GNF)',
  'Création de site web — Professionnelle (9 000 000 GNF)',
  'Création de site web — Premium (sur devis)',
  'Logiciel métier / Application mobile',
  'Gestion des réseaux sociaux',
  'Pack digital trois-en-un',
  'Autre demande',
];

const BUDGET_OPTIONS = [
  '1 500 000 – 5 000 000 GNF',
  '5 000 000 – 9 000 000 GNF',
  '7 000 000 GNF / mois (Réseaux sociaux)',
  '10 000 000 – 20 000 000 GNF',
  '20 000 000+ GNF (Logiciel / Mobile)',
  '30 000 000 GNF / mois (Pack 3-en-1)',
  'À définir ensemble',
];

export const ContactPage: React.FC = () => {
  const { settings } = useSite();
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || 'Création de site web';

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(
    SERVICE_OPTIONS.includes(initialService) ? initialService : 'Création de site web'
  );
  const [budget, setBudget] = useState('À définir ensemble');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // anti-spam honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentId, setSentId] = useState<string | null>(null);

  usePageSeo({
    path: '/contact',
    fallbackTitle: 'Contact & demande de devis | EINSOF DIGIT Conakry',
    fallbackDescription:
      'Contactez EINSOF DIGIT à Kaloum, Conakry pour obtenir un devis personnalisé ou discuter directement sur WhatsApp.',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Veuillez indiquer votre nom complet.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Veuillez indiquer un numéro de téléphone valide.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Décrivez brièvement votre besoin (au moins 10 caractères).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service,
          budget,
          message: message.trim(),
          website,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!res.ok) {
        setError(json.error || 'Impossible d’envoyer votre message. Veuillez réessayer.');
        return;
      }
      setSentId(json.id || 'ok');
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setError('Erreur réseau. Veuillez vérifier votre connexion ou nous contacter sur WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = settings
    ? `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(settings.whatsappDefaultText)}`
    : 'https://wa.me/224620000000';

  return (
    <div className="bg-white text-[#0B0D12]">
      <section className="relative obsidian-hero-bg text-white border-b border-white/[0.08] py-16 sm:py-22 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 grid-fade-dark pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumb items={[{ label: 'Accueil', to: '/' }, { label: 'Contact' }]} onDark />
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#F0D47A] mb-4">
              Conakry · Réponse sous 24h ouvrées
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-[-0.025em]">
              Contact &amp; demande de <span className="metallic-gold-text">devis</span>
            </h1>
            <p className="mt-4 text-base text-white/65 leading-relaxed">
              Décrivez votre projet ci-dessous : chaque demande est enregistrée dans notre système de suivi et traitée sous 24 heures ouvrées par notre équipe à Conakry.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Structured Form */}
          <div className="lg:col-span-7">
            {sentId ? (
              <div
                role="status"
                className="p-8 sm:p-10 bg-[#F5F6F8] border border-[#C89B2B] space-y-4"
              >
                <CheckCircle2 className="w-8 h-8 text-[#8C6812]" aria-hidden="true" />
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12]">
                  Votre demande a bien été transmise.
                </h2>
                <p className="text-sm sm:text-base text-[#1E222B] leading-relaxed">
                  Merci pour votre confiance. Votre message a été enregistré avec succès (référence <strong className="tabular-nums">{sentId}</strong>). Un interlocuteur dédié d’EINSOF DIGIT vous répondra sous 24 heures ouvrées.
                </p>
                <div className="pt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSentId(null)}
                    className="px-5 py-2.5 bg-[#0B0D12] text-white text-xs font-semibold cursor-pointer"
                  >
                    Envoyer une autre demande
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 border border-[#C89B2B] text-xs font-semibold text-[#0B0D12]"
                  >
                    Poursuivre sur WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5 border border-[#E5E7EB] p-7 sm:p-10 bg-white">
                {/* Honeypot anti-spam field hidden from humans */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Site web</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 bg-[#F5F6F8] border border-[#0B0D12] text-xs font-medium text-[#0B0D12]"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-semibold text-[#0B0D12] mb-1.5">
                      Nom complet *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex. Mamadou Bah"
                      className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm text-[#0B0D12] focus:border-[#C89B2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-company" className="block text-xs font-semibold text-[#0B0D12] mb-1.5">
                      Entreprise / Organisation
                    </label>
                    <input
                      id="c-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Ex. Groupe Nimba SARL"
                      className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm text-[#0B0D12] focus:border-[#C89B2B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold text-[#0B0D12] mb-1.5">
                      Adresse e-mail *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nom@entreprise.gn"
                      className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm text-[#0B0D12] focus:border-[#C89B2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-xs font-semibold text-[#0B0D12] mb-1.5">
                      Téléphone / WhatsApp *
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+224 620 00 00 00"
                      className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm text-[#0B0D12] focus:border-[#C89B2B] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="c-service" className="block text-xs font-semibold text-[#0B0D12] mb-1.5">
                      Service souhaité *
                    </label>
                    <select
                      id="c-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#E5E7EB] bg-white text-sm text-[#0B0D12] focus:border-[#C89B2B] focus:outline-none"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="c-budget" className="block text-xs font-semibold text-[#0B0D12] mb-1.5">
                      Budget indicatif (GNF)
                    </label>
                    <select
                      id="c-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#E5E7EB] bg-white text-sm text-[#0B0D12] focus:border-[#C89B2B] focus:outline-none"
                    >
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="c-message" className="block text-xs font-semibold text-[#0B0D12] mb-1.5">
                    Votre message / description du projet *
                  </label>
                  <textarea
                    id="c-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Précisez vos objectifs, délais souhaités et fonctionnalités prioritaires…"
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm text-[#0B0D12] focus:border-[#C89B2B] focus:outline-none resize-y"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-[11px] text-[#5B616E]">
                    Vos informations restent strictement confidentielles.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold-fill inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-sm font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    {submitting ? 'Envoi en cours…' : 'Envoyer ma demande'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Coordinates + Crisp Offline-Safe Vector Map of Conakry */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="p-7 bg-[#F5F6F8] border border-[#E5E7EB] space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">
                Coordonnées à Conakry
              </h2>
              <div className="space-y-4 text-sm text-[#1E222B]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C89B2B] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#0B0D12]">
                      {settings?.address || 'Quartier Almamya, Commune de Kaloum'}
                    </p>
                    <p className="text-[#5B616E]">
                      {settings?.city || 'Conakry'}, {settings?.country || 'République de Guinée'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C89B2B] shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">{settings?.phone || '+224 620 00 00 00'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C89B2B] shrink-0" aria-hidden="true" />
                  <span>{settings?.email || 'contact@einsofdigit.gn'}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C89B2B] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p>{settings?.hoursWeek || 'Lundi – Vendredi : 08h30 – 18h00'}</p>
                    <p className="text-[#5B616E]">
                      {settings?.hoursSaturday || 'Samedi : 09h00 – 14h00'}
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-fill w-full py-3 bg-[#C89B2B] border border-[#C89B2B] text-[#0B0D12] text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Discuter directement sur WhatsApp
              </a>
            </div>

            {/* Clean Architectural Map of Presqu'île de Kaloum, Conakry */}
            <div className="border border-[#E5E7EB] bg-white overflow-hidden">
              <div className="relative h-60 bg-[#F5F6F8]">
                <svg
                  viewBox="0 0 480 260"
                  role="img"
                  aria-label="Carte de localisation d'EINSOF DIGIT à Kaloum, Conakry"
                  className="w-full h-full"
                >
                  {/* Atlantic Ocean subtle tint */}
                  <rect width="480" height="260" fill="#F2F2F2" />
                  {/* Kaloum Peninsula shape */}
                  <path
                    d="M0,155 Q110,120 210,108 T395,70 L480,52 L480,190 Q360,198 250,205 T70,225 L0,218 Z"
                    fill="#F5F6F8"
                    stroke="#E5E7EB"
                    strokeWidth="2"
                  />
                  {/* Major avenues */}
                  <path d="M18,185 L465,112" stroke="#D8D2C5" strokeWidth="3" />
                  <path d="M60,210 L450,152" stroke="#E5E7EB" strokeWidth="2" />
                  <path d="M140,120 L175,212" stroke="#E5E7EB" strokeWidth="1.5" />
                  <path d="M260,96 L292,202" stroke="#E5E7EB" strokeWidth="1.5" />
                  <path d="M360,78 L385,192" stroke="#E5E7EB" strokeWidth="1.5" />
                  {/* Labels */}
                  <text x="26" y="42" fill="#8C8980" fontSize="10" fontFamily="sans-serif">
                    Océan Atlantique · Corniche Nord
                  </text>
                  <text x="160" y="182" fill="#5B616E" fontSize="10" fontFamily="sans-serif">
                    Almamya
                  </text>
                  <text x="315" y="128" fill="#5B616E" fontSize="10" fontFamily="sans-serif">
                    Port Autonome
                  </text>
                  <text x="72" y="160" fill="#5B616E" fontSize="10" fontFamily="sans-serif">
                    Boulbinet
                  </text>
                  {/* EINSOF DIGIT Pin */}
                  <circle cx="196" cy="152" r="20" fill="#C89B2B" fillOpacity="0.18" />
                  <circle cx="196" cy="152" r="7" fill="#0B0D12" stroke="#C89B2B" strokeWidth="3" />
                  <rect x="212" y="132" width="132" height="36" fill="#0B0D12" />
                  <text x="224" y="148" fill="#E2BC56" fontSize="10" fontWeight="700" fontFamily="Georgia, serif">
                    EINSOF DIGIT
                  </text>
                  <text x="224" y="161" fill="#FFFFFF" fontSize="9" fontFamily="sans-serif">
                    Kaloum · Conakry
                  </text>
                </svg>
              </div>
              <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                <span className="text-[#5B616E] tabular-nums">9.5092° N, 13.7122° O</span>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Kaloum+Conakry+Guinea"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#8C6812] hover:text-[#0B0D12]"
                >
                  Ouvrir l’itinéraire →
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
