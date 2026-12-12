import type {
  AdminUser,
  AgencySettings,
  Article,
  AuditLog,
  Category,
  ContactMessage,
  MediaItem,
  PackThreeInOne,
  PageMeta,
  Project,
  PushBroadcast,
  PushSubscriber,
  RedirectRule,
  ServiceRecord,
} from '../src/types/einsof.ts';

export interface StoredUser extends AdminUser {
  passwordHash: string;
  passwordSalt: string;
}

export interface DatabaseSchema {
  users: StoredUser[];
  categories: Category[];
  articles: Article[];
  projects: Project[];
  services: ServiceRecord[];
  pack: PackThreeInOne;
  messages: ContactMessage[];
  media: MediaItem[];
  pushSubscribers: PushSubscriber[];
  pushBroadcasts: PushBroadcast[];
  pageMetas: PageMeta[];
  redirects: RedirectRule[];
  auditLogs: AuditLog[];
  settings: AgencySettings;
  visitCounter: number;
}

export const IMAGES = {
  hero: '/src/assets/images/hero_einsof_architecture_1796527856287.jpg',
  web: '/src/assets/images/service_web_design_1796527856668.jpg',
  software: '/src/assets/images/service_software_dev_1796527857434.jpg',
  social: '/src/assets/images/service_social_studio_1796527858662.jpg',
  tower: '/src/assets/images/portfolio_bank_preview_1796527858858.jpg',
  team: '/src/assets/images/blog_digital_strategy_1796527859518.jpg',
} as const;

