import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSeo } from '../hooks/usePageSeo';
import { Breadcrumb } from '../components/Layout';
import { ResilientImage } from '../components/ResilientImage';

interface ServiceDetailPageProps {
  serviceId: 'sites-web' | 'logiciels' | 'reseaux-sociaux';
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({ serviceId }) => {
  const { services, loading } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const service = services.find((s) => s.id === serviceId);

  const jsonLd = useMemo(() => {
    if (!service) return undefined;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@type': 'Service',
        name: service.title,
        description: service.description,
        provider: {
          '@type': 'LocalBusiness',
          name: 'EINSOF DIGIT',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Conakry',
            addressCountry: 'GN',
          },
        },
        areaServed: 'Guinée',
        offers: {
          '@type': 'Offer',
          priceCurrency: 'GNF',
          price: service.startingPriceValue,
          description: service.startingPriceLabel,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${origin}/services` },
          {
            '@type': 'ListItem',
            position: 3,
            name: service.shortTitle,
            item: `${origin}/services/${service.slug}`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: service.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ];
  }, [service]);

  usePageSeo({
    path: `/services/${serviceId}`,
    fallbackTitle: service ? `${service.shortTitle} Conakry | EINSOF DIGIT` : 'Services | EINSOF DIGIT',
    fallbackDescription: service?.heroTagline || 'Services digitaux intégrés à Conakry, Guinée.',
    ogImage: service?.heroImage,
    jsonLd,
  });

  if (loading && !service) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <div className="h-8 w-64 bg-[#F2F2F2] animate-pulse" />
        <div className="h-14 w-2/3 bg-[#F2F2F2] animate-pulse mt-4" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">Service introuvable</h1>
        <Link to="/services" className="mt-6 inline-block text-sm text-[#8C6812] underline">
          Retour aux services
        </Link>
      </div>
    );
  }

  const otherServices = services.filter((s) => s.id !== service.id);

  return (
    <div className="bg-white text-[#0B0D12]">
      {/* 1. Banner */}
      <section className="bg-[#F5F6F8] border-b border-[#E5E7EB] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumb
            items={[
              { label: 'Accueil', to: '/' },
              { label: 'Services', to: '/services' },
              { label: service.shortTitle },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#8C6812] tabular-nums mb-2">
                {service.startingPriceLabel}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#0B0D12] leading-[1.12]">
                {service.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#1E222B] leading-relaxed">
                {service.heroTagline}
              </p>
              <p className="mt-4 text-sm sm:text-base text-[#5B616E] leading-relaxed">
                {service.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to={`/contact?service=${encodeURIComponent(service.shortTitle)}`}
                  className="btn-gold-fill inline-flex items-center gap-2 px-6 py-3.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-sm font-semibold whitespace-nowrap"
                >
                  Demander un devis
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#tarifs"
                  className="inline-flex items-center px-6 py-3.5 border border-[#0B0D12]/25 text-sm font-semibold text-[#0B0D12] hover:border-[#C89B2B] transition-colors whitespace-nowrap"
                >
                  Consulter la grille tarifaire
                </a>
              </div>
            </div>
            <div className="lg:col-span-5 min-h-[280px] border border-[#E5E7EB] overflow-hidden bg-[#F5F6F8]">
              <ResilientImage
                src={service.heroImage}
                alt={service.title}
                fallbackLabel={service.shortTitle}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Target Audiences & Advantages */}
      <section className="py-18 sm:py-22 border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] mb-6">
              Publics concernés
            </h2>
            <ul className="space-y-3.5">
              {service.audiences.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-[#1E222B]">
                  <span className="text-xs font-semibold text-[#8C6812] tabular-nums mt-1">
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] mb-6">
              Avantages différenciants
            </h2>
            <ul className="space-y-3.5">
              {service.advantages.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-[#1E222B]">
                  <Check className="w-4 h-4 text-[#C89B2B] shrink-0 mt-1" aria-hidden="true" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Grille Tarifaire (Exact CDC Section 4 tables, live editable from /admin) */}
      <section id="tarifs" className="py-20 sm:py-24 bg-[#F5F6F8] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mb-12">
            <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0D12]">
              Grille tarifaire — {service.shortTitle}
            </h2>
            <p className="mt-2.5 text-sm text-[#5B616E]">{service.validityNotice}</p>
          </div>

          {/* Pricing Table for Sites Web & Logiciels */}
          {service.pricingTiers && service.pricingTiers.length > 0 && (
            <>
              <div className="overflow-x-auto border border-[#E5E7EB] bg-white">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-[#0B0D12] text-white text-xs font-semibold tracking-wide">
                      <th className="py-4 px-6 w-1/4">Formule</th>
                      <th className="py-4 px-6 w-1/4">Tarif (GNF)</th>
                      <th className="py-4 px-6">Contenu principal</th>
                      <th className="py-4 px-6 text-right w-40">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] text-sm">
                    {service.pricingTiers.map((tier, idx) => (
                      <tr
                        key={tier.id}
                        className={
                          tier.highlighted
                            ? 'bg-[#F5F6F8]'
                            : idx % 2 === 1
                              ? 'bg-[#F5F6F8]/60'
                              : 'bg-white'
                        }
                      >
                        <td className="py-5 px-6 align-top">
                          <p className="font-serif text-lg font-semibold text-[#0B0D12]">
                            {tier.name}
                          </p>
                          {tier.highlighted && (
                            <p className="text-xs font-medium text-[#8C6812] mt-1">
                              Formule recommandée
                            </p>
                          )}
                        </td>
                        <td className="py-5 px-6 align-top tabular-nums">
                          {tier.pricePrefix && (
                            <p className="text-xs text-[#5B616E]">{tier.pricePrefix}</p>
                          )}
                          <p className="font-serif text-xl font-semibold text-[#0B0D12]">
                            {tier.priceAmount} <span className="text-sm font-sans">{tier.currency}</span>
                          </p>
                          {tier.period && (
                            <p className="text-xs text-[#5B616E] mt-0.5">{tier.period}</p>
                          )}
                        </td>
                        <td className="py-5 px-6 align-top text-[#1E222B] leading-relaxed">
                          <p>{tier.summary}</p>
                        </td>
                        <td className="py-5 px-6 align-top text-right">
                          <Link
                            to={`/contact?service=${encodeURIComponent(`${service.shortTitle} — ${tier.name}`)}`}
                            className="inline-flex items-center gap-1 px-3.5 py-2 border border-[#0B0D12] text-xs font-semibold text-[#0B0D12] hover:bg-[#0B0D12] hover:text-white transition-colors whitespace-nowrap"
                          >
                            Choisir
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Tableau 3 for Réseaux Sociaux */}
          {service.socialVolets && service.socialVolets.length > 0 && (
            <div className="space-y-8">
              <div className="p-6 bg-[#0B0D12] text-white border border-[#C89B2B]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#E2BC56]">Abonnement mensuel complet</p>
                  <p className="font-serif text-3xl font-semibold tabular-nums mt-1">
                    {service.startingPriceLabel}
                  </p>
                </div>
                <p className="text-sm text-white/80 max-w-md">
                  Inclut un budget publicitaire Facebook minimum de <strong className="text-[#E2BC56]">1 000 000 GNF par mois</strong> pour la notoriété et le trafic WhatsApp.
                </p>
              </div>

              <div className="overflow-x-auto border border-[#E5E7EB] bg-white">
                <table className="w-full text-left border-collapse min-w-[660px]">
                  <thead>
                    <tr className="bg-[#0B0D12] text-white text-xs font-semibold tracking-wide">
                      <th className="py-4 px-6 w-1/4">Volet</th>
                      <th className="py-4 px-6">Contenu détaillé</th>
                      <th className="py-4 px-6 w-1/4">Fréquence / volume</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] text-sm">
                    {service.socialVolets.map((v, idx) => (
                      <tr key={v.id} className={idx % 2 === 1 ? 'bg-[#F5F6F8]/70' : 'bg-white'}>
                        <td className="py-4 px-6 font-semibold text-[#0B0D12] align-top">
                          {v.volet}
                        </td>
                        <td className="py-4 px-6 text-[#1E222B] leading-relaxed align-top">
                          {v.details}
                        </td>
                        <td className="py-4 px-6 text-[#8C6812] font-medium align-top tabular-nums">
                          {v.frequency}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {service.supplementaryOptions && service.supplementaryOptions.length > 0 && (
                <div className="bg-white border border-[#E5E7EB] p-7">
                  <h3 className="font-serif text-xl font-semibold text-[#0B0D12] mb-4">
                    Options complémentaires (sur devis)
                  </h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[#1E222B]">
                    {service.supplementaryOptions.map((opt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#C89B2B] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Bonus highlights / mandatory mentions */}
          <div className="mt-8 bg-white border border-[#E5E7EB] p-7">
            <h3 className="font-serif text-lg font-semibold text-[#0B0D12] mb-4">
              Garanties &amp; conditions incluses
            </h3>
            <ul className="space-y-2.5 text-sm text-[#1E222B]">
              {service.bonusHighlights.map((b, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 bg-[#C89B2B] mt-2 shrink-0" aria-hidden="true" />
                  <span className="leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 pt-4 border-t border-[#E5E7EB] text-xs text-[#5B616E]">
              Mentions tarifaires : {service.validityNotice} Pour obtenir un devis personnalisé adapté à votre cahier des charges,{' '}
              <Link to="/contact" className="text-[#8C6812] underline underline-offset-2 font-medium">
                contactez notre équipe
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* 4. Processus de réalisation */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0D12]">
              Processus de réalisation
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {service.processSteps.map((st) => (
              <div key={st.step} className="p-6 border border-[#E5E7EB] bg-[#F5F6F8] flex flex-col justify-between">
                <div>
                  <span className="font-serif text-3xl font-semibold text-[#C89B2B] tabular-nums">
                    {st.step}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-[#0B0D12] mt-3">
                    {st.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#5B616E] leading-relaxed">{st.description}</p>
                </div>
                <p className="mt-5 pt-3 border-t border-[#E5E7EB] text-xs text-[#8C6812] font-medium">
                  Livrable : {st.deliverable}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQPage Accordion */}
      <section className="py-20 sm:py-24 bg-[#F5F6F8] border-b border-[#E5E7EB]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0D12]">
              Questions fréquentes
            </h2>
          </div>
          <div className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB] bg-white">
            {service.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#F5F6F8]/60 transition-colors cursor-pointer"
                  >
                    <span className="font-serif text-lg font-semibold text-[#0B0D12]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#C89B2B] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm sm:text-base text-[#5B616E] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Other services + CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div>
            <p className="text-xs font-medium text-[#8C6812]">Découvrir aussi</p>
            <div className="mt-2 flex flex-wrap gap-6">
              {otherServices.map((o) => (
                <Link
                  key={o.id}
                  to={`/services/${o.slug}`}
                  className="link-gold-line font-serif text-xl font-semibold text-[#0B0D12]"
                >
                  {o.shortTitle} ({o.startingPriceLabel})
                </Link>
              ))}
            </div>
          </div>
          <Link
            to={`/contact?service=${encodeURIComponent(service.shortTitle)}`}
            className="btn-gold-fill inline-flex items-center gap-2 px-7 py-3.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-sm font-semibold whitespace-nowrap"
          >
            Demander un devis personnalisé
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
};
