import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Briefcase, Check, Compass, Cpu, Scale, Shield, Target } from 'lucide-react';
import { EXPERTISE_AREAS } from '../data/siteContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SectionReveal } from '../components/SectionReveal';
import { EASE_EXECUTIVE, EditorialRule } from '../components/MotionPrimitives';

interface ExpertisePageProps {
  onNavigate: (path: string) => void;
  hash?: string;
}

const ICONS: Record<string, React.ReactNode> = {
  'executive-search': <Compass className="w-5 h-5 text-[#C3A477]" />,
  'c-suite-recruitment': <Briefcase className="w-5 h-5 text-[#C3A477]" />,
  'board-non-executive': <Shield className="w-5 h-5 text-[#C3A477]" />,
  'technology-leadership': <Cpu className="w-5 h-5 text-[#C3A477]" />,
  'risk-governance': <Scale className="w-5 h-5 text-[#C3A477]" />,
  'specialist-talent': <Target className="w-5 h-5 text-[#C3A477]" />,
};

export const ExpertisePage: React.FC<ExpertisePageProps> = ({ onNavigate, hash }) => {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(
    hash ? hash.replace('#', '') : null
  );

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      setActiveId(id);
      const target = document.getElementById(id);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, [hash]);

  const scrollToArea = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_EXECUTIVE }}
          >
            <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
              Practice Areas
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
              Executive search &amp; specialist leadership identification.
            </h1>
            <EditorialRule className="w-14 h-[1px] bg-[#C3A477] mt-6" delay={0.15} />
            <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
              ERozet Executive Search partners with organizations on leadership, governance,
              technology, and specialist mandates that demand discretion and original research.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Interactive Practice Overview Cards */}
      <section className="bg-[#F7F5F0] border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20">
          <SectionReveal className="mb-10">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-2">
              Six Specialized Practices
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#14243A]">
              Select a practice area to examine mandate scope.
            </h2>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {EXPERTISE_AREAS.map((area, idx) => {
              const isSelected = activeId === area.id;
              return (
                <motion.button
                  key={area.id}
                  type="button"
                  onClick={() => scrollToArea(area.id)}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_EXECUTIVE }}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  className={`group text-left bg-white border p-7 transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'border-[#C3A477] shadow-[0_12px_28px_-14px_rgba(20,36,58,0.16)]'
                      : 'border-[#E7E4DE] hover:border-[#C3A477] hover:shadow-[0_12px_28px_-14px_rgba(20,36,58,0.12)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-xs font-semibold tracking-[0.16em] text-[#737B86] tabular-nums">
                        {area.number}
                      </span>
                      <span className="w-10 h-10 bg-[#14243A] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                        {ICONS[area.id]}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-medium text-[#14243A] mb-2.5">
                      {area.title}
                    </h3>
                    <p className="text-sm text-[#737B86] leading-relaxed">
                      {area.shortDescription}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E7E4DE] group-hover:border-[#C3A477]/50 flex items-center justify-between text-xs font-semibold tracking-wide text-[#14243A] group-hover:text-[#C3A477] transition-colors">
                    <span>Explore Mandate Scope</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1.5" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Expertise Sections */}
      <section className="bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20 divide-y divide-[#E7E4DE]">
          {EXPERTISE_AREAS.map((area) => {
            const isHighlighted = activeId === area.id;
            return (
              <div
                key={area.id}
                id={area.id}
                className={`py-14 first:pt-4 last:pb-4 scroll-mt-24 transition-colors duration-300 ${
                  isHighlighted ? 'bg-[#F7F5F0]/55 px-6 -mx-6' : ''
                }`}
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
                          className="group inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#14243A] hover:text-[#C3A477] transition-colors cursor-pointer"
                        >
                          <span>Discuss a Mandate</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                </SectionReveal>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Band */}
      <section className="bg-[#F7F5F0] border-t border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20">
          <SectionReveal className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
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
              className="group inline-flex items-center gap-2 px-7 py-3.5 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] hover:-translate-y-[1px] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start a Conversation</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </button>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
};
