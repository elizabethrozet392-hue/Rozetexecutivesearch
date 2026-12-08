export const ASSETS = {
  heroBoardroom: '/src/assets/images/hero_executive_boardroom_1796728212377.jpg',
  founderPortrait: '/src/assets/images/founder_portrait_elizabeth_1796728213023.jpg',
  advisoryStudy: '/src/assets/images/advisory_study_detail_1796728212761.jpg',
  organizationsAtrium: '/src/assets/images/organizations_atrium_1796728213058.jpg',
};

export const ENQUIRY_CATEGORIES = [
  'Executive Search Enquiry',
  'Leadership Recruitment',
  'Candidate Enquiry',
  'Board Opportunity',
  'Professional Collaboration',
  'General Enquiry',
] as const;

export type EnquiryCategory = (typeof ENQUIRY_CATEGORIES)[number];

export type EnquiryStatus = 'unread' | 'read' | 'archived';

export interface EnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  organization?: string;
  subject: string;
  category: EnquiryCategory;
  message: string;
  privacyConsent: boolean;
  status: EnquiryStatus;
  emailNotificationStatus: 'sent' | 'queued' | 'not_configured';
  adminNotes?: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface SiteContentHome {
  heroHeadline: string;
  heroSubtext: string;
  introParagraph1: string;
  introParagraph2: string;
  introParagraph3: string;
  closingHeadline: string;
  closingCtaLabel: string;
}

export interface SiteContentFounder {
  founderName: string;
  designation: string;
  headline: string;
  philosophyQuote: string;
  portraitUrl: string;
  linkedinUrl: string;
}

export interface SiteSettings {
  businessName: string;
  positioning: string;
  linkedinUrl: string;
  contactHeading: string;
  contactSubtext: string;
}

export const DEFAULT_HOME_CONTENT: SiteContentHome = {
  heroHeadline: 'Leadership begins with the right people.',
  heroSubtext:
    'Identifying exceptional talent. Advancing leadership. Supporting organizations in securing the people who will shape their next chapter.',
  introParagraph1:
    'ERozet Executive Search is an independent executive search and talent advisory practice founded by Elizabeth Rozet.',
  introParagraph2:
    'Drawing on experience within established global talent acquisition environments, the practice focuses on identifying accomplished professionals, understanding leadership requirements and facilitating meaningful connections between exceptional talent and organizations.',
  introParagraph3:
    'Through research-led sourcing, professional networks, direct engagement and careful profile assessment, ERozet supports the identification of leadership and specialist talent across a range of industries.',
  closingHeadline: 'Finding the right leadership makes a lasting difference.',
  closingCtaLabel: 'Start a Conversation',
};

export const DEFAULT_FOUNDER_CONTENT: SiteContentFounder = {
  founderName: 'Elizabeth Rozet',
  designation: 'Founder & Independent Executive Search Consultant',
  headline: 'Experience shaped by global talent environments.',
  philosophyQuote:
    'Effective executive search begins with understanding people, recognizing leadership capability and identifying where professional experience aligns with organizational ambition.',
  portraitUrl: ASSETS.founderPortrait,
  linkedinUrl: 'https://www.linkedin.com/in/eli-zabeth-a5120029b/',
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: 'ERozet Executive Search',
  positioning: 'Independent Executive Search & Talent Advisory',
  linkedinUrl: 'https://www.linkedin.com/in/eli-zabeth-a5120029b/',
  contactHeading: "Let's start a conversation.",
  contactSubtext:
    'For executive search enquiries, organizational requirements, professional opportunities or general enquiries, Elizabeth welcomes direct written communication.',
};

// Validation boundaries synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  fullName: { min: 2, max: 120 },
  email: { min: 5, max: 160, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  organization: { min: 0, max: 160 },
  subject: { min: 3, max: 180 },
  message: { min: 10, max: 5000 },
  adminNotes: { min: 0, max: 2000 },
};

export interface ExpertiseArea {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  focusPoints: string[];
}

