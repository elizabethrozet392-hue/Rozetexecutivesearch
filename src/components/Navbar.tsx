import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ERozetLogo } from './ERozetLogo';
import { EXPERTISE_AREAS } from '../data/siteContent';
import { EASE_EXECUTIVE } from './MotionPrimitives';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expertiseDropdownOpen, setExpertiseDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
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

  const renderNavLink = (path: string, label: string) => {
    const active = currentPath === path;
    return (
      <a
        href={path}
        onClick={(e) => handleLinkClick(e, path)}
        aria-current={active ? 'page' : undefined}
        className={`relative py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 group ${
          active ? 'text-[#14243A]' : 'text-[#737B86] hover:text-[#14243A]'
        }`}
      >
        <span>{label}</span>
        {active ? (
          shouldReduceMotion ? (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C3A477]"
            />
          ) : (
            <motion.span
              layoutId="navbar-active-underline"
              aria-hidden="true"
              transition={{ duration: 0.28, ease: EASE_EXECUTIVE }}
              className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C3A477]"
            />
          )
        ) : (
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C3A477]/70 scale-x-0 origin-left transition-transform duration-200 ease-out group-hover:scale-x-100"
          />
        )}
      </a>
    );
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 border-b ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-[#E7E4DE] shadow-[0_4px_24px_-12px_rgba(20,36,58,0.12)]'
          : 'bg-white border-[#E7E4DE]'
      }`}
    >
      <div
        className={`max-w-[1200px] mx-auto px-6 flex items-center justify-between gap-8 transition-all duration-300 ${
          scrolled ? 'h-16 md:h-[68px]' : 'h-16 md:h-[76px]'
        }`}
      >
        {/* Zone 1: Official ERozet Logo */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          aria-label="ERozet Executive Search Home"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C3A477] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90"
        >
          <ERozetLogo variant="nav" tone="dark" />
        </a>

        {/* Zone 2: Multi-page navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
          {renderNavLink('/about', 'About')}

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setExpertiseDropdownOpen(true)}
            onMouseLeave={() => setExpertiseDropdownOpen(false)}
          >
            <div className="flex items-center gap-1">
              {renderNavLink('/expertise', 'Expertise')}
              <button
                type="button"
                aria-expanded={expertiseDropdownOpen}
                aria-label="Toggle Expertise areas menu"
                onClick={() => setExpertiseDropdownOpen((prev) => !prev)}
                className="p-1 text-[#737B86] hover:text-[#14243A] transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    expertiseDropdownOpen ? 'rotate-180 text-[#C3A477]' : ''
                  }`}
                />
              </button>
            </div>

            <AnimatePresence>
              {expertiseDropdownOpen && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: EASE_EXECUTIVE }}
                  className="absolute left-0 top-full pt-2 w-72 z-50"
                >
                  <div className="bg-white border border-[#E7E4DE] shadow-[0_12px_32px_-12px_rgba(20,36,58,0.18)] py-2">
                    <a
                      href="/expertise"
                      onClick={(e) => handleLinkClick(e, '/expertise')}
                      className="block w-full text-left px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#C3A477] hover:bg-[#F7F5F0] transition-colors"
                    >
                      All Practice Areas
                    </a>
                    <div className="my-1 border-t border-[#E7E4DE]" />
                    {EXPERTISE_AREAS.map((area) => (
                      <a
                        key={area.id}
                        href={`/expertise#${area.id}`}
                        onClick={(e) => handleLinkClick(e, `/expertise#${area.id}`)}
                        className="block w-full text-left px-4 py-2 text-sm text-[#20242B] hover:bg-[#F7F5F0] hover:text-[#14243A] hover:pl-5 transition-all duration-150"
                      >
                        {area.title}
                      </a>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {renderNavLink('/approach', 'Our Approach')}
          {renderNavLink('/organizations', 'Organizations')}
          {renderNavLink('/candidates', 'Candidates')}
        </nav>

        {/* Zone 3: Primary CTA & Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
              currentPath === '/contact'
                ? 'bg-[#C3A477] text-[#14243A]'
                : 'bg-[#14243A] text-white hover:bg-[#1E3350] hover:-translate-y-[1px] hover:shadow-sm'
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
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={shouldReduceMotion ? false : { rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  <X className="w-5 h-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={shouldReduceMotion ? false : { rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  <Menu className="w-5 h-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_EXECUTIVE }}
            className="lg:hidden border-t border-[#E7E4DE] bg-white shadow-lg"
          >
            <nav aria-label="Mobile navigation" className="px-6 py-5 flex flex-col gap-1">
              {[
                { label: 'Home', path: '/' },
                { label: 'About Elizabeth', path: '/about' },
                { label: 'Expertise', path: '/expertise' },
                { label: 'Our Approach', path: '/approach' },
                { label: 'For Organizations', path: '/organizations' },
                { label: 'For Candidates', path: '/candidates' },
              ].map((item, idx) => {
                const active = currentPath === item.path;
                return (
                  <motion.a
                    key={item.path}
                    href={item.path}
                    initial={shouldReduceMotion ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.03, ease: EASE_EXECUTIVE }}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`w-full text-left py-3 px-2 text-base font-medium border-b border-[#E7E4DE]/60 transition-colors ${
                      active ? 'text-[#14243A] font-semibold' : 'text-[#20242B]'
                    }`}
                  >
                    {item.label}
                  </motion.a>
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
