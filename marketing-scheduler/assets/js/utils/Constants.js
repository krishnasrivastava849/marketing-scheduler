export const CATEGORIES = {
  Post: { label: 'Social Media Post', icon: '📣' },
  Webinar: { label: 'Webinar', icon: '🎥' },
  Blog: { label: 'Blog Post', icon: '✍️' },
  Email: { label: 'Email Campaign', icon: '✉️' },
  Newsletter: { label: 'Newsletter', icon: '📰' },
  Launch: { label: 'Product Launch', icon: '🚀' },
  Event: { label: 'Event', icon: '🎪' },
  Promotion: { label: 'Promotion', icon: '🏷️' },
  Ad: { label: 'Ad Campaign', icon: '📢' },
  Meeting: { label: 'Meeting', icon: '🤝' },
  Task: { label: 'Marketing Task', icon: '✅' },
};

export const PLATFORMS = [
  'LinkedIn', 'Instagram', 'Facebook', 'X', 'YouTube',
  'Website', 'Email', 'WhatsApp', 'Zoom', 'Internal',
];

export const OWNERS = {
  Abdul: { color: '#2563eb' },
  Sachin: { color: '#db2777' },
  Ashish: { color: '#0d9488' },
  Neha: { color: '#7c3aed' },
  Abhinandan: { color: '#ca8a04' },
  Sanchit: { color: '#dc2626' },
};

export const STATUSES = [
  'Draft', 'Review', 'Approved', 'Scheduled', 'Published', 'Archived',
];

export const STATUS_LABEL = {
  Draft: 'Draft',
  Review: 'Review',
  Approved: 'Approved',
  Scheduled: 'Scheduled',
  Published: 'Published',
  Archived: 'Archived',
  // Legacy migration labels
  Planned: 'Scheduled',
  InProgress: 'Review',
  Completed: 'Published',
  Cancelled: 'Archived',
};

export const STATUS_COLORS = {
  Draft: 'var(--text3)',
  Review: 'var(--yellow)',
  Approved: 'var(--blue)',
  Scheduled: 'var(--purple)',
  Published: 'var(--green)',
  Archived: 'var(--text3)',
};

export const PRIORITIES = ['High', 'Medium', 'Low', 'Adhoc'];

export const CAMPAIGNS = [
  'OCI Training',
  'Fusion ERP',
  'Exadata',
  'Hiring',
  'Lead Generation',
  'General',
];

export const DEFAULT_TAGS = [
  'SEO', 'Oracle', 'OCI', 'Cloud', 'Marketing', 'AI', 'Hiring', 'Lead Generation',
];

export const TEMPLATES = {
  'linkedin-post': {
    label: 'LinkedIn Post',
    icon: '💼',
    category: 'Post',
    platform: 'LinkedIn',
    checklist: ['Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published'],
  },
  'instagram-reel': {
    label: 'Instagram Reel',
    icon: '🎬',
    category: 'Post',
    platform: 'Instagram',
    checklist: ['Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published'],
  },
  blog: {
    label: 'Blog',
    icon: '✍️',
    category: 'Blog',
    platform: 'Website',
    checklist: ['Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published'],
  },
  newsletter: {
    label: 'Newsletter',
    icon: '📰',
    category: 'Newsletter',
    platform: 'Email',
    checklist: ['Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published'],
  },
  webinar: {
    label: 'Webinar',
    icon: '🎥',
    category: 'Webinar',
    platform: 'Zoom',
    checklist: ['Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published'],
  },
  'email-campaign': {
    label: 'Email Campaign',
    icon: '✉️',
    category: 'Email',
    platform: 'Email',
    checklist: ['Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published'],
  },
  launch: {
    label: 'Launch',
    icon: '🚀',
    category: 'Launch',
    platform: 'Website',
    checklist: ['Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published'],
  },
  meeting: {
    label: 'Meeting',
    icon: '🤝',
    category: 'Meeting',
    platform: 'Internal',
    checklist: ['Content', 'Review', 'Scheduled'],
  },
};

export const DEFAULT_CHECKLIST = [
  'Content', 'Design', 'Review', 'Approval', 'Scheduled', 'Published',
];

export const ATTACHMENT_TYPES = [
  'image', 'video', 'pdf', 'google-drive', 'canva', 'figma',
];

export const LEGACY_STATUS_MAP = {
  Planned: 'Scheduled',
  InProgress: 'Review',
  Completed: 'Published',
  Cancelled: 'Archived',
};

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function catColor(category) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(`--c-${category}`).trim();
}

export function catBg(category) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(`--c-${category}-bg`).trim();
}