export const EXPERTISE_AREAS: ExpertiseArea[] = [
  {
    id: 'executive-search',
    number: '01',
    title: 'Executive Search',
    shortDescription:
      'Research-led identification and engagement of accomplished professionals for important leadership positions.',
    detailedDescription:
      'Independent, discreet mandates structured around original market mapping, direct executive outreach, and rigorous evaluation of leadership readiness and organizational fit.',
    focusPoints: [
      'Direct market research and target identification',
      'Confidential outreach to passive leadership talent',
      'Structured background and capability alignment',
    ],
  },
  {
    id: 'c-suite-recruitment',
    number: '02',
    title: 'C-Suite and Senior Leadership Recruitment',
    shortDescription:
      'Identification of senior executives across CEO, CFO, CTO, CRO, COO, CHRO and other leadership functions.',
    detailedDescription:
      'Focused executive identification for pivotal C-level and senior functional appointments where strategic judgment, operational credibility, and cultural stewardship are essential.',
    focusPoints: [
      'CEO, COO, and General Management leadership',
      'CFO, CRO, and Chief People Officer mandates',
      'Senior divisional and regional executive heads',
    ],
  },
  {
    id: 'board-non-executive',
    number: '03',
    title: 'Board and Non-Executive Search',
    shortDescription:
      'Identification of accomplished professionals for board, advisory and non-executive opportunities.',
    detailedDescription:
      'Thoughtful identification of independent directors, committee chairs, and strategic advisors who bring seasoned governance perspective and sector fluency.',
    focusPoints: [
      'Independent Non-Executive Directors',
      'Advisory Board appointments and specialists',
      'Governance, audit, and risk committee experience',
    ],
  },
  {
    id: 'technology-leadership',
    number: '04',
    title: 'Technology Leadership',
    shortDescription:
      'Senior professionals across engineering, enterprise technology, infrastructure, digital transformation and innovation.',
    detailedDescription:
      'Grounded in former technical talent acquisition experience at Google, identifying CTOs, VPs of Engineering, and technology leaders capable of scaling complex architectures and teams.',
    focusPoints: [
      'CTO, CIO, and VP of Engineering leadership',
      'Enterprise infrastructure and platform architecture',
      'Digital transformation and product engineering heads',
    ],
  },
  {
    id: 'risk-governance',
    number: '05',
    title: 'Risk, Governance and Compliance',
    shortDescription:
      'Professionals across enterprise risk, operational risk, compliance, regulatory governance and organizational resilience.',
    detailedDescription:
      'Targeted identification of senior risk and regulatory leaders who safeguard institutional integrity while enabling disciplined strategic growth.',
    focusPoints: [
      'Enterprise and operational risk leadership',
      'Regulatory compliance and governance heads',
      'Organizational resilience and control frameworks',
    ],
  },
  {
    id: 'specialist-talent',
    number: '06',
    title: 'Specialist Talent Identification',
    shortDescription:
      'Research-led sourcing and engagement for specialized and difficult-to-fill professional requirements.',
    detailedDescription:
      'Bespoke talent mapping and direct engagement for niche, high-impact roles where conventional recruitment channels fall short.',
    focusPoints: [
      'Targeted talent market mapping and intelligence',
      'Niche functional and domain specialists',
      'Discreet exploration for sensitive mandates',
    ],
  },
];

export interface ApproachStage {
  stage: string;
  title: string;
  summary: string;
  details: string[];
}

export const APPROACH_STAGES: ApproachStage[] = [
  {
    stage: '01',
    title: 'Understanding the Requirement',
    summary:
      'Every search begins with clarity. Before approaching the market, we establish a precise understanding of the organization, leadership context, and strategic expectations.',
    details: [
      'Clarifying the mandate scope, reporting structure, and business priorities',
      'Defining essential leadership competencies and domain experience',
      'Aligning on discretion parameters and communication cadence',
    ],
  },
  {
    stage: '02',
    title: 'Research and Identification',
    summary:
      'Rather than relying solely on active applicants, ERozet conducts methodical, research-led market mapping across relevant industries, functions, and geographies.',
    details: [
      'Original talent research across target organizations and sectors',
      'Identification of both established executives and emerging senior leaders',
      'Cross-referencing leadership track records and functional depth',
    ],
  },
  {
    stage: '03',
    title: 'Direct Engagement',
    summary:
      'Prospective candidates are approached directly with discretion, clarity, and respect for their current responsibilities and career trajectory.',
    details: [
      'Thoughtful, personalized written outreach without volume messaging',
      'Clear articulation of the opportunity context and leadership remit',
      'Confidential early-stage dialogue to gauge genuine alignment',
    ],
  },
  {
    stage: '04',
    title: 'Professional Profile Review',
    summary:
      'Each candidate’s background is reviewed thoroughly against the substantive needs of the mandate, drawing on disciplined screening experience.',
    details: [
      'Detailed review of career progression, scope, and technical or commercial depth',
      'Balanced perspective on leadership style and organizational context',
      'Clear, structured presentation of relevant candidate profiles',
    ],
  },
  {
    stage: '05',
    title: 'Search and Recruitment Support',
    summary:
      'From initial introductions through structured discussions and final consideration, the practice provides steady, attentive advisory support.',
    details: [
      'Coordinated written communication between principals and candidates',
      'Constructive feedback loops throughout the evaluation process',
      'Measured, professional follow-up supporting informed decisions',
    ],
  },
];
