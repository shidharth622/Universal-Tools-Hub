export const actionVerbs = [
  'achieved', 'improved', 'developed', 'designed', 'managed', 'led', 'created', 'built',
  'optimized', 'increased', 'reduced', 'implemented', 'analyzed', 'coordinated', 'launched', 'delivered',
];

export const stopWords = new Set([
  'the', 'and', 'for', 'with', 'you', 'your', 'our', 'are', 'was', 'were', 'this', 'that', 'from',
  'have', 'has', 'will', 'can', 'job', 'role', 'work', 'team', 'company', 'candidate', 'must',
  'should', 'about', 'into', 'using', 'use', 'all', 'any', 'their', 'they', 'them', 'who', 'what',
  'when', 'where', 'why', 'how', 'a', 'an', 'to', 'in', 'on', 'of', 'is', 'as', 'or', 'be', 'by',
]);

export const skillKeywords = [
  'React', 'JavaScript', 'TypeScript', 'Node.js', 'HTML', 'CSS', 'SEO', 'Google Ads', 'Analytics',
  'Figma', 'Photoshop', 'Excel', 'SQL', 'Python', 'Communication', 'Leadership', 'Sales', 'CRM',
  'Content Writing', 'UI Design', 'UX Research', 'APIs', 'Git', 'MongoDB', 'PostgreSQL', 'Tableau',
  'Power BI', 'Copywriting', 'Email Marketing', 'Customer Support', 'Product Strategy',
];

export type CareerRole = {
  title: string;
  requiredSkills: string[];
  softSkills: string[];
  tools: string[];
  interviewQuestions: string[];
  portfolioProjects: string[];
  roadmap: string[];
};

