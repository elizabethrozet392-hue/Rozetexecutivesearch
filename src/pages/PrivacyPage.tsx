import React from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useSiteContent } from '../context/SiteContentContext';

interface PrivacyPageProps {
  onNavigate: (path: string) => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onNavigate }) => {
  const { siteSettings, founderContent } = useSiteContent();

  return (
    <div>
      <section className="bg-[#14243A] text-white border-b border-[#C3A477]/25">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-20">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'Privacy Policy' }]}
            onNavigate={onNavigate}
            tone="dark"
          />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
            Confidentiality &amp; Data Protection
          </p>
          <h1 className="mt-3 font-serif text-3xl md:text-5xl font-medium text-white">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-[#F7F5F0]/75">
            {siteSettings.businessName} · Founded by {founderContent.founderName}
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="max-w-[820px] mx-auto px-6 py-16 md:py-20 space-y-10 text-sm md:text-[15px] text-[#20242B]/90 leading-[1.8]">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#14243A] mb-3">
              1. Overview &amp; Practice Identity
            </h2>
            <p>
              ERozet Executive Search (“ERozet Executive Search”, “the practice”) is an independent
              executive search and talent advisory practice founded by Elizabeth Rozet. Protecting
              the confidentiality and personal information of organizations, executive candidates,
              and website visitors is fundamental to our work.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-medium text-[#14243A] mb-3">
              2. Information Collected via Enquiries
            </h2>
            <p>
              When you submit an enquiry through our Contact page, we collect only the information
              you voluntarily provide: your full name, email address, optional organization name,
              subject, enquiry category, and message content, together with your explicit privacy
              consent confirmation and submission timestamp.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-medium text-[#14243A] mb-3">
              3. How Your Information Is Used
            </h2>
            <p>
              Submitted information is used exclusively to review and respond to your executive
              search, leadership recruitment, candidate, board, collaboration, or general enquiry.
              ERozet Executive Search does not sell, rent, or distribute personal contact details to
              third-party marketers or unrelated entities.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-medium text-[#14243A] mb-3">
              4. Storage &amp; Access Controls
            </h2>
            <p>
              Enquiries are stored securely with strict access controls so that only the authorized
              principal consultant, Elizabeth Rozet, may review, manage, or archive submitted
              correspondence.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-medium text-[#14243A] mb-3">
              5. Your Rights &amp; Direct Contact
            </h2>
            <p>
              You may request access to, correction of, or deletion of personal information you have
              submitted to ERozet Executive Search at any time through our{' '}
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="text-[#14243A] font-medium underline underline-offset-2 hover:text-[#C3A477] cursor-pointer"
              >
                Contact page
              </button>{' '}
              or by connecting via{' '}
              <a
                href={siteSettings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#14243A] font-medium underline underline-offset-2 hover:text-[#C3A477]"
              >
                LinkedIn
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
