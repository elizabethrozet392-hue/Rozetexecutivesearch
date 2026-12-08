import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { ResilientImage } from '../components/ResilientImage';
import { SectionReveal } from '../components/SectionReveal';
import { ERozetLogo } from '../components/ERozetLogo';
import {
  EASE_EXECUTIVE,
  EditorialRule,
  StaggeredHeadline,
} from '../components/MotionPrimitives';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const PRACTICE_DIRECTORY = [
  {
    number: '01',
    title: 'About Elizabeth Rozet',
    summary:
      'Former technical and corporate talent acquisition experience at Google (15+ teams, 22,000+ resumes reviewed) and Amazon, now leading an independent executive search practice.',
    cta: 'Read Founder Profile',
    path: '/about',
  },
  {
    number: '02',
    title: 'Areas of Expertise',
    summary:
      'Executive Search, C-Suite & Senior Leadership, Board & Non-Executive Search, Technology Leadership, Risk & Governance, and Specialist Talent Identification.',
    cta: 'Explore Practice Areas',
    path: '/expertise',
  },
  {
    number: '03',
    title: 'Our Approach',
    summary:
      'A disciplined five-stage search methodology from mandate definition and original research through direct engagement, profile review, and search support.',
    cta: 'View Five-Stage Methodology',
    path: '/approach',
  },
  {
    number: '04',
    title: 'For Organizations',
    summary:
      'Independent search partnerships delivering leadership sourcing, C-suite support, board research, and specialist talent mapping.',
    cta: 'Advisory for Organizations',
    path: '/organizations',
  },
  {
    number: '05',
    title: 'For Candidates',
    summary:
      'Discreet, candid engagement for accomplished executives and specialist leaders considering board, leadership, or senior career opportunities.',
    cta: 'Candidate Engagement',
    path: '/candidates',
  },
  {
    number: '06',
    title: 'Written Enquiries',
    summary:
      'Initiate a confidential conversation directly with Elizabeth Rozet regarding executive mandates, leadership advisory, or career alignment.',
    cta: 'Contact Elizabeth',
    path: '/contact',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { homeContent, siteSettings } = useSiteContent();
  const shouldReduceMotion = useReducedMotion();

  const handleLink = (e: React.MouseEvent, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#14243A] text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            initial={shouldReduceMotion ? false : { scale: 1.07 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.8, ease: EASE_EXECUTIVE }}
            className="w-full h-full"
          >
            <ResilientImage
              src={ASSETS.heroBoardroom}
              alt="Executive boardroom overlooking city skyline at dusk"
              className="w-full h-full object-cover object-center opacity-40"
              fallbackTitle="ERozet Executive Search"
            />
          </motion.div>
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.1, ease: EASE_EXECUTIVE }}
            className="absolute inset-0 bg-gradient-to-r from-[#14243A]/95 via-[#14243A]/85 to-[#14243A]/65"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-6 py-24 md:py-32 lg:py-36">
          <div className="max-w-3xl">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_EXECUTIVE }}
              className="mb-8"
            >
              <ERozetLogo variant="hero" tone="light" />
              <div className="mt-4 flex items-center gap-3">
                <EditorialRule className="w-10 h-[1px] bg-[#C3A477]" delay={0.2} />
                <p className="text-xs tracking-[0.2em] uppercase text-[#C3A477]">
                  {siteSettings.positioning}
                </p>
              </div>
            </motion.div>

            <StaggeredHeadline
              text={homeContent.heroHeadline}
              delay={0.18}
              className="font-serif text-[clamp(2.25rem,4.2vw,3.75rem)] font-medium leading-[1.12] tracking-tight text-white text-balance"
            />

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.38, ease: EASE_EXECUTIVE }}
              className="mt-6 text-base md:text-lg text-[#F7F5F0]/88 leading-relaxed max-w-2xl"
            >
              {homeContent.heroSubtext}
            </motion.p>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.48, ease: EASE_EXECUTIVE }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <a
                href="/expertise"
                onClick={(e) => handleLink(e, '/expertise')}
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C3A477] text-[#14243A] text-sm font-semibold tracking-wide hover:bg-[#d1b489] hover:-translate-y-[1px] transition-all duration-200 whitespace-nowrap shrink-0"
              >
                <span>Explore Our Expertise</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#F7F5F0]/40 text-white text-sm font-medium tracking-wide hover:bg-white/10 hover:border-[#C3A477] hover:-translate-y-[1px] transition-all duration-200 whitespace-nowrap shrink-0"
              >
                <span>Contact Elizabeth</span>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Practice Introduction */}
      <section className="bg-[#F7F5F0] border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <SectionReveal className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
                The Practice
              </p>
              <h2 className="font-serif text-3xl md:text-[2.25rem] font-medium text-[#14243A] leading-tight text-balance">
                Independent advisory built on research and discretion.
              </h2>
              <EditorialRule className="w-14 h-[1px] bg-[#C3A477] mt-6" delay={0.18} />
            </SectionReveal>
            <div className="lg:col-span-8 space-y-5 text-[15px] md:text-base text-[#20242B] leading-[1.75]">
              <SectionReveal delay={0.08}>
                <p className="font-medium text-[#14243A] text-lg leading-relaxed">
                  {homeContent.introParagraph1}
                </p>
              </SectionReveal>
              <SectionReveal delay={0.16}>
                <p className="text-[#20242B]/90">{homeContent.introParagraph2}</p>
              </SectionReveal>
              <SectionReveal delay={0.24}>
                <p className="text-[#20242B]/90">{homeContent.introParagraph3}</p>
              </SectionReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Page Navigation Gateway */}
      <section className="bg-white border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <SectionReveal className="max-w-2xl mb-14">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
              Explore ERozet Executive Search
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#14243A] leading-tight text-balance">
              Dedicated guidance across every dimension of leadership search.
            </h2>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRACTICE_DIRECTORY.map((item, idx) => (
              <motion.a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_EXECUTIVE }}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                className="group bg-white border border-[#E7E4DE] p-8 hover:border-[#C3A477] hover:shadow-[0_14px_30px_-18px_rgba(20,36,58,0.18)] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-semibold tracking-[0.16em] text-[#C3A477] tabular-nums">
                    {item.number}
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-medium text-[#14243A] group-hover:text-[#14243A]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#737B86] leading-relaxed">{item.summary}</p>
                </div>
                <div className="mt-7 pt-4 border-t border-[#E7E4DE] group-hover:border-[#C3A477]/50 flex items-center justify-between text-xs font-semibold tracking-wide text-[#14243A] group-hover:text-[#C3A477] transition-colors">
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1.5" />
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#14243A] text-white border-t border-[#C3A477]/20">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24 text-center">
          <SectionReveal>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#C3A477] mb-4">
              ERozet Executive Search
            </p>
            <EditorialRule className="w-12 h-[1px] bg-[#C3A477] mx-auto mb-6" origin="center" />
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-medium text-white max-w-2xl mx-auto leading-tight text-balance">
              {homeContent.closingHeadline}
            </h2>
            <p className="mt-5 text-base text-[#F7F5F0]/80 max-w-xl mx-auto leading-relaxed">
              Connect directly with Elizabeth Rozet to discuss leadership mandates, advisory
              support, or senior career opportunities.
            </p>
            <div className="mt-9">
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                className="group inline-flex items-center gap-2.5 px-8 py-4 bg-[#C3A477] text-[#14243A] text-sm font-semibold tracking-wide hover:bg-[#d1b489] hover:-translate-y-[1px] transition-all duration-200"
              >
                <span>{homeContent.closingCtaLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </a>
            </div>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
};
