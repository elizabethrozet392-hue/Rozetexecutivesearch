import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  Archive,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldAlert,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  ENQUIRY_CATEGORIES,
  VALIDATION_LIMITS,
  type EnquiryCategory,
  type EnquiryRecord,
  type EnquiryStatus,
  type SiteContentFounder,
  type SiteContentHome,
  type SiteSettings,
} from '../data/siteContent';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useSiteContent } from '../context/SiteContentContext';
import { ERozetLogo } from '../components/ERozetLogo';
import { AnimatedCounter, EASE_EXECUTIVE } from '../components/MotionPrimitives';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

type AdminSection =
  | 'overview'
  | 'all-messages'
  | 'candidate-enquiries'
  | 'organization-enquiries'
  | 'general-enquiries'
  | 'website-content'
  | 'founder-profile'
  | 'website-settings';

const ORGANIZATION_CATEGORIES: EnquiryCategory[] = [
  'Executive Search Enquiry',
  'Leadership Recruitment',
  'Board Opportunity',
];

const GENERAL_CATEGORIES: EnquiryCategory[] = [
  'Professional Collaboration',
  'General Enquiry',
];

function formatDate(date: Date | null): string {
  if (!date) return 'Pending';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const {
    authReady,
    user,
    isAdmin,
    gmailAccessToken,
    signInWithGoogle,
    clearGmailAccessToken,
    signOutAdmin,
    homeContent,
    founderContent,
    siteSettings,
    refreshSiteContent,
  } = useSiteContent();

  const shouldReduceMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');

  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [replyOpen, setReplyOpen] = useState(true);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [confirmReplyOpen, setConfirmReplyOpen] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [connectingGmail, setConnectingGmail] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // CMS Drafts
  const [homeDraft, setHomeDraft] = useState<SiteContentHome>(homeContent);
  const [founderDraft, setFounderDraft] = useState<SiteContentFounder>(founderContent);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  const [cmsSaving, setCmsSaving] = useState(false);
  const [cmsFeedback, setCmsFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authorizedAppUrl, setAuthorizedAppUrl] = useState<string>('');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { appUrl?: string } | null) => {
        if (data?.appUrl && /^https?:\/\//i.test(data.appUrl)) {
          setAuthorizedAppUrl(data.appUrl);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setHomeDraft(homeContent);
  }, [homeContent]);

  useEffect(() => {
    setFounderDraft(founderContent);
  }, [founderContent]);

  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  const loadEnquiries = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingEnquiries(true);
    setEnquiryError(null);
    let timeoutId: number | undefined;
    try {
      const q = query(
        collection(db, 'enquiries'),
        orderBy('createdAt', 'desc'),
        limit(100)
      );
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = window.setTimeout(() => {
          reject(new Error('QUERY_TIMEOUT'));
        }, 10000);
      });
      const snap = await Promise.race([getDocs(q), timeoutPromise]);
      const items: EnquiryRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const createdTs = data.createdAt as Timestamp | undefined;
        const updatedTs = data.updatedAt as Timestamp | undefined;
        return {
          id: d.id,
          fullName: String(data.fullName || ''),
          email: String(data.email || ''),
          organization: data.organization ? String(data.organization) : '',
          subject: String(data.subject || ''),
          category: (data.category as EnquiryCategory) || 'General Enquiry',
          message: String(data.message || ''),
          privacyConsent: Boolean(data.privacyConsent),
          status: (data.status as EnquiryStatus) || 'unread',
          emailNotificationStatus:
            (data.emailNotificationStatus as 'sent' | 'queued' | 'not_configured') ||
            'not_configured',
          adminNotes: data.adminNotes ? String(data.adminNotes) : '',
          createdAt: createdTs && typeof createdTs.toDate === 'function' ? createdTs.toDate() : null,
          updatedAt: updatedTs && typeof updatedTs.toDate === 'function' ? updatedTs.toDate() : null,
        };
      });
      setEnquiries(items);
    } catch (err) {
      if (err instanceof Error && err.message === 'QUERY_TIMEOUT') {
        setEnquiryError('Loading enquiries took longer than expected. Click Refresh to try again.');
      } else {
        if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
          handleFirestoreError(err, OperationType.LIST, 'enquiries');
        }
        setEnquiryError('Unable to load enquiries right now. Click Refresh to try again.');
      }
    } finally {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      setLoadingEnquiries(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadEnquiries();
    }
  }, [authReady, isAdmin, loadEnquiries]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((e) => e.id === selectedEnquiryId) || null,
    [enquiries, selectedEnquiryId]
  );

  useEffect(() => {
    if (selectedEnquiry) {
      setNotesDraft(selectedEnquiry.adminNotes || '');
      setConfirmDeleteId(null);
      setCopiedEmail(false);
      setReplyOpen(true);
      setConfirmReplyOpen(false);
      setReplyFeedback(null);
      setReplySubject(
        selectedEnquiry.subject.startsWith('Re:')
          ? selectedEnquiry.subject
          : `Re: ${selectedEnquiry.subject}`
      );
      setReplyBody(
        `Dear ${selectedEnquiry.fullName},\n\nThank you for reaching out to ERozet Executive Search.\n\n\nBest regards,\nElizabeth Rozet\nERozet Executive Search`
      );
    }
  }, [selectedEnquiry]);

  const metrics = useMemo(() => {
    const total = enquiries.length;
    const unread = enquiries.filter((e) => e.status === 'unread').length;
    const candidates = enquiries.filter((e) => e.category === 'Candidate Enquiry').length;
    const organizations = enquiries.filter((e) =>
      ORGANIZATION_CATEGORIES.includes(e.category)
    ).length;
    return { total, unread, candidates, organizations };
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (activeSection === 'candidate-enquiries' && item.category !== 'Candidate Enquiry') {
        return false;
      }
      if (
        activeSection === 'organization-enquiries' &&
        !ORGANIZATION_CATEGORIES.includes(item.category)
      ) {
        return false;
      }
      if (activeSection === 'general-enquiries' && !GENERAL_CATEGORIES.includes(item.category)) {
        return false;
      }
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.fullName} ${item.email} ${item.organization || ''} ${item.subject} ${item.message}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, activeSection, categoryFilter, statusFilter, searchTerm]);

  const handleOpenEnquiry = async (enquiry: EnquiryRecord) => {
    setSelectedEnquiryId(enquiry.id);
    if (enquiry.status === 'unread') {
      await handleStatusUpdate(enquiry.id, 'read');
    }
  };

  const handleStatusUpdate = async (id: string, nextStatus: EnquiryStatus) => {
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus, updatedAt: new Date() } : item
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${id}`);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    if (notesDraft.length > VALIDATION_LIMITS.adminNotes.max) return;
    setSavingNotes(true);
    try {
      await updateDoc(doc(db, 'enquiries', selectedEnquiry.id), {
        adminNotes: notesDraft.trim(),
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selectedEnquiry.id
            ? { ...item, adminNotes: notesDraft.trim(), updatedAt: new Date() }
            : item
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${selectedEnquiry.id}`);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
      if (selectedEnquiryId === id) setSelectedEnquiryId(null);
      setConfirmDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`);
    }
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const buildGmailComposeUrl = (enquiry: EnquiryRecord) => {
    const subject = enquiry.subject.startsWith('Re:')
      ? enquiry.subject
      : `Re: ${enquiry.subject}`;
    const quoted = `\n\n---\nOriginal ${enquiry.category} from ${enquiry.fullName}:\n${enquiry.message}`;
    const draft = `Dear ${enquiry.fullName},\n\nThank you for contacting ERozet Executive Search.\n\nBest regards,\nElizabeth Rozet\nERozet Executive Search${quoted}`;
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: enquiry.email,
      su: subject,
      body: draft,
    });
    return `https://mail.google.com/mail/?${params.toString()}`;
  };

  const toBase64Url = (input: string): string => {
    const bytes = new TextEncoder().encode(input);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  const handleConnectGmail = async (): Promise<string | null> => {
    setConnectingGmail(true);
    setReplyFeedback(null);
    try {
      const token = await signInWithGoogle();
      if (!token) {
        setReplyFeedback({
          type: 'error',
          text: 'Gmail send permission was not granted. Please try again and allow Gmail access.',
        });
      }
      return token;
    } catch {
      setReplyFeedback({
        type: 'error',
        text: 'Sign-in popup was blocked or closed. Please allow popups for this site and try again.',
      });
      return null;
    } finally {
      setConnectingGmail(false);
    }
  };

  const handleRequestReplyConfirmation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setReplyFeedback(null);

    if (!replySubject.trim() || !replyBody.trim()) {
      setReplyFeedback({
        type: 'error',
        text: 'Please enter both a subject and a reply message.',
      });
      return;
    }

    if (!gmailAccessToken) {
      const token = await handleConnectGmail();
      if (!token) return;
    }

    setConfirmReplyOpen(true);
  };

  const handleConfirmAndSendViaGmail = async () => {
    if (!selectedEnquiry) return;
    const token = gmailAccessToken;
    if (!token) {
      setConfirmReplyOpen(false);
      setReplyFeedback({
        type: 'error',
        text: 'Your Gmail session expired. Click "Connect Gmail & Send" to sign in again.',
      });
      return;
    }

    setSendingReply(true);
    setReplyFeedback(null);

    try {
      const cleanTo = selectedEnquiry.email.replace(/[\r\n]/g, '');
      const cleanSubject = replySubject.trim().replace(/[\r\n]/g, ' ');
      const encodedSubject = `=?UTF-8?B?${btoa(
        Array.from(new TextEncoder().encode(cleanSubject), (b) => String.fromCharCode(b)).join('')
      )}?=`;

      const quotedOriginal = `\n\n--- Original ${selectedEnquiry.category} (${formatDate(
        selectedEnquiry.createdAt
      )}) ---\n${selectedEnquiry.message}`;

      const mimeMessage = [
        `To: ${cleanTo}`,
        `Subject: ${encodedSubject}`,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset="UTF-8"',
        'Content-Transfer-Encoding: 8bit',
        '',
        `${replyBody.trim()}${quotedOriginal}`,
      ].join('\r\n');

      const raw = toBase64Url(mimeMessage);

      const gmailRes = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw }),
        }
      );

      if (gmailRes.status === 401 || gmailRes.status === 403) {
        clearGmailAccessToken();
        setConfirmReplyOpen(false);
        setReplyFeedback({
          type: 'error',
          text: 'Your Gmail authorization needs a refresh. Click "Connect Gmail & Review" to reconnect.',
        });
        return;
      }

      if (!gmailRes.ok) {
        const errData = (await gmailRes.json().catch(() => ({}))) as {
          error?: { message?: string };
        };
        setConfirmReplyOpen(false);
        setReplyFeedback({
          type: 'error',
          text:
            errData.error?.message ||
            'Unable to send via Gmail right now. You can also use "Open in Gmail Tab" below.',
        });
        return;
      }

      // Record reply summary into private consultant notes in Firestore
      const stamp = new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
      const entry = `[Replied via Gmail · ${stamp}]\nSubject: ${cleanSubject}\n${replyBody.trim()}`;
      const combinedNotes = (notesDraft.trim() ? `${notesDraft.trim()}\n\n${entry}` : entry).slice(
        0,
        VALIDATION_LIMITS.adminNotes.max
      );

      try {
        await updateDoc(doc(db, 'enquiries', selectedEnquiry.id), {
          adminNotes: combinedNotes,
          status: 'read',
          updatedAt: serverTimestamp(),
        });
        setNotesDraft(combinedNotes);
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === selectedEnquiry.id
              ? { ...item, adminNotes: combinedNotes, status: 'read', updatedAt: new Date() }
              : item
          )
        );
      } catch {
        // Non-blocking if note logging hits limit; email already sent.
      }

      setConfirmReplyOpen(false);
      setReplyFeedback({
        type: 'success',
        text: `Your reply was sent directly via Gmail to ${selectedEnquiry.email}.`,
      });
    } catch {
      setConfirmReplyOpen(false);
      setReplyFeedback({
        type: 'error',
        text: 'Network error while sending via Gmail. Please try again.',
      });
    } finally {
      setSendingReply(false);
    }
  };

  const handleSaveHomeContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsSaving(true);
    setCmsFeedback(null);
    try {
      await setDoc(doc(db, 'site_content', 'home'), {
        heroHeadline: homeDraft.heroHeadline.trim(),
        heroSubtext: homeDraft.heroSubtext.trim(),
        introParagraph1: homeDraft.introParagraph1.trim(),
        introParagraph2: homeDraft.introParagraph2.trim(),
        introParagraph3: homeDraft.introParagraph3.trim(),
        closingHeadline: homeDraft.closingHeadline.trim(),
        closingCtaLabel: homeDraft.closingCtaLabel.trim(),
        updatedAt: serverTimestamp(),
      });
      await refreshSiteContent();
      setCmsFeedback({ type: 'success', text: 'Homepage content saved and published.' });
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
        handleFirestoreError(err, OperationType.WRITE, 'site_content/home');
      }
      setCmsFeedback({
        type: 'error',
        text: 'Unable to save homepage content. Ensure all fields meet length guidelines.',
      });
    } finally {
      setCmsSaving(false);
    }
  };

  const handleSaveFounderContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsSaving(true);
    setCmsFeedback(null);
    try {
      await setDoc(doc(db, 'site_content', 'founder'), {
        founderName: founderDraft.founderName.trim(),
        designation: founderDraft.designation.trim(),
        headline: founderDraft.headline.trim(),
        philosophyQuote: founderDraft.philosophyQuote.trim(),
        portraitUrl: founderDraft.portraitUrl.trim(),
        linkedinUrl: founderDraft.linkedinUrl.trim(),
        updatedAt: serverTimestamp(),
      });
      await refreshSiteContent();
      setCmsFeedback({ type: 'success', text: 'Founder profile saved and published.' });
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
        handleFirestoreError(err, OperationType.WRITE, 'site_content/founder');
      }
      setCmsFeedback({
        type: 'error',
        text: 'Unable to save founder profile. Verify LinkedIn URL starts with https://.',
      });
    } finally {
      setCmsSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsSaving(true);
    setCmsFeedback(null);
    try {
      await setDoc(doc(db, 'site_content', 'settings'), {
        businessName: settingsDraft.businessName.trim(),
        positioning: settingsDraft.positioning.trim(),
        linkedinUrl: settingsDraft.linkedinUrl.trim(),
        contactHeading: settingsDraft.contactHeading.trim(),
        contactSubtext: settingsDraft.contactSubtext.trim(),
        updatedAt: serverTimestamp(),
      });
      await refreshSiteContent();
      setCmsFeedback({ type: 'success', text: 'Website settings saved and published.' });
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
        handleFirestoreError(err, OperationType.WRITE, 'site_content/settings');
      }
      setCmsFeedback({
        type: 'error',
        text: 'Unable to save website settings. Verify LinkedIn URL starts with https://.',
      });
    } finally {
      setCmsSaving(false);
    }
  };

  const formatAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';
    const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
    if (code.includes('popup-blocked')) {
      return 'Your browser blocked the Google sign-in popup inside the preview window. Use "Open Admin Console in Full Tab" below to sign in smoothly.';
    }
    if (code.includes('unauthorized-domain')) {
      return `The current preview host (${currentHost || 'unknown'}) is not in Firebase Authorized Domains. Click "Open Admin Console in Full Tab" below to sign in on the authorized app URL, or add "${currentHost}" under Firebase Authentication → Settings → Authorized domains.`;
    }
    if (code.includes('cancelled-popup-request') || code.includes('popup-closed-by-user')) {
      return 'Sign-in was closed before completion. Please try again, or open the console in a new browser tab.';
    }
    return `Unable to sign in${code ? ` (${code})` : ''}. If you are inside the preview window, try opening the console in a new tab.`;
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    const guardTimer = window.setTimeout(() => {
      setSigningIn(false);
      setAuthError(
        'Google sign-in did not complete in time. Please check if a popup window was blocked, or use "Open Admin Console in Full Tab" below.'
      );
    }, 25000);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      window.clearTimeout(guardTimer);
      setSigningIn(false);
    }
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#14243A]">
          <Loader2 className="w-5 h-5 animate-spin text-[#C3A477]" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated gate
  if (!user) {
    const isEmbeddedPreview =
      typeof window !== 'undefined' && window.self !== window.top;
    const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
    const authorizedHost = (() => {
      try {
        return authorizedAppUrl ? new URL(authorizedAppUrl).hostname : '';
      } catch {
        return '';
      }
    })();
    const isCurrentHostAuthorized =
      Boolean(authorizedHost && currentHost === authorizedHost) ||
      currentHost.startsWith('ais-pre-') ||
      currentHost.endsWith('.firebaseapp.com') ||
      currentHost.endsWith('.web.app');
    const fullTabAdminUrl =
      authorizedAppUrl && !isCurrentHostAuthorized
        ? `${authorizedAppUrl}/admin`
        : '/admin';

    return (
      <div className="min-h-screen bg-[#14243A] flex flex-col items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-white border border-[#E7E4DE] p-10">
          <div className="mb-8">
            <ERozetLogo variant="admin" tone="dark" />
          </div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C3A477] mb-2">
            Private Administration
          </p>
          <h1 className="font-serif text-2xl font-medium text-[#14243A] mb-3">
            Principal Administrator Sign-In
          </h1>
          <p className="text-sm text-[#737B86] leading-relaxed mb-6">
            This private console is restricted to Elizabeth Rozet for managing enquiries and
            ERozet Executive Search website content.
          </p>

          {authError && (
            <div className="mb-5 p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] leading-relaxed">
              {authError}
            </div>
          )}

          {(isEmbeddedPreview || authError) && (
            <div className="mb-5 p-4 bg-[#F7F5F0] border border-[#C3A477]/60 text-xs text-[#20242B] leading-relaxed space-y-3">
              <p>
                For reliable Google sign-in and direct Gmail replies, open the Admin Console on its
                authorized full-tab URL:
              </p>
              <a
                href={fullTabAdminUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-[#14243A] text-white text-xs font-semibold hover:bg-[#1E3350] transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Open Admin Console in Full Tab</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C3A477]" />
              </a>
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="w-full py-3 px-5 bg-white border border-[#DADCE0] text-[#3C4043] text-sm font-medium hover:bg-[#F8F9FA] hover:border-[#C3A477] disabled:opacity-60 transition-colors flex items-center justify-center gap-3 cursor-pointer shadow-xs"
          >
            {signingIn ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#14243A]" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
            )}
            <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>

          <div className="mt-6 pt-5 border-t border-[#E7E4DE] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#737B86] hover:text-[#14243A] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Website</span>
            </button>

            <a
              href={fullTabAdminUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14243A] hover:text-[#C3A477] transition-colors"
            >
              <span>Open Console in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C3A477]" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not authorized administrator
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#14243A] flex flex-col items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-white border border-[#E7E4DE] p-10">
          <div className="w-11 h-11 bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center mb-6">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl font-medium text-[#14243A] mb-3">
            Administrator Access Restricted
          </h1>
          <p className="text-sm text-[#737B86] leading-relaxed mb-4">
            The signed-in account (<span className="font-medium text-[#20242B]">{user.email}</span>)
            is not authorized to access the ERozet Executive Search administrative dashboard.
          </p>
          <div className="flex flex-col gap-3 mt-6">
            <button
              type="button"
              onClick={signOutAdmin}
              className="w-full py-3 px-5 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] transition-colors cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full py-3 px-5 border border-[#E7E4DE] text-[#14243A] text-sm font-medium hover:border-[#C3A477] transition-colors cursor-pointer"
            >
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'all-messages',
      label: 'Messages and Enquiries',
      icon: <Inbox className="w-4 h-4" />,
      badge: metrics.unread > 0 ? metrics.unread : undefined,
    },
    {
      id: 'candidate-enquiries',
      label: 'Candidate Enquiries',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'organization-enquiries',
      label: 'Organization Enquiries',
      icon: <Mail className="w-4 h-4" />,
    },
    {
      id: 'general-enquiries',
      label: 'General Enquiries',
      icon: <MailOpen className="w-4 h-4" />,
    },
    { id: 'website-content', label: 'Website Content', icon: <FileText className="w-4 h-4" /> },
    { id: 'founder-profile', label: 'Founder Profile', icon: <User className="w-4 h-4" /> },
    { id: 'website-settings', label: 'Website Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const isEnquiryView = [
    'all-messages',
    'candidate-enquiries',
    'organization-enquiries',
    'general-enquiries',
  ].includes(activeSection);

  const sectionTitleMap: Record<AdminSection, string> = {
    overview: 'Dashboard Overview',
    'all-messages': 'Messages and Enquiries',
    'candidate-enquiries': 'Candidate Enquiries',
    'organization-enquiries': 'Organization Enquiries',
    'general-enquiries': 'General Enquiries',
    'website-content': 'Website Content',
    'founder-profile': 'Founder Profile',
    'website-settings': 'Website Settings',
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#20242B] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[270px] bg-[#14243A] text-white shrink-0 border-r border-[#C3A477]/20">
        <div className="p-6 border-b border-white/10">
          <ERozetLogo variant="admin" tone="light" />
          <p className="mt-3 text-[11px] tracking-[0.16em] uppercase text-[#C3A477]">
            Private Practice Console
          </p>
        </div>

        <nav aria-label="Administrator sidebar" className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setSelectedEnquiryId(null);
                  setCmsFeedback(null);
                  setCategoryFilter('ALL');
                }}
                className={`relative w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm transition-colors cursor-pointer ${
                  active
                    ? 'text-white font-medium'
                    : 'text-[#F7F5F0]/75 hover:bg-white/5 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-sidebar-active"
                    transition={
                      shouldReduceMotion ? { duration: 0 } : { duration: 0.25, ease: EASE_EXECUTIVE }
                    }
                    className="absolute inset-0 bg-white/12 pointer-events-none"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3 truncate">
                  <span className={active ? 'text-[#C3A477]' : 'text-[#F7F5F0]/60'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="relative z-10 text-xs font-semibold text-[#C3A477] tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#F7F5F0]/75 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Website</span>
          </button>
          <button
            type="button"
            onClick={signOutAdmin}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-[#F7F5F0]/85 hover:bg-white/5 hover:text-[#C3A477] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
              className="fixed inset-0 bg-black/50"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={shouldReduceMotion ? { x: 0 } : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { x: 0 } : { x: '-100%' }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: EASE_EXECUTIVE }}
              className="relative w-72 max-w-full bg-[#14243A] text-white flex flex-col h-full z-10"
            >
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <ERozetLogo variant="nav" tone="light" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="p-2 text-white/75 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setSelectedEnquiryId(null);
                      setCmsFeedback(null);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm transition-colors cursor-pointer ${
                      activeSection === item.id
                        ? 'bg-white/12 text-white font-medium'
                        : 'text-[#F7F5F0]/75 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="text-xs text-[#C3A477] tabular-nums">{item.badge}</span>
                    )}
                  </button>
                ))}
              </nav>
              <div className="p-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={signOutAdmin}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-[#F7F5F0]/85 hover:text-[#C3A477] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-[#E7E4DE] px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 text-[#14243A] hover:bg-[#F7F5F0] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-[#737B86] hidden sm:inline">ERozet Admin</span>
              <span className="text-[#737B86] hidden sm:inline">/</span>
              <span className="font-semibold text-[#14243A] truncate">
                {sectionTitleMap[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={loadEnquiries}
              disabled={loadingEnquiries}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E7E4DE] text-xs font-medium text-[#14243A] hover:border-[#C3A477] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingEnquiries ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <span className="hidden md:inline text-xs text-[#737B86]">{user.email}</span>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-[1280px] w-full mx-auto">
          {enquiryError && (
            <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              {enquiryError}
            </div>
          )}

          {/* OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-3xl font-medium text-[#14243A]">
                  Welcome, Elizabeth.
                </h1>
                <p className="mt-1 text-sm text-[#737B86]">
                  Live summary of incoming enquiries and website administration for ERozet Executive
                  Search.
                </p>
              </div>

              <div className="bg-white border border-[#C3A477]/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#14243A]">
                    {gmailAccessToken
                      ? 'Direct Gmail Reply Active'
                      : 'Connect Gmail for Direct In-Website Replies'}
                  </p>
                  <p className="text-xs text-[#737B86] leading-relaxed">
                    {gmailAccessToken
                      ? 'Every Contact page message appears below. Open any enquiry to reply directly from this dashboard using your connected Gmail account.'
                      : 'Every Contact page submission is saved here automatically. Click below to enable one-click email replies sent directly from your Gmail account—no extra keys required.'}
                  </p>
                </div>
                {!gmailAccessToken && (
                  <button
                    type="button"
                    disabled={connectingGmail}
                    onClick={handleConnectGmail}
                    className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 bg-[#14243A] text-white text-xs font-semibold hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {connectingGmail ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Mail className="w-3.5 h-3.5 text-[#C3A477]" />
                    )}
                    <span>{connectingGmail ? 'Connecting...' : 'Connect Gmail'}</span>
                  </button>
                )}
              </div>

              {/* Real KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Total Enquiries', value: metrics.total, note: 'All recorded submissions' },
                  { label: 'Unread Messages', value: metrics.unread, note: 'Awaiting review' },
                  {
                    label: 'Candidate Enquiries',
                    value: metrics.candidates,
                    note: 'Individual profiles',
                  },
                  {
                    label: 'Organization Enquiries',
                    value: metrics.organizations,
                    note: 'Search, leadership & board',
                  },
                ].map((stat, idx) => (
                  <motion.div
                    key={stat.label}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.45,
                      delay: shouldReduceMotion ? 0 : idx * 0.05,
                      ease: EASE_EXECUTIVE,
                    }}
                    className="bg-white border border-[#E7E4DE] hover:border-[#C3A477]/60 transition-colors p-6"
                  >
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#737B86]">
                      {stat.label}
                    </p>
                    <p className="mt-3 font-serif text-4xl font-medium text-[#14243A] tabular-nums">
                      {loadingEnquiries ? '—' : <AnimatedCounter target={stat.value} durationMs={700} />}
                    </p>
                    <p className="mt-2 text-xs text-[#737B86]">{stat.note}</p>
                  </motion.div>
                ))}
              </div>

              {/* Recent Submissions Table */}
              <div className="bg-white border border-[#E7E4DE]">
                <div className="px-6 py-4 border-b border-[#E7E4DE] flex items-center justify-between">
                  <h2 className="font-serif text-xl font-medium text-[#14243A]">
                    Recent Submissions
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection('all-messages')}
                    className="text-xs font-semibold text-[#14243A] hover:text-[#C3A477] transition-colors cursor-pointer"
                  >
                    View All Enquiries
                  </button>
                </div>

                {loadingEnquiries ? (
                  <div className="p-8 space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-11 bg-[#F7F5F0] animate-pulse" />
                    ))}
                  </div>
                ) : enquiries.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="font-serif text-lg text-[#14243A]">No enquiries submitted yet</p>
                    <p className="mt-1.5 text-sm text-[#737B86] max-w-md mx-auto">
                      Submissions sent through the ERozet Executive Search Contact page will appear
                      here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E7E4DE] text-[11px] font-semibold tracking-[0.14em] uppercase text-[#737B86]">
                          <th className="py-3.5 px-6">Sender</th>
                          <th className="py-3.5 px-4">Category</th>
                          <th className="py-3.5 px-4">Subject</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-6 text-right">Submitted</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E7E4DE] text-sm">
                        {enquiries.slice(0, 8).map((item) => (
                          <tr
                            key={item.id}
                            onClick={() => {
                              setActiveSection('all-messages');
                              handleOpenEnquiry(item);
                            }}
                            className="hover:bg-[#F7F5F0]/70 cursor-pointer transition-colors"
                          >
                            <td className="py-3.5 px-6">
                              <p className="font-medium text-[#14243A]">{item.fullName}</p>
                              <p className="text-xs text-[#737B86]">
                                {item.organization || item.email}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#20242B]">{item.category}</td>
                            <td className="py-3.5 px-4 text-[#20242B] max-w-xs truncate">
                              {item.subject}
                            </td>
                            <td className="py-3.5 px-4 text-xs capitalize">
                              <span
                                className={
                                  item.status === 'unread'
                                    ? 'font-semibold text-[#14243A]'
                                    : item.status === 'archived'
                                    ? 'text-[#737B86]'
                                    : 'text-[#20242B]'
                                }
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-right text-xs text-[#737B86] tabular-nums whitespace-nowrap">
                              {formatDate(item.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ENQUIRY INBOX VIEWS */}
          {isEnquiryView && (
            <div className="space-y-6">
              {/* Filter & Search Toolbar */}
              <div className="bg-white border border-[#E7E4DE] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#737B86] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search name, email, organization, or subject..."
                    className="w-full pl-10 pr-4 py-2 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {activeSection === 'all-messages' && (
                    <select
                      aria-label="Filter by enquiry category"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-3 py-2 border border-[#E7E4DE] text-xs font-medium text-[#20242B] bg-white focus:outline-none focus:border-[#14243A]"
                    >
                      <option value="ALL">All Categories</option>
                      {ENQUIRY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}

                  <div className="flex items-center p-1 bg-[#F7F5F0] border border-[#E7E4DE]">
                    {(['all', 'unread', 'read', 'archived'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          statusFilter === status
                            ? 'bg-white text-[#14243A] shadow-xs'
                            : 'text-[#737B86] hover:text-[#14243A]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Split Inbox + Detail Inspector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-[#E7E4DE] divide-y divide-[#E7E4DE]">
                  {loadingEnquiries ? (
                    <div className="p-6 space-y-3">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="h-16 bg-[#F7F5F0] animate-pulse" />
                      ))}
                    </div>
                  ) : filteredEnquiries.length === 0 ? (
                    <div className="p-10 text-center">
                      <p className="font-serif text-lg text-[#14243A]">No matching enquiries</p>
                      <p className="mt-1 text-xs text-[#737B86]">
                        {enquiries.length === 0
                          ? 'No enquiries have been submitted yet.'
                          : 'Try adjusting your search or filter criteria.'}
                      </p>
                    </div>
                  ) : (
                    filteredEnquiries.map((item) => {
                      const active = selectedEnquiryId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleOpenEnquiry(item)}
                          className={`w-full text-left p-4 transition-colors cursor-pointer ${
                            active ? 'bg-[#F7F5F0]' : 'hover:bg-[#F7F5F0]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-[#737B86] mb-1">
                            <span className="truncate">{item.category}</span>
                            <span className="tabular-nums shrink-0">
                              {formatDate(item.createdAt)}
                            </span>
                          </div>
                          <p
                            className={`text-sm truncate ${
                              item.status === 'unread'
                                ? 'font-semibold text-[#14243A]'
                                : 'font-medium text-[#20242B]'
                            }`}
                          >
                            {item.subject}
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#737B86]">
                            <span className="truncate">
                              {item.fullName}
                              {item.organization ? ` · ${item.organization}` : ''}
                            </span>
                            <span className="capitalize shrink-0 text-[11px] font-medium text-[#C3A477]">
                              {item.status}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Message Detail View */}
                <div className="lg:col-span-7 bg-white border border-[#E7E4DE] p-6 md:p-8 min-h-[420px]">
                  <AnimatePresence mode="wait">
                    {selectedEnquiry ? (
                      <motion.div
                        key={selectedEnquiry.id}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: EASE_EXECUTIVE }}
                        className="space-y-6"
                      >
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E7E4DE]">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#737B86] mb-2">
                            <span className="font-semibold text-[#C3A477]">
                              {selectedEnquiry.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="capitalize">{selectedEnquiry.status}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatDate(selectedEnquiry.createdAt)}
                            </span>
                          </div>
                          <h2 className="font-serif text-2xl font-medium text-[#14243A]">
                            {selectedEnquiry.subject}
                          </h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusUpdate(
                                selectedEnquiry.id,
                                selectedEnquiry.status === 'unread' ? 'read' : 'unread'
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E7E4DE] text-xs font-medium text-[#14243A] hover:border-[#C3A477] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {selectedEnquiry.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleStatusUpdate(
                                selectedEnquiry.id,
                                selectedEnquiry.status === 'archived' ? 'read' : 'archived'
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E7E4DE] text-xs font-medium text-[#14243A] hover:border-[#C3A477] cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>
                              {selectedEnquiry.status === 'archived' ? 'Restore' : 'Archive'}
                            </span>
                          </button>

                          {confirmDeleteId === selectedEnquiry.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                                className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-medium cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 border border-[#E7E4DE] text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(selectedEnquiry.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E7E4DE] text-xs font-medium text-[#991B1B] hover:border-[#991B1B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F7F5F0] p-4 border border-[#E7E4DE]">
                        <div>
                          <p className="text-xs text-[#737B86]">Sender</p>
                          <p className="font-medium text-[#14243A]">{selectedEnquiry.fullName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-[#737B86]">Email</p>
                          <a
                            href={`mailto:${selectedEnquiry.email}?subject=${encodeURIComponent(
                              `Re: ${selectedEnquiry.subject}`
                            )}`}
                            className="font-medium text-[#14243A] hover:text-[#C3A477] underline underline-offset-2 break-all"
                          >
                            {selectedEnquiry.email}
                          </a>
                        </div>
                        {selectedEnquiry.organization && (
                          <div>
                            <p className="text-xs text-[#737B86]">Organization</p>
                            <p className="font-medium text-[#14243A]">
                              {selectedEnquiry.organization}
                            </p>
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#737B86] mb-2">
                          Message
                        </p>
                        <div className="text-sm text-[#20242B] leading-relaxed whitespace-pre-wrap bg-white p-4 border border-[#E7E4DE]">
                          {selectedEnquiry.message}
                        </div>
                      </div>

                      {/* Reply Directly Through Website via Gmail */}
                      <div className="pt-4 border-t border-[#E7E4DE] space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setReplyOpen((prev) => !prev)}
                              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14243A] text-white text-xs font-semibold hover:bg-[#1E3350] transition-colors cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5 text-[#C3A477]" />
                              <span>{replyOpen ? 'Reply Composer' : 'Write Reply'}</span>
                            </button>

                            <a
                              href={buildGmailComposeUrl(selectedEnquiry)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#E7E4DE] text-xs font-medium text-[#14243A] hover:border-[#C3A477] transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#C3A477]" />
                              <span>Open in Gmail Tab</span>
                              <ExternalLink className="w-3 h-3 opacity-75" />
                            </a>

                            <button
                              type="button"
                              onClick={() => handleCopyEmail(selectedEnquiry.email)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#E7E4DE] text-xs font-medium text-[#14243A] hover:border-[#C3A477] transition-colors cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedEmail ? 'Email Copied' : 'Copy Email'}</span>
                            </button>
                          </div>

                          <span className="text-[11px] text-[#737B86]">
                            {gmailAccessToken ? 'Gmail Connected' : 'Sign in with Gmail to send'}
                          </span>
                        </div>

                        <AnimatePresence>
                          {replyOpen && (
                            <motion.form
                              initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.2,
                                ease: EASE_EXECUTIVE,
                              }}
                              onSubmit={handleRequestReplyConfirmation}
                              className="p-5 bg-[#F7F5F0] border border-[#E7E4DE] space-y-3.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#14243A]">
                                  Reply to {selectedEnquiry.fullName}
                                </p>
                                <span className="text-xs text-[#737B86]">
                                  To: {selectedEnquiry.email}
                                </span>
                              </div>

                              {replyFeedback && (
                                <div
                                  className={`p-3 border text-xs ${
                                    replyFeedback.type === 'success'
                                      ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                                  }`}
                                >
                                  {replyFeedback.text}
                                </div>
                              )}

                              <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737B86] mb-1">
                                  Subject
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={replySubject}
                                  onChange={(e) => setReplySubject(e.target.value)}
                                  className="w-full px-3 py-2 bg-white border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737B86] mb-1">
                                  Reply Message
                                </label>
                                <textarea
                                  rows={5}
                                  required
                                  value={replyBody}
                                  onChange={(e) => setReplyBody(e.target.value)}
                                  className="w-full px-3 py-2 bg-white border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                                />
                              </div>

                              {/* Mandatory Explicit Send Confirmation Dialog */}
                              <AnimatePresence>
                                {confirmReplyOpen && (
                                  <motion.div
                                    role="dialog"
                                    aria-modal="true"
                                    aria-labelledby="confirm-send-title"
                                    initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                                    className="p-4 bg-white border border-[#14243A] space-y-3"
                                  >
                                    <p
                                      id="confirm-send-title"
                                      className="font-serif text-base font-medium text-[#14243A]"
                                    >
                                      Confirm Email Reply via Gmail
                                    </p>
                                    <p className="text-xs text-[#737B86] leading-relaxed">
                                      Send this email from your connected Gmail account to{' '}
                                      <strong className="text-[#14243A]">
                                        {selectedEnquiry.fullName} ({selectedEnquiry.email})
                                      </strong>{' '}
                                      with subject{' '}
                                      <strong className="text-[#14243A]">{replySubject}</strong>?
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                      <button
                                        type="button"
                                        disabled={sendingReply}
                                        onClick={handleConfirmAndSendViaGmail}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#14243A] text-white text-xs font-semibold hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
                                      >
                                        {sendingReply ? (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                          <Send className="w-3.5 h-3.5 text-[#C3A477]" />
                                        )}
                                        <span>
                                          {sendingReply
                                            ? 'Sending via Gmail...'
                                            : 'Confirm & Send Email'}
                                        </span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={sendingReply}
                                        onClick={() => setConfirmReplyOpen(false)}
                                        className="px-4 py-2 border border-[#E7E4DE] text-xs font-medium text-[#14243A] hover:border-[#14243A] transition-colors cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              {!confirmReplyOpen && (
                                <div className="flex justify-end">
                                  <button
                                    type="submit"
                                    disabled={connectingGmail || sendingReply}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14243A] text-white text-xs font-semibold hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
                                  >
                                    {connectingGmail && (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    )}
                                    <Send className="w-3.5 h-3.5 text-[#C3A477]" />
                                    <span>
                                      {gmailAccessToken
                                        ? 'Review & Send via Gmail'
                                        : 'Connect Gmail & Review Reply'}
                                    </span>
                                  </button>
                                </div>
                              )}
                            </motion.form>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Internal Notes */}
                      <div className="pt-4 border-t border-[#E7E4DE]">
                        <label
                          htmlFor="adminNotes"
                          className="block text-xs font-semibold tracking-[0.14em] uppercase text-[#737B86] mb-2"
                        >
                          Private Consultant Notes
                        </label>
                        <textarea
                          id="adminNotes"
                          rows={3}
                          maxLength={VALIDATION_LIMITS.adminNotes.max}
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Record private follow-up notes..."
                          className="w-full px-3.5 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                        />
                        <div className="mt-2.5 flex items-center justify-end">
                          <button
                            type="button"
                            disabled={savingNotes}
                            onClick={handleSaveNotes}
                            className="px-4 py-2 bg-[#14243A] text-white text-xs font-semibold hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
                          >
                            {savingNotes ? 'Saving...' : 'Save Notes'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty-inspector"
                      initial={shouldReduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                      className="h-full min-h-[340px] flex flex-col items-center justify-center text-center text-[#737B86]"
                    >
                      <Inbox className="w-8 h-8 text-[#C3A477] mb-3" />
                      <p className="font-serif text-lg text-[#14243A]">Select an enquiry</p>
                      <p className="mt-1 text-xs max-w-xs">
                        Choose an enquiry from the list to view full details, update its status, or
                        add private notes.
                      </p>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}

          {/* WEBSITE CONTENT CMS */}
          {activeSection === 'website-content' && (
            <form
              onSubmit={handleSaveHomeContent}
              className="bg-white border border-[#E7E4DE] p-8 space-y-6 max-w-3xl"
            >
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#14243A]">
                  Homepage Editorial Content
                </h2>
                <p className="mt-1 text-sm text-[#737B86]">
                  Updates saved here immediately reflect on the public ERozet Executive Search
                  homepage.
                </p>
              </div>

              <AnimatePresence>
                {cmsFeedback && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: EASE_EXECUTIVE }}
                    className={`p-4 border text-sm flex items-center gap-2.5 ${
                      cmsFeedback.type === 'success'
                        ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{cmsFeedback.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                  Hero Headline
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={180}
                  value={homeDraft.heroHeadline}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroHeadline: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                  Hero Supporting Text
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  maxLength={400}
                  value={homeDraft.heroSubtext}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroSubtext: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                  Introduction Paragraph 1
                </label>
                <textarea
                  rows={2}
                  required
                  minLength={10}
                  maxLength={800}
                  value={homeDraft.introParagraph1}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, introParagraph1: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                  Introduction Paragraph 2
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  maxLength={800}
                  value={homeDraft.introParagraph2}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, introParagraph2: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                  Introduction Paragraph 3
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  maxLength={800}
                  value={homeDraft.introParagraph3}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, introParagraph3: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    Closing CTA Headline
                  </label>
                  <input
                    type="text"
                    required
                    minLength={5}
                    maxLength={180}
                    value={homeDraft.closingHeadline}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, closingHeadline: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    Closing Button Label
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={homeDraft.closingCtaLabel}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, closingCtaLabel: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={cmsSaving}
                className="px-7 py-3 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {cmsSaving ? 'Publishing...' : 'Save Homepage Content'}
              </button>
            </form>
          )}

          {/* FOUNDER PROFILE CMS */}
          {activeSection === 'founder-profile' && (
            <form
              onSubmit={handleSaveFounderContent}
              className="bg-white border border-[#E7E4DE] p-8 space-y-6 max-w-3xl"
            >
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#14243A]">
                  Founder Profile
                </h2>
                <p className="mt-1 text-sm text-[#737B86]">
                  Manage Elizabeth Rozet’s designation, headline, portrait path, and philosophy
                  statement.
                </p>
              </div>

              <AnimatePresence>
                {cmsFeedback && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: EASE_EXECUTIVE }}
                    className={`p-4 border text-sm flex items-center gap-2.5 ${
                      cmsFeedback.type === 'success'
                        ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{cmsFeedback.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    Founder Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={founderDraft.founderName}
                    onChange={(e) =>
                      setFounderDraft({ ...founderDraft, founderName: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    Designation
                  </label>
                  <input
                    type="text"
                    required
                    minLength={5}
                    maxLength={160}
                    value={founderDraft.designation}
                    onChange={(e) =>
                      setFounderDraft({ ...founderDraft, designation: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                  About Page Headline
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={180}
                  value={founderDraft.headline}
                  onChange={(e) => setFounderDraft({ ...founderDraft, headline: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                  Founder’s Philosophy Quote
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  maxLength={600}
                  value={founderDraft.philosophyQuote}
                  onChange={(e) =>
                    setFounderDraft({ ...founderDraft, philosophyQuote: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    Portrait Image URL / Path
                  </label>
                  <input
                    type="text"
                    required
                    minLength={1}
                    maxLength={500}
                    value={founderDraft.portraitUrl}
                    onChange={(e) =>
                      setFounderDraft({ ...founderDraft, portraitUrl: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    required
                    minLength={10}
                    maxLength={300}
                    value={founderDraft.linkedinUrl}
                    onChange={(e) =>
                      setFounderDraft({ ...founderDraft, linkedinUrl: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={cmsSaving}
                className="px-7 py-3 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {cmsSaving ? 'Publishing...' : 'Save Founder Profile'}
              </button>
            </form>
          )}

          {/* WEBSITE SETTINGS */}
          {activeSection === 'website-settings' && (
            <div className="space-y-6 max-w-3xl">
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-[#E7E4DE] p-8 space-y-6"
              >
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#14243A]">
                    Website Settings
                  </h2>
                  <p className="mt-1 text-sm text-[#737B86]">
                    Manage official ERozet Executive Search contact details and page headers.
                  </p>
                </div>

                <AnimatePresence>
                  {cmsFeedback && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: EASE_EXECUTIVE }}
                      className={`p-4 border text-sm flex items-center gap-2.5 ${
                        cmsFeedback.type === 'success'
                          ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                          : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{cmsFeedback.text}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                      Official Business Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={120}
                      value={settingsDraft.businessName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, businessName: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                      Business Positioning
                    </label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      maxLength={180}
                      value={settingsDraft.positioning}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, positioning: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    LinkedIn Profile URL
                  </label>
                  <input
                    type="url"
                    required
                    minLength={10}
                    maxLength={300}
                    value={settingsDraft.linkedinUrl}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, linkedinUrl: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    Contact Page Heading
                  </label>
                  <input
                    type="text"
                    required
                    minLength={5}
                    maxLength={160}
                    value={settingsDraft.contactHeading}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, contactHeading: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#14243A] mb-2">
                    Contact Page Supporting Statement
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    maxLength={500}
                    value={settingsDraft.contactSubtext}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, contactSubtext: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-[#E7E4DE] text-sm focus:outline-none focus:border-[#14243A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={cmsSaving}
                  className="px-7 py-3 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {cmsSaving ? 'Publishing...' : 'Save Website Settings'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
