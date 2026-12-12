import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSeo } from '../hooks/usePageSeo';
import { Breadcrumb } from '../components/Layout';

export const LegalNoticePage: React.FC = () => {
  const { settings } = useSite();

  usePageSeo({
    path: '/mentions-legales',
    fallbackTitle: 'Mentions légales | EINSOF DIGIT Conakry',
    fallbackDescription: 'Mentions légales, éditeur et propriété intellectuelle du site EINSOF DIGIT.',
  });

  return (
    <div className="bg-white text-[#0B0D12] py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
        <Breadcrumb items={[{ label: 'Accueil', to: '/' }, { label: 'Mentions légales' }]} />
        <div>
          <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0B0D12]">
            Mentions légales
          </h1>
        </div>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">1. Éditeur du site</h2>
          <p>
            <strong>{settings?.agencyName || 'EINSOF DIGIT'}</strong> — Agence de services digitaux intégrés.
          </p>
          <p>
            Siège : {settings?.address || 'Quartier Almamya, Commune de Kaloum'}, {settings?.city || 'Conakry'}, {settings?.country || 'République de Guinée'}.
          </p>
          <p>
            Téléphone : {settings?.phone || '+224 620 00 00 00'} · E-mail : {settings?.email || 'contact@einsofdigit.gn'}.
          </p>
        </section>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">2. Hébergement</h2>
          <p>
            Le site est déployé sur une infrastructure cloud haute disponibilité à CDN mondial avec chiffrement HTTPS intégral et sauvegardes régulières.
          </p>
        </section>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">3. Propriété intellectuelle</h2>
          <p>
            L’ensemble des textes, visuels, grilles tarifaires, éléments graphiques et codes sources présents sur ce site est la propriété exclusive d’EINSOF DIGIT ou de ses partenaires et clients dûment autorisés. Toute reproduction sans accord écrit préalable est interdite.
          </p>
        </section>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">4. Tarifs &amp; validité</h2>
          <p>
            Les montants affichés sur le site sont exprimés en francs guinéens (GNF) à titre de référence (préfixe « À partir de » pour les tarifs d’entrée). Le tarif définitif est arrêté sur devis personnalisé valable 30 jours après étude des besoins.
          </p>
        </section>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  const { settings } = useSite();

  usePageSeo({
    path: '/politique-confidentialite',
    fallbackTitle: 'Politique de confidentialité | EINSOF DIGIT',
    fallbackDescription:
      'Traitement des données des formulaires de contact, notifications push et confidentialité chez EINSOF DIGIT.',
  });

  return (
    <div className="bg-white text-[#0B0D12] py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
        <Breadcrumb
          items={[{ label: 'Accueil', to: '/' }, { label: 'Politique de confidentialité' }]}
        />
        <div>
          <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0B0D12]">
            Politique de confidentialité
          </h1>
        </div>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">1. Données collectées</h2>
          <p>
            Lorsque vous remplissez notre formulaire de contact ou de demande de devis, nous collectons uniquement les informations nécessaires à l’étude de votre demande : nom, entreprise, adresse e-mail, téléphone, service souhaité, budget indicatif et message.
          </p>
        </section>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">2. Finalité &amp; confidentialité</h2>
          <p>
            Vos données servent exclusivement à répondre à vos demandes commerciales et à assurer le suivi de vos projets. EINSOF DIGIT ne vend, ne loue et ne cède jamais vos coordonnées à des tiers.
          </p>
        </section>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">3. Notifications push PWA</h2>
          <p>
            L’abonnement aux notifications push est strictement volontaire. Il stocke un identifiant technique anonyme permettant de vous avertir lors de la publication d’un nouvel article du blog. Vous pouvez révoquer cette autorisation à tout moment dans les paramètres de votre navigateur.
          </p>
        </section>

        <section className="space-y-2.5 text-sm sm:text-base text-[#1E222B] leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-[#0B0D12]">4. Vos droits &amp; contact</h2>
          <p>
            Vous pouvez demander l’accès, la rectification ou la suppression définitive de vos données en écrivant à{' '}
            <a
              href={`mailto:${settings?.email || 'contact@einsofdigit.gn'}`}
              className="text-[#8C6812] underline underline-offset-2"
            >
              {settings?.email || 'contact@einsofdigit.gn'}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  usePageSeo({
    path: '/404',
    fallbackTitle: 'Page introuvable (404) | EINSOF DIGIT',
    fallbackDescription: 'La page demandée est introuvable. Accédez aux rubriques principales d’EINSOF DIGIT.',
    noIndex: true,
  });

  return (
    <div className="bg-[#F5F6F8] text-[#0B0D12] py-28 sm:py-36">
      <div className="max-w-2xl mx-auto px-5 text-center">
        <p className="text-sm font-semibold text-[#8C6812] tabular-nums">Erreur 404</p>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#0B0D12] mt-3">
          Cette page est introuvable.
        </h1>
        <p className="mt-4 text-base text-[#5B616E]">
          L’adresse demandée a peut-être été déplacée ou supprimée. Voici les accès directs vers nos rubriques principales.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="btn-gold-fill inline-flex items-center gap-2 px-6 py-3 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold"
          >
            Retour à l’accueil
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/services" className="px-5 py-3 bg-white border border-[#E5E7EB] text-xs font-semibold text-[#0B0D12] hover:border-[#C89B2B]">
            Nos services
          </Link>
          <Link to="/portfolio" className="px-5 py-3 bg-white border border-[#E5E7EB] text-xs font-semibold text-[#0B0D12] hover:border-[#C89B2B]">
            Portfolio
          </Link>
          <Link to="/blog" className="px-5 py-3 bg-white border border-[#E5E7EB] text-xs font-semibold text-[#0B0D12] hover:border-[#C89B2B]">
            Blog
          </Link>
          <Link to="/contact" className="px-5 py-3 bg-white border border-[#E5E7EB] text-xs font-semibold text-[#0B0D12] hover:border-[#C89B2B]">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
};
