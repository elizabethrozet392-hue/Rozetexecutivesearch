import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { APPROACH_STAGES, ASSETS } from '../data/siteContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SectionReveal } from '../components/SectionReveal';
import { ResilientImage } from '../components/ResilientImage';
import {
  EASE_EXECUTIVE,
  EditorialRule,
  ImageReveal,
} from '../components/MotionPrimitives';

interface ApproachPageProps {
  onNavigate: (path: string) => void;
}

export const ApproachPage: React.FC<ApproachPageProps> = ({ onNavigate }) => {
  const [activeStage, setActiveStage] = useState<string>('01');
  const timelineRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 70%', 'end 60%'],
  });
  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const handleSelectStage = (stageNum: string) => {
    setActiveStage(stageNum);
    const el = document.getElementById(`stage-${stageNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#14243A] text-white border-b border-[#C3A477]/25">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'Our Approach' }]}
            onNavigate={onNavigate}
            tone="dark"
          />
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_EXECUTIVE }}
          >
            <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
              Search Methodology
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
              A disciplined five-stage approach to executive search.
            </h1>
            <EditorialRule className="w-14 h-[1px] bg-[#C3A477] mt-6" delay={0.15} />
            <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
              Every assignment is led personally by Elizabeth Rozet, combining original market
              research, discreet engagement, and structured assessment.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Interactive Stage Selector Bar */}
      <section className="bg-[#F7F5F0] border-b border-[#E7E4DE] sticky top-16 md:top-[68px] z-30">
        <div className="max-w-[1200px] mx-auto px-6 py-3 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {APPROACH_STAGES.map((stage) => {
              const isActive = activeStage === stage.stage;
              return (
                <button
                  key={stage.stage}
                  type="button"
                  onClick={() => handleSelectStage(stage.stage)}
                  className={`px-3.5 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-[#14243A] text-white border-[#14243A]'
                      : 'bg-white text-[#737B86] border-[#E7E4DE] hover:border-[#C3A477] hover:text-[#14243A]'
                  }`}
                >
                  <span className="text-[#C3A477] mr-1.5 tabular-nums font-semibold">
                    {stage.stage}
                  </span>
                  <span>{stage.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Visual Five-Stage Timeline */}
      <section className="bg-white border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <div ref={timelineRef} className="relative">
            {/* Static Background Track */}
            <div
              className="hidden md:block absolute left-[27px] top-8 bottom-8 w-[1.5px] bg-[#E7E4DE]"
              aria-hidden="true"
            />
            {/* Animated Champagne Gold Connecting Line */}
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                className="hidden md:block absolute left-[27px] top-8 bottom-8 w-[1.5px] bg-[#C3A477]"
                style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
              />
            )}

            <div className="space-y-12">
              {APPROACH_STAGES.map((stage, idx) => {
                const isActive = activeStage === stage.stage;
                return (
                  <motion.div
                    key={stage.stage}
                    id={`stage-${stage.stage}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    onViewportEnter={() => setActiveStage(stage.stage)}
                    transition={{ duration: 0.55, delay: idx * 0.04, ease: EASE_EXECUTIVE }}
                    className="relative grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start scroll-mt-36"
                  >
                    {/* Stage Node */}
                    <div className="md:col-span-1 flex items-center gap-4">
                      <motion.button
                        type="button"
                        onClick={() => handleSelectStage(stage.stage)}
                        aria-label={`Select stage ${stage.stage}: ${stage.title}`}
                        initial={shouldReduceMotion ? false : { scale: 0.88, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.45, ease: EASE_EXECUTIVE }}
                        className={`relative z-10 w-14 h-14 font-serif text-xl font-medium flex items-center justify-center shrink-0 tabular-nums transition-all duration-200 cursor-pointer border ${
                          isActive
                            ? 'bg-[#14243A] border-[#C3A477] text-[#C3A477] shadow-[0_8px_20px_-8px_rgba(20,36,58,0.45)]'
                            : 'bg-white border-[#E7E4DE] text-[#14243A] hover:border-[#C3A477]'
                        }`}
                      >
                        {stage.stage}
                      </motion.button>
                    </div>

                    {/* Stage Card */}
                    <div
                      onClick={() => setActiveStage(stage.stage)}
                      className={`md:col-span-11 border p-8 md:p-10 transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'border-[#C3A477] bg-[#F7F5F0]/80 shadow-[0_12px_32px_-18px_rgba(20,36,58,0.14)]'
                          : 'border-[#E7E4DE] bg-[#F7F5F0]/45 hover:border-[#C3A477]/60'
                      }`}
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <div className="lg:col-span-6">
                          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C3A477] mb-2">
                            Stage {stage.stage}
                          </p>
                          <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#14243A] mb-4">
                            {stage.title}
                          </h2>
                          <p className="text-sm md:text-[15px] text-[#20242B]/85 leading-relaxed">
                            {stage.summary}
                          </p>
                        </div>
                        <div className="lg:col-span-6 lg:border-l lg:border-[#E7E4DE] lg:pl-8 flex flex-col justify-center">
                          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#737B86] mb-4">
                            Key Focus
                          </p>
                          <ul className="space-y-3">
                            {stage.details.map((detail) => (
                              <li
                                key={detail}
                                className="flex items-start gap-3 text-sm text-[#20242B]"
                              >
                                <Check className="w-4 h-4 text-[#C3A477] mt-0.5 shrink-0" />
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Principle Split */}
      <section className="bg-[#F7F5F0]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6">
              <ImageReveal className="h-full min-h-[320px] border border-[#E7E4DE] overflow-hidden bg-[#14243A]">
                <ResilientImage
                  src={ASSETS.advisoryStudy}
                  alt="Executive advisory workspace"
                  className="w-full h-full object-cover"
                  fallbackTitle="ERozet Methodology"
                />
              </ImageReveal>
            </div>
            <SectionReveal delay={0.1} className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
                Quality Over Volume
              </p>
              <h2 className="font-serif text-3xl font-medium text-[#14243A] leading-tight mb-5">
                Personal accountability at every step of the search.
              </h2>
              <p className="text-sm md:text-base text-[#20242B]/85 leading-relaxed mb-6">
                As an independent practice, ERozet Executive Search does not delegate core
                research or candidate outreach to junior call centers or automated mass
                campaigns. Every conversation is informed, respectful, and aligned with the
                standards of the organizations we represent.
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="group inline-flex items-center gap-2 px-7 py-3.5 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] hover:-translate-y-[1px] transition-all duration-200 cursor-pointer"
                >
                  <span>Discuss Your Requirements</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                </button>
              </div>
            </SectionReveal>
          </div>
        </div>
      </section>
    </div>
  );
};