export function createSeedDatabase(): DatabaseSchema {
  const now = '2026-12-06T09:00:00.000Z';

  return {
    users: [],
    visitCounter: 14820,
    settings: {
      agencyName: 'EINSOF DIGIT',
      tagline: 'Services digitaux intégrés à Conakry, Guinée',
      address: 'Quartier Almamya, Commune de Kaloum',
      city: 'Conakry',
      country: 'République de Guinée',
      phone: '+224 620 00 00 00',
      whatsappNumber: '224620000000',
      whatsappDefaultText:
        'Bonjour EINSOF DIGIT, je souhaite échanger au sujet d’un projet digital et obtenir un devis.',
      email: 'contact@einsofdigit.gn',
      hoursWeek: 'Lundi – Vendredi : 08h30 – 18h00',
      hoursSaturday: 'Samedi : 09h00 – 14h00',
      facebookUrl: 'https://facebook.com',
      linkedinUrl: 'https://linkedin.com',
      tiktokUrl: 'https://tiktok.com',
      instagramUrl: 'https://instagram.com',
      autoPushOnArticlePublish: true,
      analyticsEnabled: true,
    },
    categories: [
      {
        id: 'cat-web',
        name: 'Sites web & SEO',
        slug: 'sites-web-seo',
        description: 'Création de sites web professionnels, architecture full stack et référencement naturel en Guinée.',
      },
      {
        id: 'cat-dev',
        name: 'Logiciels & Mobile',
        slug: 'logiciels-mobile',
        description: 'Développement de logiciels métiers, ERP internes et applications mobiles sur mesure.',
      },
      {
        id: 'cat-social',
        name: 'Réseaux sociaux',
        slug: 'reseaux-sociaux',
        description: 'Community management, production vidéo courte et campagnes publicitaires Facebook & LinkedIn.',
      },
      {
        id: 'cat-strategie',
        name: 'Stratégie digitale',
        slug: 'strategie-digitale',
        description: 'Transformation numérique des entreprises à Conakry, en Afrique de l’Ouest et à l’international.',
      },
    ],
    services: [
      {
        id: 'sites-web',
        slug: 'sites-web',
        title: 'Création de sites web professionnels',
        shortTitle: 'Création de sites web',
        heroTagline: 'Des plateformes full stack sur mesure, rapides et conçues pour convertir.',
        startingPriceLabel: 'À partir de 1 500 000 GNF',
        startingPriceValue: 1500000,
        validityNotice: 'Offre valable 30 jours — tarifs exprimés en francs guinéens (GNF).',
        description:
          'Tous les sites livrés par EINSOF DIGIT sont full stack, livrés avec un tableau de bord d’administration associé. Les formules se différencient uniquement par l’étendue des fonctionnalités. Des configurations intermédiaires sont possibles selon vos particularités (par exemple 7 000 000 GNF) ; le tarif définitif est arrêté après recensement précis de vos besoins.',
        heroImage: IMAGES.web,
        audiences: [
          'PME, commerces et entreprises de services en croissance à Conakry et à l’intérieur du pays',
          'Groupes industriels, sociétés minières, cabinets juridiques et institutions financières',
          'Hôtels, cliniques privées, établissements d’enseignement et ONG',
          'Dirigeants souhaitant moderniser leur image via une refonte de site web en Guinée',
        ],
        advantages: [
          'Architecture full stack complète avec tableau de bord d’administration autonome dès l’entrée de gamme',
          'Performance optimisée pour la connexion mobile 4G en Guinée et score SEO technique natif',
          'Design éditorial sur mesure aligné sur votre charte graphique, sans modèles génériques',
          'Accompagnement de proximité à Conakry avec un interlocuteur dédié de l’étude à la mise en ligne',
        ],
        pricingTiers: [
          {
            id: 'tier-demarrage',
            name: 'Démarrage - vitrine full stack',
            pricePrefix: 'À partir de',
            priceAmount: '1 500 000',
            currency: 'GNF',
            summary:
              'Site vitrine professionnel responsive au design soigné : pages de présentation essentielles, formulaire de contact, référencement technique de base et tableau de bord d’administration.',
            features: [
              'Pages de présentation essentielles',
              'Design responsive soigné (mobile, tablette, ordinateur)',
              'Formulaire de contact sécurisé',
              'Référencement technique de base',
              'Tableau de bord d’administration inclus',
            ],
          },
          {
            id: 'tier-essentielle',
            name: 'Essentielle',
            priceAmount: '5 000 000',
            currency: 'GNF',
            summary:
              'Pages de présentation, formulaire de contact, intégration des réseaux sociaux et de la cartographie, statistiques de visites essentielles, référencement technique de base.',
            features: [
              'Architecture éditoriale multi-pages complète',
              'Formulaire de contact et demande de devis',
              'Intégration des réseaux sociaux et de la cartographie',
              'Statistiques de visites essentielles',
              'Référencement technique de base et tableau de bord',
            ],
          },
          {
            id: 'tier-pro',
            name: 'Professionnelle',
            priceAmount: '9 000 000',
            currency: 'GNF',
            highlighted: true,
            summary:
              'Contenu de la formule Essentielle complété par : catalogue de produits ou services, blog avec 5 à 10 articles par mois, chatbot avec assistance vocale, version PWA, notifications push et tableau de bord complet.',
            features: [
              'Tout le contenu de la formule Essentielle',
              'Catalogue détaillé de produits ou services',
              'Blog éditorial avec 5 à 10 articles par mois',
              'Chatbot avec assistance vocale',
              'Version PWA installable et notifications push',
              'Tableau de bord d’administration complet',
            ],
          },
          {
            id: 'tier-premium',
            name: 'Premium',
            pricePrefix: 'Sur devis, au-delà de',
            priceAmount: '9 000 000',
            currency: 'GNF',
            summary:
              'Contenu de la formule Professionnelle complété par les fonctionnalités métiers retenues : recrutement, formation, paiement automatisé, suivi d’activités, intégrations spécifiques.',
            features: [
              'Tout le contenu de la formule Professionnelle',
              'Modules recrutement & plateforme de formation',
              'Paiement automatisé et intégrations spécifiques',
              'Suivi d’activités et workflows métiers sur mesure',
            ],
          },
        ],
        bonusHighlights: [
          'Renouvellement annuel : entre 1 000 000 et 3 000 000 GNF selon l’architecture (hébergement, nom de domaine, maintenance et mises à jour).',
          'Avantage de lancement : campagne publicitaire Facebook offerte le premier mois, garantissant un minimum de 3 000 clics vers le nouveau site.',
          'Correction gratuite, sans limite de durée, de toute anomalie liée au développement initial.',
          'Deux adresses e-mail professionnelles offertes ; adresses supplémentaires sur demande.',
        ],
        processSteps: [
          {
            step: '01',
            title: 'Recensement des besoins',
            deliverable: 'Note de cadrage & devis ferme',
            description: 'Entretien de découverte pour définir vos objectifs commerciaux, vos cibles et la formule la plus adaptée.',
          },
          {
            step: '02',
            title: 'Maquettage UI / UX',
            deliverable: 'Maquettes haute fidélité validées',
            description: 'Création de la direction artistique, de l’arborescence et des parcours utilisateurs sur mobile et ordinateur.',
          },
          {
            step: '03',
            title: 'Développement full stack',
            deliverable: 'Site en préproduction + tableau de bord',
            description: 'Intégration front-end fluide à 60 fps, développement du backend, SEO technique et tests multi-appareils.',
          },
          {
            step: '04',
            title: 'Mise en ligne & lancement',
            deliverable: 'Site HTTPS + campagne 3 000 clics',
            description: 'Déploiement sur CDN mondial, formation à l’administration et activation de votre campagne Facebook offerte.',
          },
        ],
        faqs: [
          {
            question: 'Le tarif d’entrée de 1 500 000 GNF inclut-il vraiment un tableau de bord ?',
            answer:
              'Oui. Tous les sites conçus par EINSOF DIGIT sont full stack et livrés avec un tableau de bord d’administration permettant de mettre à jour vos contenus en toute autonomie.',
          },
          {
            question: 'Peut-on opter pour une configuration intermédiaire entre deux formules ?',
            answer:
              'Tout à fait. Les formules servent de repères clairs, et nous réalisons des configurations intermédiaires (par exemple à 7 000 000 GNF) ajustées exactement à vos besoins après étude.',
          },
          {
            question: 'Comment fonctionne la campagne Facebook offerte au lancement ?',
            answer:
              'Dès la mise en ligne de votre nouveau site, EINSOF DIGIT conçoit et finance votre campagne publicitaire Facebook pendant le premier mois avec une garantie minimale de 3 000 clics qualifiés vers votre site.',
          },
          {
            question: 'Que couvre le renouvellement annuel ?',
            answer:
              'Facturé entre 1 000 000 et 3 000 000 GNF selon la complexité technique, il couvre l’hébergement haute disponibilité, le renouvellement du nom de domaine, les certificats HTTPS, la maintenance et les mises à jour de sécurité.',
          },
          {
            question: 'Quels sont les délais moyens pour créer un site web à Conakry ?',
            answer:
              'Un site vitrine Démarrage est livré en 2 à 3 semaines après réception de vos contenus. Une plateforme Professionnelle ou Premium demande généralement entre 4 et 8 semaines.',
          },
        ],
        updatedAt: now,
      },
      {
        id: 'logiciels',
        slug: 'logiciels',
        title: 'Développement de logiciels métiers et applications mobiles',
        shortTitle: 'Logiciels & applications',
        heroTagline: 'Des outils internes robustes pour structurer, automatiser et piloter votre organisation.',
        startingPriceLabel: 'À partir de 20 000 000 GNF',
        startingPriceValue: 20000000,
        validityNotice: 'Tarif plancher ferme par projet — devis définitif établi après validation du cahier des charges (validité 30 jours, en GNF).',
        description:
          'Nous concevons des logiciels métiers web et des applications mobiles sur mesure destinés à l’usage interne des entreprises : gestion administrative, suivi opérationnel, automatisation des processus et tableaux de bord de pilotage. Le tarif plancher ferme est fixé à partir de 20 000 000 GNF par projet, tant pour les logiciels métiers que pour les applications mobiles.',
        heroImage: IMAGES.software,
        audiences: [
          'Entreprises souhaitant remplacer les fichiers dispersés par un système centralisé et fiable',
          'Sociétés de logistique, transport, BTP, mines et distribution opérant en Guinée',
          'Établissements financiers, cliniques, écoles et cabinets comptables',
          'Directions générales recherchant des tableaux de bord temps réel et une traçabilité stricte',
        ],
        advantages: [
          'Méthodologie rigoureuse en trois étapes contractuelles avant tout développement lourd',
          'Architecture moderne, évolutive, sécurisée (contrôle d’accès par rôles, journalisation, sauvegardes)',
          'Interfaces épurées pensées pour une adoption rapide par vos équipes terrain et bureau',
          'Contrat de maintenance dédié optionnel souscrit séparément lors de la livraison',
        ],
        pricingTiers: [
          {
            id: 'tier-logiciel-metier',
            name: 'Logiciel métier sur mesure',
            pricePrefix: 'À partir de',
            priceAmount: '20 000 000',
            currency: 'GNF',
            period: 'par projet',
            highlighted: true,
            summary:
              'Application web de gestion administrative, suivi opérationnel, automatisation de processus et tableaux de bord de pilotage pour vos équipes internes.',
            features: [
              'Étude préalable et audit de vos processus existants',
              'Cahier des charges fonctionnel détaillé et validé',
              'Gestion des utilisateurs, rôles et permissions',
              'Tableaux de bord décisionnels et exports structurés',
              'Formation des utilisateurs et documentation complète',
            ],
          },
          {
            id: 'tier-app-mobile',
            name: 'Application mobile métier (Android / iOS)',
            pricePrefix: 'À partir de',
            priceAmount: '20 000 000',
            currency: 'GNF',
            period: 'par projet',
            summary:
              'Application mobile dédiée à vos équipes terrain, commerciaux, techniciens ou opérations logistiques, synchronisée avec votre back-office central.',
            features: [
              'Saisie terrain et fonctionnement résilient',
              'Synchronisation sécurisée avec votre serveur central',
              'Notifications et suivi opérationnel en temps réel',
              'Back-office web d’administration et reporting',
            ],
          },
        ],
        bonusHighlights: [
          'Tarif plancher ferme : à partir de 20 000 000 GNF par projet (logiciel métier ou application mobile).',
          'Le tarif définitif est arrêté exclusivement après la phase d’étude et la validation formelle du cahier des charges.',
          'Contrat de maintenance optionnel (souscrit séparément à la livraison) : sauvegardes régulières, gestion des anomalies, assistance technique et mises à jour correctives.',
          'Confidentialité stricte et protection contractuelle des données de votre entreprise.',
        ],
        processSteps: [
          {
            step: '01',
            title: 'Étude préalable',
            deliverable: 'Note de synthèse des besoins',
            description: 'Audit des besoins, analyse détaillée des processus internes et recueil des exigences auprès des équipes métiers.',
          },
          {
            step: '02',
            title: 'Cahier des charges',
            deliverable: 'Cahier des charges validé',
            description: 'Rédaction d’un cahier des charges fonctionnel détaillé décrivant chaque écran, règle métier et rôle, soumis à validation.',
          },
          {
            step: '03',
            title: 'Devis et planning',
            deliverable: 'Tarif définitif & calendrier contractuel',
            description: 'Établissement du budget ferme et du planning de livraison jalonné sur la base du cahier des charges validé.',
          },
          {
            step: '04',
            title: 'Réalisation & recette',
            deliverable: 'Application déployée & équipes formées',
            description: 'Développement itératif, tests d’acceptation, mise en production sécurisée et proposition de contrat de maintenance.',
          },
        ],
        faqs: [
          {
            question: 'Pourquoi le tarif plancher est-il fixé à 20 000 000 GNF par projet ?',
            answer:
              'Un logiciel métier ou une application mobile exige une phase d’audit, un cahier des charges complet, une architecture sécurisée, des tests rigoureux et un accompagnement au déploiement. Ce plancher ferme garantit un niveau de qualité industriel.',
          },
          {
            question: 'Intervenez-vous aussi pour les entreprises situées hors de Conakry ?',
            answer:
              'Oui. Nous accompagnons les entreprises à Conakry ainsi qu’à l’intérieur du pays (Kamsar, Boké, Kindia, Labé, Kankan, Nzérékoré) avec des modalités logistiques précisées dès le cadrage, et à distance à l’international.',
          },
          {
            question: 'Le contrat de maintenance est-il obligatoire ?',
            answer:
              'Non, il est souscrit séparément au moment de la livraison. Il reste vivement recommandé pour bénéficier des sauvegardes régulières, de l’assistance technique, de la gestion des anomalies et des mises à jour correctives.',
          },
          {
            question: 'Sommes-nous propriétaires des données hébergées par le logiciel ?',
            answer:
              'Oui, intégralement. Vos données restent votre propriété exclusive et font l’objet d’engagements stricts de confidentialité et de sécurité.',
          },
          {
            question: 'Pouvez-vous connecter le logiciel à nos outils existants ?',
            answer:
              'Oui, nous étudions lors de la phase préalable les interconnexions nécessaires (exports comptables, e-mails, API tierces, annuaires internes) et les intégrons au cahier des charges.',
          },
        ],
        updatedAt: now,
      },
      {
        id: 'reseaux-sociaux',
        slug: 'reseaux-sociaux',
        title: 'Gestion professionnelle des réseaux sociaux',
        shortTitle: 'Réseaux sociaux',
        heroTagline: 'Une présence quotidienne, filmée sur site à Conakry et soutenue par la publicité ciblée.',
        startingPriceLabel: 'À partir de 7 000 000 GNF / mois',
        startingPriceValue: 7000000,
        validityNotice: 'Abonnement mensuel en GNF — budget publicitaire minimum de 1 000 000 GNF inclus chaque mois (offre valable 30 jours).',
        description:
          'Nous prenons en charge l’intégralité de votre communication sociale : stratégie éditoriale, séances photo et vidéo sur votre site à Conakry, formats courts quotidiens, campagnes publicitaires Facebook orientées trafic WhatsApp et modération continue 7 jours sur 7.',
        heroImage: IMAGES.social,
        audiences: [
          'Marques, enseignes commerciales, restaurants et hôtels souhaitant accroître leur clientèle à Conakry',
          'Entreprises B2B cherchant à renforcer leur crédibilité sur LinkedIn et Facebook',
          'Promoteurs immobiliers, cliniques, écoles et sociétés de services',
          'Organisations n’ayant pas d’équipe interne photo, vidéo et community management',
        ],
        advantages: [
          'Photographe dédié se déplaçant directement sur votre site à Conakry 3 fois par semaine',
          'Rythme éditorial élevé : 1 à 3 vidéos courtes par jour sur Reels, TikTok et LinkedIn',
          'Budget publicitaire minimum de 1 000 000 GNF/mois directement inclus dans l’abonnement',
          'Modération et animation de communauté assurées en continu, 7 jours sur 7',
        ],
        socialVolets: [
          {
            id: 'soc-1',
            volet: 'Publications régulières',
            details: 'Images et textes conformes à la charte graphique du client, diffusés sur Facebook et LinkedIn.',
            frequency: '3 à 5 publications par semaine',
          },
          {
            id: 'soc-2',
            volet: 'Vidéos courtes quotidiennes',
            details: 'Formats courts de 30 à 45 secondes publiés sur Facebook Reels, TikTok et LinkedIn.',
            frequency: '1 à 3 vidéos par jour',
          },
          {
            id: 'soc-3',
            volet: 'Production visuelle sur site',
            details: 'Photographe dédié intervenant sur le site du client à Conakry (séances de 2 à 3 heures).',
            frequency: '3 séances par semaine',
          },
          {
            id: 'soc-4',
            volet: 'Publicité payante',
            details: 'Campagnes Facebook : notoriété, croissance des abonnés, interactions et trafic vers WhatsApp.',
            frequency: 'Budget minimum de 1 000 000 GNF par mois, inclus',
          },
          {
            id: 'soc-5',
            volet: 'Animation et modération',
            details: 'Réponses aux commentaires et aux messages, entretien de la communauté, gestion des avis.',
            frequency: 'En continu, 7 jours sur 7',
          },
          {
            id: 'soc-6',
            volet: 'Stratégie et pilotage',
            details: 'Calendrier éditorial mensuel soumis à validation, veille et analyse des performances.',
            frequency: '1 calendrier et 1 analyse par mois',
          },
        ],
        supplementaryOptions: [
          'Créateurs de contenu guinéens : campagnes UGC et marketing d’influence (sur devis)',
          'Prospection commerciale LinkedIn ciblée pour décideurs B2B (sur devis)',
          'Production vidéo longue : films corporate, documentaires et spots publicitaires (sur devis)',
          'Renforcement de l’identité visuelle et charte graphique complète (sur devis)',
          'Couverture événementielle renforcée : multi-caméras, interviews et capsules résumées (sur devis)',
        ],
        bonusHighlights: [
          'Abonnement mensuel à partir de 7 000 000 GNF / mois.',
          'Budget publicitaire Facebook minimum de 1 000 000 GNF inclus chaque mois.',
          'Pour les interventions hors de Conakry (intérieur du pays), un dispositif tarifaire dédié couvre les déplacements du photographe.',
        ],
        processSteps: [
          {
            step: '01',
            title: 'Audit & ligne éditoriale',
            deliverable: 'Stratégie & calendrier mensuel',
            description: 'Analyse de vos comptes, de vos concurrents et soumission d’un calendrier éditorial complet à valider.',
          },
          {
            step: '02',
            title: 'Tournages & shooting sur site',
            deliverable: '3 séances hebdomadaires (2–3h)',
            description: 'Notre photographe et vidéaste dédié capture vos équipes, produits, coulisses et témoignages clients.',
          },
          {
            step: '03',
            title: 'Diffusion & campagnes pub',
            deliverable: 'Posts, Reels quotidiens & Meta Ads',
            description: 'Montage dynamique, rédaction soignée, publication multi-plateformes et pilotage du budget publicitaire.',
          },
          {
            step: '04',
            title: 'Modération & reporting',
            deliverable: 'Suivi 7j/7 & analyse mensuelle',
            description: 'Réponse continue à votre audience, redirection vers WhatsApp et bilan mensuel chiffré des résultats.',
          },
        ],
        faqs: [
          {
            question: 'Le budget publicitaire est-il vraiment inclus dans les 7 000 000 GNF ?',
            answer:
              'Oui. Un budget publicitaire Facebook minimum de 1 000 000 GNF est inclus chaque mois dans votre abonnement afin de générer de la notoriété, des abonnés et du trafic direct vers WhatsApp.',
          },
          {
            question: 'Validez-vous les contenus avant publication ?',
            answer:
              'Oui. Chaque mois, nous vous soumettons le calendrier éditorial et les axes clés pour validation avant la diffusion des campagnes.',
          },
          {
            question: 'Comment se déroulent les séances photo sur site ?',
            answer:
              'Un photographe dédié intervient directement dans vos locaux à Conakry à raison de 3 séances de 2 à 3 heures par semaine, planifiées selon votre activité pour ne jamais perturber vos opérations.',
          },
          {
            question: 'Est-il possible d’augmenter le budget publicitaire mensuel ?',
            answer:
              'Bien entendu. Le million de GNF inclus constitue un socle minimal ; vous pouvez l’abonder librement selon vos lancements commerciaux ou temps forts saisonniers.',
          },
        ],
        updatedAt: now,
      },
    ],
    pack: {
      title: 'Pack digital trois-en-un',
      subtitle: 'Votre département digital externalisé à Conakry',
      priceLabel: '30 000 000 GNF / mois',
      validityNotice: 'Tarif mensuel en francs guinéens (GNF) — offre valable 30 jours, personnalisable sur devis.',
      description:
        'Le pack digital trois-en-un fait d’EINSOF DIGIT le département digital externalisé de votre entreprise. Il réunit en un seul contrat l’ensemble de nos expertises : réseaux sociaux, sites web, logiciels métiers, maintenance continue et visibilité.',
      volets: [
        {
          code: 'Volet 1',
          title: 'Réseaux sociaux',
          description: 'Intégralité de la formule professionnelle : publications, 1 à 3 vidéos courtes/jour, 3 séances sur site/semaine, modération 7j/7 et budget pub inclus.',
        },
        {
          code: 'Volet 2',
          title: 'Sites web',
          description: 'Création, refonte et gestion continue d’un ou de plusieurs sites web selon l’évolution de vos besoins commerciaux.',
        },
        {
          code: 'Volet 3',
          title: 'Logiciels métiers',
          description: 'Développement d’une ou de plusieurs applications internes, planifiées et livrées selon vos priorités stratégiques.',
        },
        {
          code: 'Volet 4',
          title: 'Maintenance continue',
          description: 'Correction des bugs, mises à jour de sécurité et ajustements sur l’ensemble des outils réalisés, sans frais supplémentaires.',
        },
        {
          code: 'Volet 5',
          title: 'Visibilité',
          description: 'Stratégie de communication globale, campagnes publicitaires, référencement naturel (SEO) et reporting mensuel consolidé.',
        },
      ],
      updatedAt: now,
    },
    projects: [
      {
        id: 'proj-kaloum-capital',
        title: 'Portail institutionnel Kaloum Capital',
        client: 'Kaloum Capital Partners',
        category: 'site-web',
        sector: 'Finance & Investissement',
        url: 'https://example.com',
        previewMode: 'interactive-mock',
        screenshotUrl: IMAGES.tower,
        shortDescription:
          'Site corporate full stack avec espace publications financières, simulateur indicatif, tableau de bord éditorial et SEO institutionnel.',
        technologies: ['TypeScript', 'React', 'PostgreSQL', 'Tailwind CSS', 'PWA'],
        resultsHighlight: '+185 % de demandes de rendez-vous qualifiées en 4 mois',
        year: '2026',
        featured: true,
        displayOrder: 1,
        published: true,
        frameAllowed: false,
        mockSections: [
          {
            eyebrow: 'Kaloum · Conakry',
            heading: 'Structurer les investissements durables en Afrique de l’Ouest.',
            body: 'Banque d’affaires indépendante accompagnant les groupes industriels, infrastructures et PME guinéennes dans leurs levées de fonds.',
            metricLabel: 'Actifs conseillés',
            metricValue: '420 Mrd GNF',
          },
          {
            eyebrow: 'Nos expertises',
            heading: 'Conseil financier, fusions-acquisitions & financements structurés.',
            body: 'Une équipe senior basée à Kaloum et connectée aux investisseurs régionaux et internationaux.',
            metricLabel: 'Opérations clôturées',
            metricValue: '28 mandats',
          },
          {
            eyebrow: 'Publications trimestrielles',
            heading: 'Observatoire économique Guinée 2026.',
            body: 'Rapports sectoriels téléchargeables sur les mines, l’énergie, la logistique portuaire et l’agro-industrie.',
            metricLabel: 'Lecteurs abonnés',
            metricValue: '3 400+',
          },
        ],
      },
      {
        id: 'proj-nimba-logistics',
        title: 'Plateforme web Nimba Transit & Logistique',
        client: 'Nimba Logistics SA',
        category: 'site-web',
        sector: 'Transport & Logistique',
        url: 'https://example.com',
        previewMode: 'interactive-mock',
        screenshotUrl: IMAGES.hero,
        shortDescription:
          'Refonte complète du site corporate avec demande de cotation maritime/aérienne, pages corridors Conakry–Bamako et blog sectoriel.',
        technologies: ['React', 'Express', 'PostgreSQL', 'SEO JSON-LD'],
        resultsHighlight: 'Top 3 Google sur « transit maritime Conakry » en 90 jours',
        year: '2026',
        featured: true,
        displayOrder: 2,
        published: true,
        frameAllowed: false,
        mockSections: [
          {
            eyebrow: 'Port Autonome de Conakry',
            heading: 'Maîtriser chaque maillon de votre chaîne logistique.',
            body: 'Dédouanement, fret maritime, transport minier et entreposage sous douane à Conakry, Kamsar et vers la sous-région.',
            metricLabel: 'Conteneurs traités / an',
            metricValue: '6 800 EVP',
          },
          {
            eyebrow: 'Corridors desservis',
            heading: 'Guinée intérieure, Mali, Sénégal & Côte d’Ivoire.',
            body: 'Flotte GPS suivie en continu et interlocuteur dédié pour chaque dossier d’import-export.',
            metricLabel: 'Ponctualité moyenne',
            metricValue: '98,4 %',
          },
          {
            eyebrow: 'Cotation express',
            heading: 'Recevez un chiffrage sous 4 heures ouvrées.',
            body: 'Transmission directe de vos bordereaux et suivi instantané via WhatsApp professionnel.',
          },
        ],
      },
      {
        id: 'proj-atelier-kankan',
        title: 'Maison Belvédère Hôtel & Résidences',
        client: 'Groupe Belvédère Conakry',
        category: 'site-web',
        sector: 'Hôtellerie & Tourisme',
        url: 'https://example.com',
        previewMode: 'interactive-mock',
        screenshotUrl: IMAGES.web,
        shortDescription:
          'Site vitrine haut de gamme présentant suites, restaurant panoramique, salles de séminaire et demandes de réservation directes.',
        technologies: ['TypeScript', 'Motion', 'Tailwind CSS', 'PWA'],
        resultsHighlight: '+3 800 clics qualifiés dès le premier mois de lancement',
        year: '2026',
        featured: true,
        displayOrder: 3,
        published: true,
        frameAllowed: false,
        mockSections: [
          {
            eyebrow: 'Corniche Nord · Conakry',
            heading: 'L’art de recevoir face à l’océan Atlantique.',
            body: '48 suites lumineuses, table gastronomique, salon exécutif et conciergerie privée pour vos séjours d’affaires.',
            metricLabel: 'Note clients',
            metricValue: '4,9 / 5',
          },
          {
            eyebrow: 'Séminaires & Conférences',
            heading: 'Espaces modulables jusqu’à 250 participants.',
            body: 'Équipement audiovisuel complet, fibre dédiée et service traiteur sur mesure.',
          },
          {
            eyebrow: 'Réservation directe',
            heading: 'Meilleur tarif garanti et transfert aéroport inclus.',
            body: 'Contact direct réception par formulaire ou WhatsApp 7j/7.',
          },
        ],
      },
      {
        id: 'proj-erp-siguiri',
        title: 'SiguiriOps — ERP de suivi de flotte & chantiers',
        client: 'Siguiri Infrastructures BTP',
        category: 'logiciel',
        sector: 'BTP & Mines',
        url: 'https://example.com',
        previewMode: 'screenshot',
        screenshotUrl: IMAGES.software,
        shortDescription:
          'Logiciel métier interne gérant 140 engins, bons de carburant, maintenance préventive, pointage terrain et tableaux de bord direction.',
        technologies: ['TypeScript', 'Node.js', 'PostgreSQL', 'React', 'RBAC'],
        resultsHighlight: '–22 % de pertes de carburant dès le premier trimestre',
        year: '2026',
        featured: true,
        displayOrder: 4,
        published: true,
      },
      {
        id: 'proj-medcare-gn',
        title: 'CliniqueCore — Gestion patients & facturation',
        client: 'Polyclinique Dixinn Santé',
        category: 'logiciel',
        sector: 'Santé',
        url: 'https://example.com',
        previewMode: 'screenshot',
        screenshotUrl: IMAGES.team,
        shortDescription:
          'Application web interne centralisant dossiers médicaux, agenda des praticiens, pharmacie interne, laboratoire et facturation.',
        technologies: ['React', 'TypeScript', 'Express', 'PostgreSQL'],
        resultsHighlight: 'Temps d’accueil patient divisé par 2,5',
        year: '2025',
        featured: true,
        displayOrder: 5,
        published: true,
      },
      {
        id: 'proj-distri-mobile',
        title: 'GuinéeForce — App mobile commerciaux terrain',
        client: 'Atlantique Distribution SARL',
        category: 'logiciel',
        sector: 'Distribution & Commerce',
        url: 'https://example.com',
        previewMode: 'screenshot',
        screenshotUrl: IMAGES.social,
        shortDescription:
          'Application mobile de prise de commandes hors ligne, suivi des tournées à Conakry et Kindia, stocks et encaissements consolidés.',
        technologies: ['PWA / Mobile', 'TypeScript', 'Sync Offline', 'API REST'],
        resultsHighlight: '+34 % de commandes traitées par commercial',
        year: '2026',
        featured: true,
        displayOrder: 6,
        published: true,
      },
    ],
    articles: [
      {
        id: 'art-1',
        title: 'Combien coûte la création d’un site web professionnel à Conakry en 2026 ?',
        slug: 'cout-creation-site-web-conakry-2026',
        excerpt:
          'Tour d’horizon transparent des tarifs en francs guinéens (GNF), des fonctionnalités indispensables et des pièges à éviter avant de lancer votre site vitrine ou corporate.',
        content: `## Comprendre les écarts de prix en Guinée

En République de Guinée, demander trois devis pour la création d’un site web conduit souvent à des montants très éloignés. La différence tient rarement au seul design : elle repose surtout sur l’architecture technique, la présence d’un **tableau de bord d’administration**, la qualité du référencement naturel et les garanties après livraison.

Chez EINSOF DIGIT, tous les sites livrés sont **full stack** avec tableau de bord inclus, dès **1 500 000 GNF** pour un site vitrine de démarrage.

## Les quatre niveaux de formules chez EINSOF DIGIT

### 1. Formule Démarrage (à partir de 1 500 000 GNF)
Idéale pour les PME et professions libérales qui souhaitent une présence crédible immédiate : pages de présentation essentielles, formulaire de contact sécurisé, référencement technique de base et tableau de bord.

### 2. Formule Essentielle (5 000 000 GNF)
Conçue pour les entreprises établies : intégration des réseaux sociaux, cartographie, statistiques de visites essentielles et architecture multi-pages soignée.

### 3. Formule Professionnelle (9 000 000 GNF)
Inclut un catalogue de produits ou services, un blog SEO (5 à 10 articles par mois), une version **PWA installable**, des notifications push et un tableau de bord complet.

### 4. Formule Premium (sur devis, au-delà de 9 000 000 GNF)
Ajoute vos modules métiers spécifiques : recrutement, formation, paiement automatisé ou suivi d’activités.

## Anticiper le coût total sur un an

Au-delà de la création initiale, prévoyez le renouvellement annuel (entre **1 000 000 et 3 000 000 GNF** selon l’architecture) couvrant le nom de domaine, l’hébergement haute disponibilité et la maintenance.

> Un site performant doit générer des contacts mesurables dès le premier mois. C’est pourquoi chaque lancement inclut une campagne Facebook offerte garantissant un minimum de 3 000 clics.

## Checklist avant de choisir votre agence web à Conakry

- Exiger un site rapide sur mobile 4G (temps de chargement inférieur à 2 secondes)
- Vérifier que vous disposez d’un accès autonome pour modifier vos textes et tarifs
- S’assurer que le SEO technique (balises, sitemap, données structurées) est inclus dès la conception
- Demander une garantie écrite de correction des anomalies liées au développement initial`,
        categorySlug: 'sites-web-seo',
        tags: ['création site web Conakry', 'tarifs GNF', 'agence web Guinée'],
        coverImage: IMAGES.web,
        coverAlt: 'Ordinateur présentant un site web corporate moderne sur un bureau en travertine',
        authorName: 'Direction Éditoriale EINSOF DIGIT',
        readingTimeMinutes: 4,
        status: 'published',
        publishedAt: '2026-12-02T10:00:00.000Z',
        updatedAt: '2026-12-02T10:00:00.000Z',
        metaTitle: 'Prix création site web Conakry 2026 | EINSOF DIGIT',
        metaDescription:
          'Découvrez les tarifs réels pour créer un site web full stack à Conakry dès 1 500 000 GNF : formules, renouvellement annuel et critères de choix.',
        views: 1240,
      },
      {
        id: 'art-2',
        title: 'Pourquoi investir dans un logiciel métier sur mesure plutôt que multiplier les tableurs ?',
        slug: 'logiciel-metier-sur-mesure-guinee',
        excerpt:
          'Erreurs de saisie, fichiers dupliqués et manque de visibilité freinent la croissance des PME guinéennes. Voici comment réussir votre cahier des charges.',
        content: `## Les limites invisibles de la gestion sur fichiers dispersés

Lorsque votre entreprise dépasse dix collaborateurs ou plusieurs sites entre Conakry et l’intérieur du pays, les feuilles de calcul atteignent vite leurs limites : versions contradictoires, suppressions accidentelles, impossibilité de tracer qui a validé une dépense ou un bon de sortie.

## Les trois étapes clés d’un projet logiciel réussi

### Étape 1 : L’étude préalable
Un bon outil commence toujours sur le terrain. Nous observons vos processus réels afin de produire une **note de synthèse des besoins** fidèle au quotidien de vos équipes.

### Étape 2 : Le cahier des charges fonctionnel
Chaque écran, chaque règle de validation et chaque rôle utilisateur (direction, comptabilité, exploitation) est documenté et validé par vos soins avant le développement.

### Étape 3 : Devis ferme et planning jalonné
Sur cette base précise, nous arrêtons le tarif définitif (à partir de **20 000 000 GNF** par projet) et un calendrier de livraisons intermédiaires transparent.

## Retour sur investissement mesurable

- Réduction immédiate des erreurs administratives et doublons
- Tableaux de bord direction disponibles en temps réel sur mobile et ordinateur
- Sécurité renforcée : droits d’accès granulaires et sauvegardes automatiques`,
        categorySlug: 'logiciels-mobile',
        tags: ['logiciel sur mesure Guinée', 'ERP Conakry', 'application mobile'],
        coverImage: IMAGES.software,
        coverAlt: 'Tablette et smartphone affichant des tableaux de bord de gestion sur fond marbre clair',
        authorName: 'Pôle Ingénierie EINSOF DIGIT',
        readingTimeMinutes: 3,
        status: 'published',
        publishedAt: '2026-11-26T09:30:00.000Z',
        updatedAt: '2026-11-26T09:30:00.000Z',
        metaTitle: 'Logiciel métier sur mesure en Guinée | EINSOF DIGIT',
        metaDescription:
          'Remplacez les tableurs dispersés par un logiciel de gestion sur mesure à Conakry : étude, cahier des charges et retour sur investissement.',
        views: 890,
      },
      {
        id: 'art-3',
        title: 'Réseaux sociaux à Conakry : la méthode des vidéos courtes quotidiennes qui génèrent des clients',
        slug: 'reseaux-sociaux-conakry-videos-courtes',
        excerpt:
          'Facebook Reels, TikTok et LinkedIn dominent l’attention en Guinée. Comment allier tournages sur site et publicité ciblée vers WhatsApp.',
        content: `## L’attention s’est déplacée vers le format vertical court

À Conakry, la majorité des prospects découvrent une entreprise depuis leur smartphone. Les vidéos de **30 à 45 secondes** authentiques — filmées directement dans vos locaux avec vos vrais produits et vos équipes — surclassent largement les visuels génériques.

## Le trio gagnant pour convertir sur Facebook et LinkedIn

### 1. Régularité sans faille
Publier 3 à 5 posts structurés par semaine et **1 à 3 vidéos courtes par jour** installe durablement votre marque dans l’esprit de vos clients.

### 2. Production visuelle sur site
Rien ne remplace un photographe et vidéaste dédié présent 3 fois par semaine sur votre site (séances de 2 à 3 heures) pour capter la qualité réelle de votre savoir-faire.

### 3. Publicité payante orientée WhatsApp
Soutenir vos meilleurs contenus avec un **budget publicitaire dédié (minimum 1 000 000 GNF/mois)** transforme les vues en conversations commerciales directes sur WhatsApp.

## La réactivité fait la vente

Une modération active **7 jours sur 7** évite de perdre des prospects chauds qui posent une question en commentaire ou en message privé en soirée ou le week-end.`,
        categorySlug: 'reseaux-sociaux',
        tags: ['gestion réseaux sociaux Conakry', 'publicité Facebook', 'community manager Guinée'],
        coverImage: IMAGES.social,
        coverAlt: 'Studio de production photo et vidéo lumineux avec caméra cinéma et réflecteur doré',
        authorName: 'Studio Social EINSOF DIGIT',
        readingTimeMinutes: 3,
        status: 'published',
        publishedAt: '2026-11-18T14:00:00.000Z',
        updatedAt: '2026-11-18T14:00:00.000Z',
        metaTitle: 'Gestion des réseaux sociaux Conakry : guide Reels & Ads',
        metaDescription:
          'Comment convertir sur Facebook, TikTok et LinkedIn en Guinée grâce aux vidéos courtes quotidiennes, au shooting sur site et à la pub WhatsApp.',
        views: 1510,
      },
      {
        id: 'art-4',
        title: 'Référencement naturel (SEO) en Guinée : apparaître en premier sur Google à Conakry',
        slug: 'referencement-naturel-seo-guinee-conakry',
        excerpt:
          'Les fondamentaux techniques et éditoriaux pour capter les recherches stratégiques en Guinée, en Afrique francophone et à l’international.',
        content: `## Le SEO commence dès la conception du site

Le référencement naturel ne s’ajoute pas une fois le site terminé. Il repose sur une structure technique irréprochable : URLs courtes en minuscules sans accents, un seul titre **H1** par page, balises title (60 caractères max) et méta-descriptions (155 caractères max) uniques.

## Les données structurées JSON-LD indispensables

Pour aider Google à comprendre précisément votre activité à Conakry, un site corporate doit exposer :

- **LocalBusiness** : adresse à Conakry, horaires d’ouverture, numéro de téléphone
- **Service** : description claire de chaque prestation
- **FAQPage** : réponses directes aux questions fréquentes de vos clients
- **Article & BreadcrumbList** : hiérarchie éditoriale et fil d’Ariane

## Publier 5 à 10 articles ciblés par mois

La constance éditoriale reste le meilleur levier pour devancer durablement vos concurrents sur des requêtes locales et internationales, tout en fidélisant vos lecteurs grâce aux **notifications push PWA**.`,
        categorySlug: 'strategie-digitale',
        tags: ['référencement naturel Guinée', 'SEO Conakry', 'pack digital Guinée'],
        coverImage: IMAGES.team,
        coverAlt: 'Équipe de dirigeants collaborant autour d’une table de stratégie digitale lumineuse',
        authorName: 'Direction Éditoriale EINSOF DIGIT',
        readingTimeMinutes: 3,
        status: 'published',
        publishedAt: '2026-11-09T11:15:00.000Z',
        updatedAt: '2026-11-09T11:15:00.000Z',
        metaTitle: 'SEO en Guinée : réussir son référencement à Conakry',
        metaDescription:
          'Guide pratique du référencement naturel en Guinée : Core Web Vitals, données structurées JSON-LD et stratégie de contenu éditorial.',
        views: 970,
      },
    ],
    messages: [
      {
        id: 'msg-1',
        name: 'Ibrahima Sory Camara',
        company: 'Horizon Mining Services',
        email: 'i.camara@horizonmining.gn',
        phone: '+224 622 41 18 09',
        service: 'Création de site web',
        budget: '5 000 000 – 9 000 000 GNF',
        message:
          'Bonjour, nous souhaitons refondre notre site corporate avec un catalogue de nos prestations industrielles et une version PWA. Pouvons-nous planifier une rencontre à Kaloum cette semaine ?',
        status: 'nouveau',
        createdAt: '2026-12-05T15:20:00.000Z',
      },
      {
        id: 'msg-2',
        name: 'Fatoumata Binta Diallo',
        company: 'Résidence Corniche',
        email: 'direction@residencecorniche.gn',
        phone: '+224 628 73 04 52',
        service: 'Gestion des réseaux sociaux',
        budget: '7 000 000 GNF / mois',
        message:
          'Nous lançons une nouvelle aile hôtelière en janvier et recherchons une équipe complète pour les tournages sur site et nos campagnes Facebook vers WhatsApp.',
        status: 'traite',
        internalNotes: 'Appel découverte effectué le 04/12. Proposition envoyée.',
        createdAt: '2026-12-03T11:05:00.000Z',
      },
      {
        id: 'msg-3',
        name: 'Ousmane Barry',
        company: 'Fouta Distribution SARL',
        email: 'o.barry@foutadistribution.gn',
        phone: '+224 621 90 12 44',
        service: 'Logiciel métier / Application mobile',
        budget: '20 000 000+ GNF',
        message:
          'Besoin d’un outil interne pour suivre nos stocks entre l’entrepôt de Matoto et nos agences de Kindia et Labé.',
        status: 'archive',
        internalNotes: 'Phase d’étude planifiée pour T1 2027.',
        createdAt: '2026-11-28T09:45:00.000Z',
      },
    ],
    media: [
      {
        id: 'med-1',
        title: 'Siège architectural EINSOF DIGIT',
        alt: 'Atrium moderne blanc noir et doré baigné de lumière naturelle',
        url: IMAGES.hero,
        mediaType: 'image',
        collection: 'production',
        format: 'WEBP',
        sizeKb: 284,
        width: 1920,
        height: 1080,
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'med-2',
        title: 'Direction artistique web sur travertine',
        alt: 'Ordinateur affichant un site vitrine éditorial épuré',
        url: IMAGES.web,
        mediaType: 'image',
        collection: 'portfolio',
        format: 'WEBP',
        sizeKb: 196,
        width: 1600,
        height: 1200,
        createdAt: '2026-11-29T10:00:00.000Z',
      },
      {
        id: 'med-3',
        title: 'Tournage studio — Production vidéo Conakry',
        alt: 'Caméra cinéma sur trépied avec réflecteur doré en studio lumineux',
        url: IMAGES.social,
        mediaType: 'image',
        collection: 'production',
        format: 'WEBP',
        sizeKb: 242,
        width: 1600,
        height: 1200,
        createdAt: '2026-11-24T10:00:00.000Z',
      },
      {
        id: 'med-4',
        title: 'Comité stratégique & ateliers clients',
        alt: 'Réunion de direction digitale autour d’une table claire',
        url: IMAGES.team,
        mediaType: 'image',
        collection: 'evenement',
        format: 'WEBP',
        sizeKb: 218,
        width: 1600,
        height: 1200,
        createdAt: '2026-11-20T10:00:00.000Z',
      },
      {
        id: 'med-5',
        title: 'Architecture corporate Kaloum',
        alt: 'Tour de bureaux vitrée reflétant la lumière dorée à Conakry',
        url: IMAGES.tower,
        mediaType: 'image',
        collection: 'portfolio',
        format: 'WEBP',
        sizeKb: 230,
        width: 1200,
        height: 1600,
        createdAt: '2026-11-15T10:00:00.000Z',
      },
      {
        id: 'med-6',
        title: 'Interfaces analytiques & mobilité',
        alt: 'Tablette et smartphone présentant des indicateurs métiers dorés',
        url: IMAGES.software,
        mediaType: 'image',
        collection: 'evenement',
        format: 'WEBP',
        sizeKb: 185,
        width: 1600,
        height: 1200,
        createdAt: '2026-11-12T10:00:00.000Z',
      },
    ],
    pushSubscribers: [
      {
        id: 'sub-1',
        endpoint: 'https://push.einsofdigit.gn/demo/subscriber-01',
        deviceLabel: 'Android Chrome · Conakry',
        subscribedAt: '2026-11-19T12:10:00.000Z',
      },
      {
        id: 'sub-2',
        endpoint: 'https://push.einsofdigit.gn/demo/subscriber-02',
        deviceLabel: 'iOS 17 Safari PWA · Conakry',
        subscribedAt: '2026-11-27T16:40:00.000Z',
      },
      {
        id: 'sub-3',
        endpoint: 'https://push.einsofdigit.gn/demo/subscriber-03',
        deviceLabel: 'Desktop Edge · Dakar',
        subscribedAt: '2026-12-01T08:15:00.000Z',
      },
    ],
    pushBroadcasts: [
      {
        id: 'pb-1',
        title: 'Nouvel article : Tarifs sites web Conakry 2026',
        body: 'Découvrez nos 4 formules full stack à partir de 1 500 000 GNF avec campagne Facebook offerte.',
        url: '/blog/cout-creation-site-web-conakry-2026',
        trigger: 'article_published',
        recipientCount: 3,
        sentAt: '2026-12-02T10:01:00.000Z',
        sentBy: 'Système automatique',
      },
      {
        id: 'pb-2',
        title: 'Offre de lancement 3 000 clics garantis',
        body: 'Votre première campagne publicitaire Facebook est offerte pour toute création de site web.',
        url: '/services/sites-web',
        trigger: 'manual',
        recipientCount: 2,
        sentAt: '2026-11-25T11:00:00.000Z',
        sentBy: 'Direction EINSOF DIGIT',
      },
    ],
    pageMetas: [
      {
        path: '/',
        label: 'Accueil',
        title: 'EINSOF DIGIT – Agence digitale Conakry, Guinée',
        description:
          'Agence web haut de gamme à Conakry : création de sites web full stack dès 1 500 000 GNF, logiciels métiers et gestion des réseaux sociaux.',
        ogImage: IMAGES.hero,
        updatedAt: now,
      },
      {
        path: '/a-propos',
        label: 'À propos',
        title: 'À propos d’EINSOF DIGIT – Agence web à Conakry',
        description:
          'Découvrez l’histoire, la vision, les valeurs et la méthode en 4 temps d’EINSOF DIGIT, partenaire digital des entreprises en Guinée.',
        ogImage: IMAGES.team,
        updatedAt: now,
      },
      {
        path: '/services',
        label: 'Services (vue d’ensemble)',
        title: 'Nos services digitaux & tarifs GNF | EINSOF DIGIT',
        description:
          'Sites web dès 1 500 000 GNF, logiciels sur mesure dès 20 000 000 GNF, réseaux sociaux dès 7 000 000 GNF/mois et Pack digital 3-en-1.',
        ogImage: IMAGES.hero,
        updatedAt: now,
      },
      {
        path: '/services/sites-web',
        label: 'Service : Sites web',
        title: 'Création site web Conakry dès 1 500 000 GNF',
        description:
          'Sites web professionnels full stack avec tableau de bord inclus, SEO technique et campagne Facebook de 3 000 clics offerte au lancement.',
        ogImage: IMAGES.web,
        updatedAt: now,
      },
      {
        path: '/services/logiciels',
        label: 'Service : Logiciels & Mobile',
        title: 'Développement logiciel sur mesure Guinée | EINSOF',
        description:
          'Logiciels métiers et applications mobiles sur mesure à Conakry à partir de 20 000 000 GNF : étude préalable, cahier des charges et maintenance.',
        ogImage: IMAGES.software,
        updatedAt: now,
      },
      {
        path: '/services/reseaux-sociaux',
        label: 'Service : Réseaux sociaux',
        title: 'Gestion réseaux sociaux Conakry | EINSOF DIGIT',
        description:
          'Abonnement dès 7 000 000 GNF/mois : 1 à 3 vidéos/jour, photographe sur site 3x/semaine, modération 7j/7 et 1 000 000 GNF de pub inclus.',
        ogImage: IMAGES.social,
        updatedAt: now,
      },
      {
        path: '/portfolio',
        label: 'Galerie & Portfolio',
        title: 'Portfolio & réalisations web Conakry | EINSOF DIGIT',
        description:
          'Explorez nos sites web avec aperçu interactif navigable, nos logiciels métiers livrés et notre galerie média en Guinée.',
        ogImage: IMAGES.tower,
        updatedAt: now,
      },
      {
        path: '/blog',
        label: 'Blog éditorial',
        title: 'Blog SEO, web & marketing digital Guinée | EINSOF',
        description:
          'Conseils d’experts sur la création de site web, le référencement naturel, les logiciels de gestion et les réseaux sociaux à Conakry.',
        ogImage: IMAGES.team,
        updatedAt: now,
      },
      {
        path: '/contact',
        label: 'Contact & Devis',
        title: 'Contact & demande de devis | EINSOF DIGIT Conakry',
        description:
          'Contactez EINSOF DIGIT à Kaloum, Conakry pour obtenir un devis personnalisé ou discuter directement sur WhatsApp.',
        ogImage: IMAGES.hero,
        updatedAt: now,
      },
    ],
    redirects: [
      {
        id: 'red-1',
        fromPath: '/accueil',
        toPath: '/',
        statusCode: 301,
        createdAt: now,
      },
      {
        id: 'red-2',
        fromPath: '/tarifs',
        toPath: '/services',
        statusCode: 301,
        createdAt: now,
      },
    ],
    auditLogs: [
      {
        id: 'log-1',
        actorEmail: 'system@einsofdigit.gn',
        actorRole: 'admin',
        action: 'INITIALISATION',
        target: 'Catalogue commercial OFF-DIG-2026-11 v4.0 chargé',
        timestamp: now,
      },
    ],
  };
}