export const careerRoles: CareerRole[] = [
  {
    title: 'Frontend Developer',
    requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'APIs', 'Git'],
    softSkills: ['Communication', 'Problem solving', 'Attention to detail'],
    tools: ['VS Code', 'GitHub', 'Chrome DevTools', 'Figma'],
    interviewQuestions: ['Explain React state and props.', 'How do you optimize web performance?', 'What is responsive design?'],
    portfolioProjects: ['SaaS dashboard', 'E-commerce product page', 'API-powered portfolio'],
    roadmap: ['HTML/CSS foundations', 'JavaScript DOM', 'React components', 'API projects', 'Testing and deployment'],
  },
  {
    title: 'Backend Developer',
    requiredSkills: ['Node.js', 'APIs', 'SQL', 'Authentication', 'Databases', 'Security', 'Git'],
    softSkills: ['Ownership', 'Debugging', 'Documentation'],
    tools: ['Postman', 'Docker', 'PostgreSQL', 'GitHub'],
    interviewQuestions: ['How do REST APIs work?', 'Explain authentication and authorization.', 'How do you scale a database?'],
    portfolioProjects: ['Auth API', 'Inventory backend', 'Payment webhook service'],
    roadmap: ['HTTP basics', 'Node.js APIs', 'Database modeling', 'Auth and security', 'Deployment'],
  },
  {
    title: 'Full Stack Developer',
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'SQL', 'APIs', 'Authentication', 'Git'],
    softSkills: ['Communication', 'System thinking', 'Problem solving'],
    tools: ['VS Code', 'GitHub', 'Vercel', 'Postman'],
    interviewQuestions: ['How does data flow from frontend to backend?', 'Describe a full-stack project you built.', 'How do you handle errors?'],
    portfolioProjects: ['Job board app', 'CRM mini app', 'Subscription dashboard'],
    roadmap: ['Frontend basics', 'Backend APIs', 'Databases', 'Auth', 'Full-stack deployment'],
  },
  {
    title: 'UI/UX Designer',
    requiredSkills: ['UI Design', 'UX Research', 'Wireframing', 'Prototyping', 'Design Systems', 'Figma'],
    softSkills: ['Empathy', 'Presentation', 'Collaboration'],
    tools: ['Figma', 'FigJam', 'Notion', 'Maze'],
    interviewQuestions: ['Walk me through your design process.', 'How do you validate a design?', 'How do you handle feedback?'],
    portfolioProjects: ['Mobile app redesign', 'Checkout UX case study', 'Design system starter'],
    roadmap: ['UX basics', 'Figma mastery', 'Case studies', 'Usability testing', 'Portfolio storytelling'],
  },
  {
    title: 'Digital Marketer',
    requiredSkills: ['SEO', 'Google Ads', 'Analytics', 'Email Marketing', 'Copywriting', 'Social Media'],
    softSkills: ['Creativity', 'Analysis', 'Communication'],
    tools: ['Google Analytics', 'Search Console', 'Meta Ads', 'Mailchimp'],
    interviewQuestions: ['How do you measure campaign success?', 'Explain SEO vs paid ads.', 'How do you improve conversion rate?'],
    portfolioProjects: ['SEO growth case study', 'Ad campaign plan', 'Email funnel audit'],
    roadmap: ['Marketing fundamentals', 'SEO', 'Ads', 'Analytics', 'Conversion optimization'],
  },
  {
    title: 'SEO Specialist',
    requiredSkills: ['SEO', 'Keyword Research', 'Content Strategy', 'Analytics', 'Technical SEO', 'Search Console'],
    softSkills: ['Research', 'Patience', 'Reporting'],
    tools: ['Google Search Console', 'Analytics', 'Ahrefs', 'Screaming Frog'],
    interviewQuestions: ['How do you choose keywords?', 'What is technical SEO?', 'How do you report SEO wins?'],
    portfolioProjects: ['Keyword map', 'Technical audit', 'Content refresh plan'],
    roadmap: ['On-page SEO', 'Technical SEO', 'Content clusters', 'Reporting', 'Experiments'],
  },
  {
    title: 'Data Analyst',
    requiredSkills: ['Excel', 'SQL', 'Python', 'Statistics', 'Tableau', 'Power BI'],
    softSkills: ['Analytical thinking', 'Storytelling', 'Accuracy'],
    tools: ['Excel', 'SQL', 'Power BI', 'Tableau', 'Python'],
    interviewQuestions: ['Explain a dashboard you built.', 'How do joins work in SQL?', 'How do you handle missing data?'],
    portfolioProjects: ['Sales dashboard', 'Customer churn analysis', 'Marketing funnel report'],
    roadmap: ['Excel', 'SQL', 'Statistics', 'Visualization', 'Python analytics'],
  },
  {
    title: 'Graphic Designer',
    requiredSkills: ['Photoshop', 'Illustrator', 'Typography', 'Branding', 'Layout', 'Figma'],
    softSkills: ['Creativity', 'Feedback handling', 'Consistency'],
    tools: ['Photoshop', 'Illustrator', 'Figma', 'Canva'],
    interviewQuestions: ['How do you create brand consistency?', 'Explain a design choice.', 'How do you meet deadlines?'],
    portfolioProjects: ['Brand identity kit', 'Social media campaign', 'Packaging concept'],
    roadmap: ['Design basics', 'Tool practice', 'Brand projects', 'Portfolio', 'Client briefs'],
  },
  {
    title: 'Content Writer',
    requiredSkills: ['Content Writing', 'SEO', 'Research', 'Editing', 'Copywriting'],
    softSkills: ['Curiosity', 'Clarity', 'Time management'],
    tools: ['Google Docs', 'Grammarly', 'Search Console', 'Notion'],
    interviewQuestions: ['How do you research a topic?', 'How do you write for SEO?', 'Share your editing process.'],
    portfolioProjects: ['Blog cluster', 'Landing page copy', 'Newsletter sequence'],
    roadmap: ['Writing fundamentals', 'SEO content', 'Editing', 'Portfolio', 'Niche expertise'],
  },
  {
    title: 'Video Editor',
    requiredSkills: ['Storytelling', 'Premiere Pro', 'After Effects', 'Color', 'Audio', 'Short-form editing'],
    softSkills: ['Creativity', 'Patience', 'Timing'],
    tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'CapCut'],
    interviewQuestions: ['How do you pace a video?', 'How do you handle revisions?', 'What makes a strong hook?'],
    portfolioProjects: ['YouTube intro edit', 'Reel pack', 'Brand promo video'],
    roadmap: ['Editing basics', 'Audio/color', 'Motion graphics', 'Short-form hooks', 'Portfolio'],
  },
  {
    title: 'Sales Executive',
    requiredSkills: ['Sales', 'CRM', 'Lead Generation', 'Negotiation', 'Communication'],
    softSkills: ['Confidence', 'Listening', 'Persistence'],
    tools: ['HubSpot', 'Salesforce', 'LinkedIn', 'Google Sheets'],
    interviewQuestions: ['How do you handle rejection?', 'Explain your sales process.', 'How do you qualify leads?'],
    portfolioProjects: ['Sales pitch deck', 'CRM pipeline sample', 'Lead outreach sequence'],
    roadmap: ['Sales basics', 'CRM', 'Prospecting', 'Negotiation', 'Reporting'],
  },
  {
    title: 'Customer Support',
    requiredSkills: ['Customer Support', 'Communication', 'CRM', 'Troubleshooting', 'Documentation'],
    softSkills: ['Empathy', 'Patience', 'Ownership'],
    tools: ['Zendesk', 'Freshdesk', 'Intercom', 'Google Sheets'],
    interviewQuestions: ['How do you calm an upset customer?', 'How do you prioritize tickets?', 'Explain a support win.'],
    portfolioProjects: ['Help center article set', 'Support macro library', 'Ticket analysis report'],
    roadmap: ['Support basics', 'Product knowledge', 'Ticket handling', 'Documentation', 'Metrics'],
  },
  {
    title: 'Product Manager',
    requiredSkills: ['Product Strategy', 'Analytics', 'Roadmapping', 'User Research', 'Prioritization'],
    softSkills: ['Leadership', 'Communication', 'Decision making'],
    tools: ['Jira', 'Notion', 'Figma', 'Analytics'],
    interviewQuestions: ['How do you prioritize features?', 'Describe a product metric.', 'How do you handle stakeholders?'],
    portfolioProjects: ['PRD sample', 'Roadmap case study', 'Feature teardown'],
    roadmap: ['Product basics', 'User research', 'Analytics', 'PRDs', 'Roadmaps'],
  },
  {
    title: 'HR Executive',
    requiredSkills: ['Recruiting', 'Onboarding', 'HR Operations', 'Communication', 'Excel'],
    softSkills: ['Empathy', 'Confidentiality', 'Organization'],
    tools: ['Excel', 'ATS', 'LinkedIn', 'HRMS'],
    interviewQuestions: ['How do you screen candidates?', 'How do you handle conflict?', 'What makes good onboarding?'],
    portfolioProjects: ['Hiring tracker', 'Onboarding checklist', 'Interview scorecard'],
    roadmap: ['HR basics', 'Recruiting', 'Compliance', 'HR tools', 'People analytics'],
  },
  {
    title: 'Accountant',
    requiredSkills: ['Excel', 'Accounting', 'Tax', 'Bookkeeping', 'Reporting'],
    softSkills: ['Accuracy', 'Integrity', 'Time management'],
    tools: ['Excel', 'Tally', 'QuickBooks', 'Zoho Books'],
    interviewQuestions: ['Explain balance sheet basics.', 'How do you avoid errors?', 'What accounting tools have you used?'],
    portfolioProjects: ['Expense tracker', 'Monthly report sample', 'Invoice reconciliation sheet'],
    roadmap: ['Accounting basics', 'Excel', 'Tax rules', 'Accounting software', 'Reporting'],
  },
];

