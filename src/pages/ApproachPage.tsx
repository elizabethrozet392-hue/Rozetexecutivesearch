import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { APPROACH_STAGES, ASSETS } from '../data/siteContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SectionReveal } from '../components/SectionReveal';
import { ResilientImage } from '../components/ResilientImage';

interface ApproachPageProps {
  onNavigate: (path: string) => void;
}

export const ApproachPage: React.FC<ApproachPageProps> = ({ onNavigate }) => {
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
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
            Search Methodology
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
            A disciplined five-stage approach to executive search.
          </h1>
          <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
            Every assignment is led personally by Elizabeth Rozet, combining original market
            research, discreet engagement, and structured assessment.
          </p>
        </div>
      </section>

      {/* Visual Five-Stage Timeline */}
      <section className="bg-white border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <div className="relative">
            {/* Vertical Connecting Line on Desktop */}
            <div
              className="hidden md:block absolute left-[27px] top-8 bottom-8 w-[1px] bg-[#E7E4DE]"
              aria-hidden="true"
            />

            <div className="space-y-12">
              {APPROACH_STAGES.map((stage) => (
                <SectionReveal key={stage.stage}>
                  <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
                    {/* Stage Node */}
                    <div className="md:col-span-1 flex items-center gap-4">
                      <div className="relative z-10 w-14 h-14 bg-[#14243A] border border-[#C3A477]/60 text-[#C3A477] font-serif text-xl font-medium flex items-center justify-center shrink-0 tabular-nums">
                        {stage.stage}
                      </div>
                    </div>

                    {/* Stage Card */}
                    <div className="md:col-span-11 border border-[#E7E4DE] bg-[#F7F5F0]/55 p-8 md:p-10">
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
                  </div>
                </SectionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Principle Split */}
      <section className="bg-[#F7F5F0]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <SectionReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              <div className="lg:col-span-6">
                <div className="h-full min-h-[320px] border border-[#E7E4DE] overflow-hidden bg-[#14243A]">
                  <ResilientImage
                    src={ASSETS.advisoryStudy}
                    alt="Executive advisory workspace"
                    className="w-full h-full object-cover"
                    fallbackTitle="ERozet Methodology"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 flex flex-col justify-center">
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
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] transition-colors cursor-pointer"
                  >
                    <span>Discuss Your Requirements</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
};
