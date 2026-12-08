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

interface CandidatesPageProps {
  onNavigate: (path: string) => void;
}

const ENGAGEMENT_PILLARS = [
  {
    number: '01',
    title: 'Discreet professional engagement',
    description:
      'Every conversation and career background is treated with strict executive discretion. Information is never shared externally without your explicit prior discussion.',
  },
  {
    number: '02',
    title: 'Relevant opportunity information',
    description:
      'When reaching out regarding a mandate, Elizabeth provides clear context on the organization, leadership scope, and strategic priorities so you can assess genuine relevance.',
  },
  {
    number: '03',
    title: 'Background and experience review',
    description:
      'Your professional track record is reviewed thoughtfully against substantive role requirements—grounded in years of structured technical and leadership profile assessment.',
  },
  {
    number: '04',
    title: 'Position-profile discussions',
    description:
      'Candid, well-prepared discussions focused on leadership remit, team architecture, governance expectations, and mutual career alignment.',
  },
  {
    number: '05',
    title: 'Written communication',
    description:
      'Clear, responsive written correspondence at every stage, ensuring expectations, timelines, and next steps remain transparent.',
  },
  {
    number: '06',
    title: 'Professional follow-up',
    description:
      'Respectful, timely follow-up regardless of the immediate outcome—building long-term professional relationships across leadership communities.',
  },
];

export const CandidatesPage: React.FC<CandidatesPageProps> = ({ onNavigate }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#14243A] text-white border-b border-[#C3A477]/25">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'For Candidates' }]}
            onNavigate={onNavigate}
            tone="dark"
          />
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_EXECUTIVE }}
          >
            <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
              For Candidates
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
              Your experience deserves the right opportunity.
            </h1>
            <EditorialRule className="w-14 h-[1px] bg-[#C3A477] mt-6" delay={0.15} />
            <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
              ERozet Executive Search engages accomplished executives, board contributors, and
              specialist leaders with candor, discretion, and respect for their career trajectory.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Candidate Engagement Overview */}
      <section className="bg-[#F7F5F0] border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <SectionReveal className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
                Candidate Engagement Process
              </p>
              <h2 className="font-serif text-3xl font-medium text-[#14243A] leading-tight">
                Thoughtful dialogue without transactional volume.
              </h2>
              <p className="text-sm md:text-base text-[#20242B]/85 leading-relaxed">
                Senior transitions require careful judgment. Whether you are actively exploring
                your next leadership chapter or open to selective board and executive mandates,
                ERozet provides direct, principled engagement rather than mass outreach.
              </p>
              <ul className="space-y-3 pt-1 text-sm text-[#20242B]">
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                  <span>Direct written communication with Elizabeth Rozet</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                  <span>Confidential review aligned with specific leadership mandates</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                  <span>Honest perspective on role scope and organizational context</span>
                </li>
              </ul>
            </SectionReveal>

            <div className="lg:col-span-6">
              <ImageReveal delay={0.1} className="h-full min-h-[320px] border border-[#E7E4DE] overflow-hidden bg-[#14243A]">
                <ResilientImage
                  src={ASSETS.advisoryStudy}
                  alt="Executive portfolio and pen on travertine desk"
                  className="w-full h-full object-cover"
                  fallbackTitle="Candidate Engagement"
                />
              </ImageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Six Engagement Pillars */}
      <section className="bg-white border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <SectionReveal className="max-w-2xl mb-14">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
              What Candidates Can Expect
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#14243A] leading-tight">
              A structured, respectful standard from first contact onward.
            </h2>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ENGAGEMENT_PILLARS.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_EXECUTIVE }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="border border-[#E7E4DE] hover:border-[#C3A477] bg-white p-8 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_12px_28px_-18px_rgba(20,36,58,0.16)]"
              >
                <div>
                  <span className="text-xs font-semibold tracking-[0.16em] text-[#C3A477] tabular-nums">
                    {item.number}
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-medium text-[#14243A] capitalize">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#737B86] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#14243A] text-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20">
          <SectionReveal className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl md:text-3xl font-medium text-white">
                Introduce your background in confidence.
              </h2>
              <p className="mt-2 text-sm text-[#F7F5F0]/75 leading-relaxed">
                Submit a candidate enquiry directly to Elizabeth Rozet for consideration against
                relevant executive, board, or specialist mandates.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate(`/contact?category=${encodeURIComponent('Candidate Enquiry')}`)
              }
              className="group inline-flex items-center gap-2 px-7 py-3.5 bg-[#C3A477] text-[#14243A] text-sm font-semibold hover:bg-[#d1b489] hover:-translate-y-[1px] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Submit Candidate Enquiry</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </button>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
};
