import React, { useEffect, useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowUpRight, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import {
  ENQUIRY_CATEGORIES,
  VALIDATION_LIMITS,
  type EnquiryCategory,
} from '../data/siteContent';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useSiteContent } from '../context/SiteContentContext';
import { Breadcrumbs } from '../components/Breadcrumbs';

interface ContactPageProps {
  onNavigate: (path: string) => void;
  initialCategory?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  onNavigate,
  initialCategory,
}) => {
  const { siteSettings, founderContent } = useSiteContent();

  const resolvedInitialCategory: EnquiryCategory = ENQUIRY_CATEGORIES.includes(
    initialCategory as EnquiryCategory
  )
    ? (initialCategory as EnquiryCategory)
    : 'Executive Search Enquiry';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<EnquiryCategory>(resolvedInitialCategory);
  const [message, setMessage] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const mountedAtRef = useRef<number>(Date.now());

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    id: string;
    category: string;
  } | null>(null);

  useEffect(() => {
    if (
      initialCategory &&
      ENQUIRY_CATEGORIES.includes(initialCategory as EnquiryCategory)
    ) {
      setCategory(initialCategory as EnquiryCategory);
    }
  }, [initialCategory]);

  const validateForm = (): string | null => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedOrg = organization.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (
      trimmedName.length < VALIDATION_LIMITS.fullName.min ||
      trimmedName.length > VALIDATION_LIMITS.fullName.max
    ) {
      return `Full Name must be between ${VALIDATION_LIMITS.fullName.min} and ${VALIDATION_LIMITS.fullName.max} characters.`;
    }
    if (
      !VALIDATION_LIMITS.email.pattern.test(trimmedEmail) ||
      trimmedEmail.length > VALIDATION_LIMITS.email.max
    ) {
      return 'Please enter a valid email address.';
    }
    if (trimmedOrg.length > VALIDATION_LIMITS.organization.max) {
      return `Organization must be ${VALIDATION_LIMITS.organization.max} characters or fewer.`;
    }
    if (
      trimmedSubject.length < VALIDATION_LIMITS.subject.min ||
      trimmedSubject.length > VALIDATION_LIMITS.subject.max
    ) {
      return `Subject must be between ${VALIDATION_LIMITS.subject.min} and ${VALIDATION_LIMITS.subject.max} characters.`;
    }
    if (!ENQUIRY_CATEGORIES.includes(category)) {
      return 'Please select a valid nature of enquiry.';
    }
    if (
      trimmedMessage.length < VALIDATION_LIMITS.message.min ||
      trimmedMessage.length > VALIDATION_LIMITS.message.max
    ) {
      return `Message must be between ${VALIDATION_LIMITS.message.min} and ${VALIDATION_LIMITS.message.max} characters.`;
    }
    if (!privacyConsent) {
      return 'Please confirm your consent to the Privacy Policy before sending your enquiry.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const elapsedMs = Date.now() - mountedAtRef.current;

      const notifyResponse = await fetch('/api/enquiries/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          organization: organization.trim(),
          subject: subject.trim(),
          category,
          message: message.trim(),
          privacyConsent: true,
          website: honeypot,
          elapsedMs,
        }),
      });

      const notifyData = (await notifyResponse.json()) as {
        ok?: boolean;
        error?: string;
        emailNotificationStatus?: 'sent' | 'queued' | 'not_configured';
      };

      if (!notifyResponse.ok || !notifyData.ok) {
        setErrorMessage(
          notifyData.error || 'Unable to verify your submission. Please check your entries.'
        );
        return;
      }

      const emailStatus = notifyData.emailNotificationStatus || 'not_configured';

      const payload: Record<string, unknown> = {
        fullName: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        category,
        message: message.trim(),
        privacyConsent: true,
        status: 'unread',
        emailNotificationStatus: emailStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (organization.trim().length > 0) {
        payload.organization = organization.trim();
      }

      let docId = '';
      try {
        const docRef = await addDoc(collection(db, 'enquiries'), payload);
        docId = docRef.id;
      } catch (firestoreErr) {
        handleFirestoreError(firestoreErr, OperationType.CREATE, 'enquiries');
      }

      setSubmittedRef({
        id: docId,
        category,
      });

      setFullName('');
      setEmail('');
      setOrganization('');
      setSubject('');
      setMessage('');
      setPrivacyConsent(false);
    } catch (err) {
      console.error('Enquiry submission error:', err);
      setErrorMessage(
        'We encountered an issue recording your enquiry. Please try again in a moment or connect via LinkedIn.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#14243A] text-white border-b border-[#C3A477]/25">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'Contact' }]}
            onNavigate={onNavigate}
            tone="dark"
          />
          <p className="mt-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477]">
            Direct Enquiries
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-medium text-white leading-[1.14] max-w-3xl text-balance">
            {siteSettings.contactHeading}
          </h1>
          <p className="mt-5 text-base md:text-lg text-[#F7F5F0]/80 max-w-2xl leading-relaxed">
            {siteSettings.contactSubtext}
          </p>
        </div>
      </section>

      {/* Contact Body */}
      <section className="bg-[#F7F5F0]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Practice Contact Details (Email section removed) */}
            <div className="lg:col-span-4 space-y-8">
              <div className="bg-white border border-[#E7E4DE] p-8">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C3A477] mb-4">
                  Practice Contact
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#14243A] mb-2">
                  {siteSettings.businessName}
                </h2>
                <p className="text-sm text-[#737B86] mb-6">
                  {founderContent.founderName} · {founderContent.designation}
                </p>

                <div className="space-y-5 pt-5 border-t border-[#E7E4DE]">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#737B86] mb-1.5">
                      LinkedIn
                    </p>
                    <a
                      href={siteSettings.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14243A] hover:text-[#C3A477] transition-colors"
                    >
                      <span>Connect on LinkedIn</span>
                      <ArrowUpRight className="w-4 h-4 text-[#C3A477]" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="bg-[#14243A] text-white p-8">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C3A477] mb-3">
                  Confidentiality
                </p>
                <p className="text-sm text-[#F7F5F0]/80 leading-relaxed">
                  All organizational mandates and candidate introductions submitted through this
                  form are received directly by Elizabeth Rozet and handled with strict executive
                  discretion.
                </p>
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="lg:col-span-8">
              <div className="bg-white border border-[#E7E4DE] p-8 md:p-12">
                {submittedRef ? (
                  <div className="py-8">
                    <div className="w-12 h-12 bg-[#14243A] text-[#C3A477] flex items-center justify-center mb-6">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C3A477] mb-2">
                      Enquiry Received
                    </p>
                    <h2 className="font-serif text-3xl font-medium text-[#14243A] mb-4">
                      Thank you for reaching out to ERozet Executive Search.
                    </h2>
                    <p className="text-sm md:text-base text-[#20242B]/85 leading-relaxed mb-6">
                      Your <span className="font-medium text-[#14243A]">{submittedRef.category}</span>{' '}
                      has been securely recorded for Elizabeth Rozet’s review.
                    </p>
                    <p className="text-xs text-[#737B86] mb-8 tabular-nums">
                      Reference ID: {submittedRef.id}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="px-6 py-3 bg-[#14243A] text-white text-sm font-medium hover:bg-[#1E3350] transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div>
                      <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#14243A]">
                        Written Enquiry Form
                      </h2>
                      <p className="mt-1.5 text-sm text-[#737B86]">
                        Fields marked with an asterisk (*) are required.
                      </p>
                    </div>

                    {errorMessage && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 p-4 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm"
                      >
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {/* Anti-spam honeypot field */}
                    <div
                      aria-hidden="true"
                      className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden"
                    >
                      <label htmlFor="website-field">Website</label>
                      <input
                        id="website-field"
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label
                          htmlFor="fullName"
                          className="block text-xs font-semibold tracking-[0.12em] uppercase text-[#14243A] mb-2"
                        >
                          Full Name *
                        </label>
                        <input
                          id="fullName"
                          name="fullName"
                          type="text"
                          required
                          maxLength={VALIDATION_LIMITS.fullName.max}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full px-4 py-3 bg-white border border-[#E7E4DE] text-sm text-[#20242B] placeholder:text-[#737B86]/60 focus:outline-none focus:border-[#14243A] transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-semibold tracking-[0.12em] uppercase text-[#14243A] mb-2"
                        >
                          Email Address *
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          maxLength={VALIDATION_LIMITS.email.max}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@organization.com"
                          className="w-full px-4 py-3 bg-white border border-[#E7E4DE] text-sm text-[#20242B] placeholder:text-[#737B86]/60 focus:outline-none focus:border-[#14243A] transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label
                          htmlFor="organization"
                          className="block text-xs font-semibold tracking-[0.12em] uppercase text-[#14243A] mb-2"
                        >
                          Organization (Optional)
                        </label>
                        <input
                          id="organization"
                          name="organization"
                          type="text"
                          maxLength={VALIDATION_LIMITS.organization.max}
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          placeholder="Company or institution"
                          className="w-full px-4 py-3 bg-white border border-[#E7E4DE] text-sm text-[#20242B] placeholder:text-[#737B86]/60 focus:outline-none focus:border-[#14243A] transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="category"
                          className="block text-xs font-semibold tracking-[0.12em] uppercase text-[#14243A] mb-2"
                        >
                          Nature of Enquiry *
                        </label>
                        <select
                          id="category"
                          name="category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value as EnquiryCategory)}
                          className="w-full px-4 py-3 bg-white border border-[#E7E4DE] text-sm text-[#20242B] focus:outline-none focus:border-[#14243A] transition-colors"
                        >
                          {ENQUIRY_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className="block text-xs font-semibold tracking-[0.12em] uppercase text-[#14243A] mb-2"
                      >
                        Subject *
                      </label>
                      <input
                        id="subject"
                        name="subject"
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.subject.max}
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Brief summary of your enquiry"
                        className="w-full px-4 py-3 bg-white border border-[#E7E4DE] text-sm text-[#20242B] placeholder:text-[#737B86]/60 focus:outline-none focus:border-[#14243A] transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-xs font-semibold tracking-[0.12em] uppercase text-[#14243A] mb-2"
                      >
                        Message *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={6}
                        required
                        maxLength={VALIDATION_LIMITS.message.max}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Please outline your leadership requirement, background, or enquiry..."
                        className="w-full px-4 py-3 bg-white border border-[#E7E4DE] text-sm text-[#20242B] placeholder:text-[#737B86]/60 focus:outline-none focus:border-[#14243A] transition-colors resize-y"
                      />
                      <p className="mt-1.5 text-xs text-[#737B86] text-right tabular-nums">
                        {message.length} / {VALIDATION_LIMITS.message.max}
                      </p>
                    </div>

                    <div className="pt-1">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={privacyConsent}
                          onChange={(e) => setPrivacyConsent(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-[#14243A] shrink-0"
                        />
                        <span className="text-xs text-[#737B86] leading-relaxed">
                          I consent to ERozet Executive Search storing and reviewing the
                          information provided above solely for the purpose of responding to my
                          enquiry, in accordance with the{' '}
                          <button
                            type="button"
                            onClick={() => onNavigate('/privacy')}
                            className="text-[#14243A] underline underline-offset-2 hover:text-[#C3A477] cursor-pointer"
                          >
                            Privacy Policy
                          </button>
                          . *
                        </span>
                      </label>
                    </div>

                    <div className="pt-3">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[#14243A] text-white text-sm font-semibold tracking-wide hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>{isSubmitting ? 'Sending Enquiry...' : 'Send Enquiry'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
