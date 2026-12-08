import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ERozetLogo } from './ERozetLogo';
import { EXPERTISE_AREAS } from '../data/siteContent';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expertiseDropdownOpen, setExpertiseDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setExpertiseDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setMobileOpen(false);
    setExpertiseDropdownOpen(false);
    onNavigate(path);
  };

  const navLinkClass = (path: string) => {
    const active = currentPath === path;
    return `relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
      active
        ? 'text-[#14243A] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#C3A477]'
        : 'text-[#737B86] hover:text-[#14243A]'
    }`;
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-[#E7E4DE]'
          : 'bg-white border-[#E7E4DE]'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-6 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          aria-label="ERozet Executive Search Home"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C3A477] whitespace-nowrap shrink-0"
        >
          <ERozetLogo variant="nav" tone="dark" />
        </a>

        {/* Zone 2: Multi-page navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
          <a
            href="/about"
            onClick={(e) => handleLinkClick(e, '/about')}
            aria-current={currentPath === '/about' ? 'page' : undefined}
            className={navLinkClass('/about')}
          >
            About
          </a>

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setExpertiseDropdownOpen(true)}
            onMouseLeave={() => setExpertiseDropdownOpen(false)}
          >
            <div className="flex items-center gap-1">
              <a
                href="/expertise"
                onClick={(e) => handleLinkClick(e, '/expertise')}
                aria-current={currentPath === '/expertise' ? 'page' : undefined}
                className={navLinkClass('/expertise')}
              >
                Expertise
              </a>
              <button
                type="button"
                aria-expanded={expertiseDropdownOpen}
                aria-label="Toggle Expertise areas menu"
                onClick={() => setExpertiseDropdownOpen((prev) => !prev)}
                className="p-1 text-[#737B86] hover:text-[#14243A] cursor-pointer"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    expertiseDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {expertiseDropdownOpen && (
              <div className="absolute left-0 top-full pt-2 w-72 z-50">
                <div className="bg-white border border-[#E7E4DE] shadow-lg py-2">
                  <a
                    href="/expertise"
                    onClick={(e) => handleLinkClick(e, '/expertise')}
                    className="block w-full text-left px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#C3A477] hover:bg-[#F7F5F0]"
                  >
                    All Practice Areas
                  </a>
                  <div className="my-1 border-t border-[#E7E4DE]" />
                  {EXPERTISE_AREAS.map((area) => (
                    <a
                      key={area.id}
                      href={`/expertise#${area.id}`}
                      onClick={(e) => handleLinkClick(e, `/expertise#${area.id}`)}
                      className="block w-full text-left px-4 py-2 text-sm text-[#20242B] hover:bg-[#F7F5F0] hover:text-[#14243A] transition-colors"
                    >
                      {area.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <a
            href="/approach"
            onClick={(e) => handleLinkClick(e, '/approach')}
            aria-current={currentPath === '/approach' ? 'page' : undefined}
            className={navLinkClass('/approach')}
          >
            Our Approach
          </a>

          <a
            href="/organizations"
            onClick={(e) => handleLinkClick(e, '/organizations')}
            aria-current={currentPath === '/organizations' ? 'page' : undefined}
            className={navLinkClass('/organizations')}
          >
            Organizations
          </a>

          <a
            href="/candidates"
            onClick={(e) => handleLinkClick(e, '/candidates')}
            aria-current={currentPath === '/candidates' ? 'page' : undefined}
            className={navLinkClass('/candidates')}
          >
            Candidates
          </a>
        </nav>

        {/* Zone 3: Primary CTA & Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
              currentPath === '/contact'
                ? 'bg-[#C3A477] text-[#14243A]'
                : 'bg-[#14243A] text-white hover:bg-[#1E3350]'
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#14243A] hover:bg-[#F7F5F0] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E7E4DE] bg-white">
          <nav aria-label="Mobile navigation" className="px-6 py-5 flex flex-col gap-1">
            {[
              { label: 'Home', path: '/' },
              { label: 'About Elizabeth', path: '/about' },
              { label: 'Expertise', path: '/expertise' },
              { label: 'Our Approach', path: '/approach' },
              { label: 'For Organizations', path: '/organizations' },
              { label: 'For Candidates', path: '/candidates' },
            ].map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`w-full text-left py-3 px-2 text-base font-medium border-b border-[#E7E4DE]/60 transition-colors ${
                    active ? 'text-[#14243A] font-semibold' : 'text-[#20242B]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-4">
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, '/contact')}
                className="block w-full py-3 px-5 bg-[#14243A] text-white text-sm font-medium text-center hover:bg-[#1E3350] transition-colors"
              >
                Contact Elizabeth
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
