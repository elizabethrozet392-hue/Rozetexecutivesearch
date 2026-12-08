import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ERozetLogo } from './ERozetLogo';
import { EXPERTISE_AREAS } from '../data/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { SectionReveal } from './SectionReveal';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { siteSettings, founderContent } = useSiteContent();
  const currentYear = new Date().getFullYear();

  const handleLink = (e: React.MouseEvent, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#14243A] text-[#F7F5F0] border-t border-[#C3A477]/25">
      <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20">
        <SectionReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Column 1: Official Brand Identity */}
            <div className="lg:col-span-1">
              <a
                href="/"
                onClick={(e) => handleLink(e, '/')}
                className="inline-block transition-opacity duration-150 hover:opacity-90"
              >
                <ERozetLogo variant="footer" tone="light" />
              </a>
              <p className="mt-5 text-sm text-[#F7F5F0]/80 leading-relaxed">
                {siteSettings.positioning}
              </p>
              <p className="mt-3 text-xs text-[#C3A477] leading-relaxed">
                Leadership begins with the right people.
              </p>
            </div>

            {/* Column 2: Navigation */}
            <div>
              <h2 className="font-sans text-xs font-semibold tracking-[0.18em] uppercase text-[#C3A477] mb-5">
                Practice
              </h2>
              <ul className="space-y-3 text-sm text-[#F7F5F0]/80">
                {[
                  { label: 'Home', path: '/' },
                  { label: 'About Elizabeth', path: '/about' },
                  { label: 'Our Approach', path: '/approach' },
                  { label: 'For Organizations', path: '/organizations' },
                  { label: 'For Candidates', path: '/candidates' },
                  { label: 'Contact', path: '/contact' },
                ].map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLink(e, link.path)}
                      className="inline-block relative py-0.5 hover:text-white transition-all duration-150 hover:translate-x-1"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Expertise */}
            <div>
              <h2 className="font-sans text-xs font-semibold tracking-[0.18em] uppercase text-[#C3A477] mb-5">
                Expertise
              </h2>
              <ul className="space-y-3 text-sm text-[#F7F5F0]/80">
                {EXPERTISE_AREAS.map((area) => (
                  <li key={area.id}>
                    <a
                      href={`/expertise#${area.id}`}
                      onClick={(e) => handleLink(e, `/expertise#${area.id}`)}
                      className="inline-block py-0.5 hover:text-white transition-all duration-150 hover:translate-x-1"
                    >
                      {area.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Connect */}
            <div>
              <h2 className="font-sans text-xs font-semibold tracking-[0.18em] uppercase text-[#C3A477] mb-5">
                Connect
              </h2>
              <div className="space-y-5 text-sm text-[#F7F5F0]/85">
                <div>
                  <p className="text-xs text-[#F7F5F0]/55 mb-1">Principal Consultant</p>
                  <p className="font-medium text-white">{founderContent.founderName}</p>
                  <p className="text-xs text-[#F7F5F0]/70 mt-0.5">{founderContent.designation}</p>
                </div>

                <div>
                  <p className="text-xs text-[#F7F5F0]/55 mb-1">LinkedIn</p>
                  <a
                    href={siteSettings.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-white hover:text-[#C3A477] transition-colors"
                  >
                    <span>Connect on LinkedIn</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#C3A477] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>

                <div className="pt-1">
                  <a
                    href="/contact"
                    onClick={(e) => handleLink(e, '/contact')}
                    className="group inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#C3A477] hover:text-white transition-colors"
                  >
                    <span>Submit an Enquiry</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F7F5F0]/65">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© {currentYear} ERozet Executive Search</span>
              <span aria-hidden="true">·</span>
              <span>Founded by {founderContent.founderName}</span>
            </div>
            <div className="flex items-center gap-6">
              <a
                href="/privacy"
                onClick={(e) => handleLink(e, '/privacy')}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="/admin"
                onClick={(e) => handleLink(e, '/admin')}
                className="text-[#F7F5F0]/45 hover:text-[#C3A477] transition-colors"
              >
                Consultant Sign-In
              </a>
            </div>
          </div>
        </SectionReveal>
      </div>
    </footer>
  );
};
