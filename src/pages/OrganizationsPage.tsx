import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { ASSETS } from '../data/siteContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SectionReveal } from '../components/SectionReveal';
import {
  EASE_EXECUTIVE,
  EditorialRule,
  ImageReveal,
} from '../components/MotionPrimitives';

interface OrganizationsPageProps {
  onNavigate: (path: string) => void;
}

const CAPABILITIES = [
  {
    number: '01',
    title: 'Executive talent identification',
    description:
      'Methodical identification of proven leaders aligned with your strategic direction, governance model, and operational realities.',
  },
  {
    number: '02',
    title: 'Leadership sourcing',
    description:
      'Original market sourcing beyond active applicant pools to reach accomplished professionals currently leading high-performing teams.',
  },
  {
    number: '03',
    title: 'C-suite recruitment support',
    description:
      'Dedicated search and evaluation support for CEO, CFO, CTO, CRO, COO, CHRO, and critical executive leadership appointments.',
  },
  {
    number: '04',
    title: 'Board-level talent research',
    description:
      'Independent research and discreet identification of non-executive directors, committee members, and strategic advisors.',
  },
  {
    number: '05',
    title: 'Specialist talent mapping',
    description:
      'Comprehensive market mapping for niche technical, risk, governance, and specialist functional requirements.',
  },
  {
    number: '06',
    title: 'Direct professional engagement',
    description:
      'Thoughtful, confidential outreach that represents your organization with credibility, clarity, and executive polish.',
  },
  {
    number: '07',
    title: 'Recruitment and talent advisory support',
    description:
      'Balanced advisory counsel on role definition, market landscape, profile calibration, and candidate engagement strategy.',
  },
];

export const OrganizationsPage: React.FC<OrganizationsPageProps> = ({ onNavigate }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#14243A] text-white border-b border-[#C3A477]/25">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'For Organizations' }]}
            onNavigate={onNavigate}
            tone="dark"
          />
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_EXECUTIVE }}
          >
            <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
              For Organizations
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
              Identifying the leadership talent your organization needs.
            </h1>
            <EditorialRule className="w-14 h-[1px] bg-[#C3A477] mt-6" delay={0.15} />
            <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
              ERozet Executive Search delivers independent, research-led search and talent advisory
              tailored to organizations seeking high-caliber leadership and specialist talent.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Architectural Intro Split */}
      <section className="bg-[#F7F5F0] border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6">
              <ImageReveal className="h-full min-h-[320px] border border-[#E7E4DE] overflow-hidden bg-[#14243A]">
                <ResilientImage
                  src={ASSETS.organizationsAtrium}
                  alt="Modern corporate headquarters atrium"
                  className="w-full h-full object-cover"
                  fallbackTitle="ERozet Advisory"
                />
              </ImageReveal>
            </div>
            <SectionReveal delay={0.1} className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
                Independent Search Partnership
              </p>
              <h2 className="font-serif text-3xl font-medium text-[#14243A] leading-tight">
                Direct consultancy without institutional conflicts.
              </h2>
              <p className="text-sm md:text-base text-[#20242B]/85 leading-relaxed">
                As an independent practice, ERozet Executive Search offers focused principal-level
                attention without the off-limits restrictions or handoffs common to large
                multi-office recruitment agencies.
              </p>
              <ul className="space-y-3 pt-2 text-sm text-[#20242B]">
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                  <span>Principal-led research, outreach, and profile evaluation</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                  <span>Strict confidentiality for sensitive leadership transitions</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                  <span>Assessment standards informed by Google and Amazon talent environments</span>
                </li>
              </ul>
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="bg-white border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <SectionReveal className="max-w-2xl mb-14">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
              Search Capabilities
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#14243A] leading-tight">
              Structured support from market mapping to final consideration.
            </h2>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CAPABILITIES.map((cap, idx) => (
              <motion.div
                key={cap.number}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_EXECUTIVE }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="border border-[#E7E4DE] hover:border-[#C3A477] bg-white p-8 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_12px_28px_-18px_rgba(20,36,58,0.16)]"
              >
                <div>
                  <span className="text-xs font-semibold tracking-[0.16em] text-[#C3A477] tabular-nums">
                    {cap.number}
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-medium text-[#14243A] capitalize">
                    {cap.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#737B86] leading-relaxed">{cap.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#14243A] text-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20">
          <SectionReveal className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl md:text-3xl font-medium text-white">
                Discuss an upcoming executive mandate.
              </h2>
              <p className="mt-2 text-sm text-[#F7F5F0]/75 leading-relaxed">
                Initiate a confidential written enquiry directly with Elizabeth Rozet.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate(`/contact?category=${encodeURIComponent('Executive Search Enquiry')}`)
              }
              className="group inline-flex items-center gap-2 px-7 py-3.5 bg-[#C3A477] text-[#14243A] text-sm font-semibold hover:bg-[#d1b489] hover:-translate-y-[1px] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Submit an Organization Enquiry</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </button>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
};