export const roleNames = careerRoles.map(role => role.title);

export function findCareerRole(input: string) {
  const lower = input.toLowerCase();
  return careerRoles.find(role => role.title.toLowerCase() === lower)
    || careerRoles.find(role => lower.includes(role.title.toLowerCase()) || role.title.toLowerCase().includes(lower))
    || careerRoles[0];
}

export function extractKeywords(text: string, mode: 'skills' | 'tools' | 'action verbs' | 'all keywords' = 'all keywords') {
  const lower = text.toLowerCase();
  const skills = skillKeywords.filter(skill => lower.includes(skill.toLowerCase()));
  const verbs = actionVerbs.filter(verb => lower.includes(verb));
  if (mode === 'skills') return skills.map(keyword => ({ keyword, count: 1, type: 'skill' }));
  if (mode === 'tools') return skills.filter(skill => ['Figma', 'Photoshop', 'Excel', 'SQL', 'Python', 'React', 'Node.js'].includes(skill)).map(keyword => ({ keyword, count: 1, type: 'tool' }));
  if (mode === 'action verbs') return verbs.map(keyword => ({ keyword, count: 1, type: 'action verb' }));

  const counts = new Map<string, number>();
  lower.replace(/[^a-z0-9+#.\s-]/g, ' ').split(/\s+/).forEach(word => {
    const clean = word.trim();
    if (clean.length < 3 || stopWords.has(clean)) return;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  });
  const wordKeywords = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([keyword, count]) => ({ keyword, count, type: 'keyword' }));
  const explicitSkills = skills.map(keyword => ({ keyword, count: counts.get(keyword.toLowerCase()) || 1, type: 'skill' }));
  return [...explicitSkills, ...verbs.map(keyword => ({ keyword, count: 1, type: 'action verb' })), ...wordKeywords]
    .filter((item, index, arr) => arr.findIndex(x => x.keyword.toLowerCase() === item.keyword.toLowerCase()) === index)
    .slice(0, 40);
}

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const commonHrQuestions = [
  'Tell me about yourself.',
  'Why should we hire you?',
  'What are your strengths?',
  'What are your weaknesses?',
  'Why do you want this role?',
  'Where do you see yourself in 5 years?',
];

export const behavioralQuestions = [
  'Tell me about a time you solved a difficult problem.',
  'Describe a conflict you handled at work.',
  'Give an example of leadership.',
  'Tell me about a time you failed and what you learned.',
  'Describe a time you worked under pressure.',
];

export const careerInterestMap: Record<string, string[]> = {
  coding: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst'],
  design: ['UI/UX Designer', 'Graphic Designer', 'Frontend Developer'],
  marketing: ['Digital Marketer', 'SEO Specialist', 'Content Writer'],
  writing: ['Content Writer', 'SEO Specialist', 'Digital Marketer'],
  business: ['Product Manager', 'Sales Executive', 'HR Executive'],
  finance: ['Accountant', 'Data Analyst'],
  teaching: ['Content Writer', 'Customer Support', 'HR Executive'],
  data: ['Data Analyst', 'Product Manager', 'SEO Specialist'],
  'video editing': ['Video Editor', 'Digital Marketer', 'Content Writer'],
  sales: ['Sales Executive', 'Business Development Executive', 'Digital Marketer'],
};
