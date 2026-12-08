import React, { useEffect } from 'react';
import { ArrowRight, Briefcase, Check, Compass, Cpu, Scale, Shield, Target } from 'lucide-react';
import { EXPERTISE_AREAS } from '../data/siteContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SectionReveal } from '../components/SectionReveal';

interface ExpertisePageProps {
  onNavigate: (path: string) => void;
  hash?: string;
}

const ICONS: Record<string, React.ReactNode> = {
  'executive-search': <Compass className="w-6 h-6 text-[#C3A477]" />,
  'c-suite-recruitment': <Briefcase className="w-6 h-6 text-[#C3A477]" />,
  'board-non-executive': <Shield className="w-6 h-6 text-[#C3A477]" />,
  'technology-leadership': <Cpu className="w-6 h-6 text-[#C3A477]" />,
  'risk-governance': <Scale className="w-6 h-6 text-[#C3A477]" />,
  'specialist-talent': <Target className="w-6 h-6 text-[#C3A477]" />,
};

export const ExpertisePage: React.FC<ExpertisePageProps> = ({ onNavigate, hash }) => {
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }, [hash]);

  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#14243A] text-white border-b border-[#C3A477]/25">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'Expertise' }]}
            onNavigate={onNavigate}
            tone="dark"
          />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
            Practice Areas
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
            Executive search &amp; specialist leadership identification.
          </h1>
          <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
            ERozet Executive Search partners with organizations on leadership, governance,
            technology, and specialist mandates that demand discretion and original research.
          </p>
        </div>
      </section>

      {/* Quick Anchor Bar */}
      <section className="bg-[#F7F5F0] border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-4 overflow-x-auto">
          <div className="flex items-center gap-6 text-xs font-medium text-[#737B86] whitespace-nowrap">
            {EXPERTISE_AREAS.map((area) => (
              <a
                key={area.id}
                href={`#${area.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(area.id)?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hover:text-[#14243A] transition-colors py-1"
              >
                {area.number}. {area.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Expertise Sections */}
      <section className="bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20 divide-y divide-[#E7E4DE]">
          {EXPERTISE_AREAS.map((area) => (
            <div
              key={area.id}
              id={area.id}
              className="py-14 first:pt-4 last:pb-4 scroll-mt-24"
            >
              <SectionReveal>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-11 h-11 bg-[#14243A] flex items-center justify-center shrink-0">
                        {ICONS[area.id]}
                      </div>
                      <span className="text-xs font-semibold tracking-[0.2em] text-[#C3A477] tabular-nums">
                        PRACTICE {area.number}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#14243A] leading-snug">
                      {area.title}
                    </h2>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <p className="text-base md:text-lg text-[#14243A] font-medium leading-relaxed">
                      {area.shortDescription}
                    </p>
                    <p className="text-sm md:text-[15px] text-[#737B86] leading-relaxed">
                      {area.detailedDescription}
                    </p>
                    <ul className="pt-2 space-y-2.5">
                      {area.focusPoints.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-3 text-sm text-[#20242B]"
                        >
                          <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-3">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            `/contact?category=${encodeURIComponent('Executive Search Enquiry')}`
                          )
                        }
                        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#14243A] hover:text-[#C3A477] transition-colors cursor-pointer"
                      >
                        <span>Discuss a Mandate</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </SectionReveal>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Band */}
      <section className="bg-[#F7F5F0] border-t border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#14243A]">
              Exploring a critical leadership appointment?
            </h2>
            <p className="mt-2 text-sm text-[#737B86] leading-relaxed">
              Share your mandate requirements directly with Elizabeth Rozet for a confidential
              initial discussion.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Start a Conversation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
