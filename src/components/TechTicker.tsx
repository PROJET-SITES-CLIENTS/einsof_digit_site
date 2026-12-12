import React from 'react';

const ITEMS = [
  'Sites Web Full Stack',
  'Applications Mobiles',
  'Logiciels Métiers',
  'Architecture 3D & WebGL',
  'PWA & Notifications Push',
  'SEO Google Guinée',
  'Campagnes Meta Ads',
  'Production Vidéo & Photo',
  'Pack Digital 3-en-1',
];

export const TechTicker: React.FC = () => {
  const doubled = [...ITEMS, ...ITEMS];

  return (
    <div
      aria-label="Domaines d’expertise digitale EINSOF DIGIT"
      className="marquee-wrap relative w-full overflow-hidden bg-[#050608] border-y border-white/[0.08] select-none"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
      }}
    >
      <div className="marquee-track py-5">
        {doubled.map((item, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-8 px-8 font-serif text-xs sm:text-sm font-medium text-white/70 tracking-[0.04em] whitespace-nowrap"
          >
            <span>{item}</span>
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]/80"
            />
          </span>
        ))}
      </div>
    </div>
  );
};
