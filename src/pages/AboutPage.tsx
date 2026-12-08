import React from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SectionReveal } from '../components/SectionReveal';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { founderContent } = useSiteContent();

  const independentFocusAreas = [
    'Executive identification',
    'Senior and specialist recruitment',
    'Professional visibility',
    'Talent research and sourcing',
    'Leadership opportunity engagement',
    'Candidate profile assessment',
  ];

  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#14243A] text-white border-b border-[#C3A477]/25">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'About Elizabeth' }]}
            onNavigate={onNavigate}
            tone="dark"
          />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
            Founder &amp; Principal Consultant
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
            {founderContent.headline}
          </h1>
          <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
            {founderContent.founderName} — {founderContent.designation} at ERozet Executive Search.
          </p>
        </div>
      </section>

      {/* Founder Overview & Portrait */}
      <section className="bg-white border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <SectionReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              <div className="lg:col-span-5">
                <div className="border border-[#E7E4DE] bg-[#F7F5F0] overflow-hidden">
                  <div className="aspect-[3/4]">
                    <ResilientImage
                      src={founderContent.portraitUrl}
                      alt={`${founderContent.founderName}, Founder & Independent Executive Search Consultant`}
                      className="w-full h-full object-cover object-top"
                      fallbackTitle={founderContent.founderName}
                    />
                  </div>
                  <div className="px-6 py-4 bg-[#F7F5F0] border-t border-[#E7E4DE] flex items-center justify-between gap-4">
                    <div>
                      <p className="font-serif text-base font-medium text-[#14243A]">
                        {founderContent.founderName}
                      </p>
                      <p className="text-xs text-[#737B86]">{founderContent.designation}</p>
                    </div>
                    <a
                      href={founderContent.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14243A] hover:text-[#C3A477] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6 text-[#20242B] leading-[1.75]">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
                  ERozet Executive Search
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#14243A] leading-tight">
                  An independent practice anchored by global talent standards.
                </h2>
                <p className="text-base text-[#20242B]/90">
                  ERozet Executive Search was established by {founderContent.founderName} to provide
                  organizations and senior professionals with thoughtful, discreet, and research-led
                  executive search and talent advisory support.
                </p>
                <p className="text-base text-[#20242B]/90">
                  Prior to founding ERozet Executive Search, Elizabeth gained formative experience
                  within large-scale, international talent acquisition environments at Google and
                  Amazon. Operating inside high-bar technical and corporate hiring functions shaped
                  her discipline around structured profile evaluation, research rigor, and candid
                  stakeholder communication.
                </p>
                <p className="text-base text-[#20242B]/90">
                  Today, she brings that same analytical standard to an independent advisory model—one
                  centered on direct accountability, careful alignment, and lasting professional
                  relationships.
                </p>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Google Experience & Prominent Achievement Metrics */}
      <section className="bg-[#F7F5F0] border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <SectionReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
                  Google — Former Technical Talent Acquisition
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#14243A] leading-tight mb-6">
                  Technical talent identification across complex engineering environments.
                </h2>
                <ul className="space-y-4 text-[15px] text-[#20242B]/90 leading-relaxed">
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>Former technical talent acquisition experience at Google.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>Supported recruiting across more than 15 teams.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>Reviewed more than 22,000 resumes.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>
                      Experience identifying technical talent and assessing professional backgrounds
                      across multiple teams.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-[#14243A] text-white p-9 border border-[#14243A]">
                  <p className="font-serif text-5xl md:text-6xl font-medium text-[#C3A477] tracking-tight tabular-nums">
                    15+
                  </p>
                  <p className="mt-3 text-xs font-semibold tracking-[0.2em] uppercase text-white">
                    TEAMS
                  </p>
                  <p className="mt-2 text-sm text-[#F7F5F0]/75 leading-relaxed">
                    Recruiting support experience.
                  </p>
                </div>

                <div className="bg-white text-[#14243A] p-9 border border-[#E7E4DE]">
                  <p className="font-serif text-5xl md:text-6xl font-medium text-[#14243A] tracking-tight tabular-nums">
                    22,000+
                  </p>
                  <p className="mt-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
                    RESUMES REVIEWED
                  </p>
                  <p className="mt-2 text-sm text-[#737B86] leading-relaxed">
                    Structured evaluation of technical and professional backgrounds.
                  </p>
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Amazon Experience & Independent Practice */}
      <section className="bg-white border-b border-[#E7E4DE]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 md:py-24">
          <SectionReveal>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
              {/* Amazon */}
              <div className="border border-[#E7E4DE] p-8 md:p-10 bg-white">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
                  Amazon — Former Talent Acquisition
                </p>
                <h3 className="font-serif text-2xl md:text-3xl font-medium text-[#14243A] mb-6">
                  International talent acquisition &amp; employer-brand initiatives.
                </h3>
                <ul className="space-y-4 text-sm md:text-[15px] text-[#20242B]/90 leading-relaxed">
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>Former talent acquisition experience at Amazon.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>Exposure to employer-brand initiatives.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>
                      Worked alongside recruiting and leadership teams on talent-related initiatives.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#C3A477] mt-1 shrink-0" />
                    <span>
                      Experience within a large-scale international talent acquisition environment.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Independent Practice */}
              <div className="border border-[#E7E4DE] p-8 md:p-10 bg-[#F7F5F0]">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-3">
                  Independent Practice
                </p>
                <h3 className="font-serif text-2xl md:text-3xl font-medium text-[#14243A] mb-4">
                  Research-led search &amp; direct engagement.
                </h3>
                <p className="text-sm text-[#737B86] leading-relaxed mb-6">
                  Operating independently, Elizabeth draws on established professional networks,
                  talent communities, structured LinkedIn research, and direct outreach to focus on:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {independentFocusAreas.map((item) => (
                    <div
                      key={item}
                      className="bg-white border border-[#E7E4DE] px-4 py-3 text-sm font-medium text-[#14243A]"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Founder's Philosophy */}
      <section className="bg-[#F7F5F0]">
        <div className="max-w-[900px] mx-auto px-6 py-20 md:py-24 text-center">
          <SectionReveal>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#C3A477] mb-6">
              Founder’s Philosophy
            </p>
            <div className="w-16 h-[1px] bg-[#C3A477] mx-auto mb-8" aria-hidden="true" />
            <blockquote className="font-serif text-2xl md:text-3xl lg:text-[2.15rem] font-normal text-[#14243A] leading-[1.4] italic">
              “{founderContent.philosophyQuote}”
            </blockquote>
            <div className="w-16 h-[1px] bg-[#C3A477] mx-auto mt-8 mb-6" aria-hidden="true" />
            <p className="text-sm font-medium text-[#20242B]">
              {founderContent.founderName} · {founderContent.designation}
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] transition-colors cursor-pointer"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={founderContent.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#14243A]/25 text-[#14243A] text-sm font-medium hover:border-[#C3A477] transition-colors"
              >
                <span>Connect on LinkedIn</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
};
