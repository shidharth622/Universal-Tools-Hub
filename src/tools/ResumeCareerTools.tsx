import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Plus, Printer, RefreshCw, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { requestAdGatedDownload } from '../utils/download';
import {
  actionVerbs,
  behavioralQuestions,
  careerInterestMap,
  careerRoles,
  commonHrQuestions,
  extractKeywords,
  findCareerRole,
  roleNames,
  safeReadStorage,
  safeWriteStorage,
  skillKeywords,
} from '../data/resumeCareerData';

type FieldMap = Record<string, string>;
type Option = { value: string; label: string };

const tones = ['formal', 'confident', 'friendly', 'short', 'fresher', 'professional', 'experienced', 'premium'];

function copyText(title: string, text: string) {
  requestAdGatedDownload({ title, action: () => navigator.clipboard.writeText(text) });
}

function downloadText(filename: string, text: string, type = 'text/plain;charset=utf-8') {
  requestAdGatedDownload({
    title: 'Download',
    action: () => {
      const blob = new Blob([text], { type });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    },
  });
}

function csvEscape(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function lines(input: string) {
  return input.split(/\n|,/).map(x => x.trim()).filter(Boolean);
}

function wordList(input: string) {
  return lines(input).flatMap(x => x.split(/\s*,\s*/)).map(x => x.trim()).filter(Boolean);
}

function fmtPct(value: number) {
  return `${Math.round(value)}%`;
}

function useSavedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => safeReadStorage(key, initial));
  useEffect(() => { safeWriteStorage(key, value); }, [key, value]);
  return [value, setValue] as const;
}

function iconButton(darkMode: boolean) {
  return `rounded-xl p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`;
}

function Button({ children, onClick, variant = 'primary', disabled = false }: { children: React.ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean }) {
  const { darkMode } = useApp();
  const styles = {
    primary: 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700',
    secondary: darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
    danger: 'bg-red-500/15 text-red-500 hover:bg-red-500/25',
  };
  return <button type="button" disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 ${styles[variant]}`}>{children}</button>;
}

function Input({ label, value, onChange, type = 'text', placeholder = '' }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  const { darkMode } = useApp();
  return (
    <label className="block space-y-1">
      <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</span>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}`} />
    </label>
  );
}

function Textarea({ label, value, onChange, rows = 5, placeholder = '' }: { label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  const { darkMode } = useApp();
  return (
    <label className="block space-y-1">
      <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</span>
      <textarea rows={rows} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`w-full resize-y rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}`} />
    </label>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: Option[] }) {
  const { darkMode } = useApp();
  return (
    <label className="block space-y-1">
      <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'}`}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  const { darkMode } = useApp();
  return <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} shadow-sm`}><h3 className={`mb-4 text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>{children}</section>;
}

function Preview({ title, text, children, onReset, html }: { title: string; text: string; children: React.ReactNode; onReset?: () => void; html?: string }) {
  const { darkMode } = useApp();
  const empty = !text.trim();
  return (
    <Panel title={title}>
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" aria-label="Copy result" onClick={() => copyText(title, text)} disabled={empty} className={iconButton(darkMode)}><Copy className="h-4 w-4" /></button>
        <button type="button" aria-label="Download text" onClick={() => downloadText(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`, text)} disabled={empty} className={iconButton(darkMode)}><Download className="h-4 w-4" /></button>
        {html && <button type="button" aria-label="Download HTML" onClick={() => downloadText(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`, html, 'text/html;charset=utf-8')} className={iconButton(darkMode)}>HTML</button>}
        <button type="button" aria-label="Print result" onClick={() => window.print()} disabled={empty} className={iconButton(darkMode)}><Printer className="h-4 w-4" /></button>
        {onReset && <button type="button" aria-label="Reset" onClick={onReset} className={iconButton(darkMode)}><RefreshCw className="h-4 w-4" /></button>}
      </div>
      {empty ? <div className={`rounded-2xl border border-dashed p-6 text-center text-sm ${darkMode ? 'border-gray-700 text-gray-400' : 'border-gray-300 text-gray-500'}`}>Enter your details to see preview.</div> : children}
    </Panel>
  );
}

function ToolShell({ title, description, children, preview, logic }: { title: string; description: string; children: React.ReactNode; preview?: React.ReactNode; logic: string }) {
  const { darkMode } = useApp();
  return (
    <div className="space-y-6">
      <div className={`rounded-3xl border p-5 sm:p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-sm`}>
        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{description}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_410px]">
        <div className="space-y-5">{children}</div>
        {preview && <div className="lg:sticky lg:top-24 lg:self-start">{preview}</div>}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Panel title="How to use"><ol className={`list-decimal space-y-2 pl-5 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}><li>Fill in the form fields.</li><li>Review the live preview.</li><li>Copy, download, print, or reset the output.</li></ol></Panel>
        <Panel title="Logic"><p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{logic}</p></Panel>
        <Panel title="FAQ"><div className={`space-y-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}><p><b>Is this free?</b><br />Yes, the tool works free in your browser.</p><p><b>Is this AI generated?</b><br />No fake AI is used. Outputs are local templates, datasets, or transparent scoring rules.</p><p><b>Is my data saved?</b><br />Only draft/tracker tools use browser localStorage.</p></div></Panel>
      </div>
    </div>
  );
}

function SimpleForm({ fields, values, setValues }: { fields: { key: string; label: string; type?: 'text' | 'textarea' | 'select'; options?: string[] }[]; values: FieldMap; setValues: React.Dispatch<React.SetStateAction<FieldMap>> }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {fields.map(field => field.type === 'textarea' ? (
        <div key={field.key} className="sm:col-span-2"><Textarea label={field.label} value={values[field.key] || ''} onChange={v => setValues({ ...values, [field.key]: v })} /></div>
      ) : field.type === 'select' ? (
        <Select key={field.key} label={field.label} value={values[field.key] || field.options?.[0] || ''} onChange={v => setValues({ ...values, [field.key]: v })} options={(field.options || []).map(v => ({ value: v, label: v }))} />
      ) : (
        <Input key={field.key} label={field.label} value={values[field.key] || ''} onChange={v => setValues({ ...values, [field.key]: v })} />
      ))}
    </div>
  );
}

const initialResume = {
  name: 'Aarav Sharma', title: 'Frontend Developer', email: 'aarav@example.com', phone: '+91 98765 43210', location: 'Ahmedabad, India', portfolio: 'aarav.dev', linkedin: 'linkedin.com/in/aarav', github: 'github.com/aarav',
  summary: 'Frontend Developer with 3 years of experience building responsive React applications, dashboards, and user-focused web interfaces.',
  skills: 'React, TypeScript, JavaScript, HTML, CSS, APIs, Git', soft: 'Communication, Problem solving, Ownership', tools: 'VS Code, GitHub, Figma',
  experience: 'Pixel Labs | Frontend Developer | Ahmedabad | 2022 - Present\n- Developed reusable React components and improved page speed by 35%\n- Built analytics dashboard used by product and marketing teams',
  education: 'B.Tech Computer Engineering | Gujarat University | Ahmedabad | 2018 - 2022 | 8.4 CGPA',
  projects: 'SaaS Dashboard | Built a responsive analytics dashboard | React, TypeScript | https://example.com',
  certifications: 'React Developer Certificate | Meta | 2023',
  languages: 'English - Professional\nHindi - Native\nGujarati - Native',
  achievements: 'Improved frontend performance by 35% across core pages',
  template: 'Modern',
};

function buildResumeText(v: FieldMap, label = 'RESUME') {
  return `${v.name || 'Your Name'}\n${v.title || 'Target Job Title'}\n${[v.email, v.phone, v.location, v.portfolio, v.linkedin, v.github].filter(Boolean).join(' | ')}\n\nSUMMARY\n${v.summary || ''}\n\nSKILLS\nTechnical: ${v.skills || ''}\nSoft: ${v.soft || ''}\nTools: ${v.tools || ''}\n\nEXPERIENCE\n${v.experience || ''}\n\nEDUCATION\n${v.education || ''}\n\nPROJECTS\n${v.projects || ''}\n\nCERTIFICATIONS\n${v.certifications || ''}\n\nLANGUAGES\n${v.languages || ''}\n\nACHIEVEMENTS\n${v.achievements || ''}\n\n${label}`;
}

function resumeHtml(text: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Resume</title><style>body{font-family:Arial,sans-serif;max-width:840px;margin:40px auto;line-height:1.45;color:#111}pre{white-space:pre-wrap}</style></head><body><pre>${text.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c] || c))}</pre></body></html>`;
}

export function ResumeBuilder() {
  const [values, setValues] = useSavedState<FieldMap>('resume_builder_draft', initialResume);
  const text = buildResumeText(values);
  const reset = () => setValues(initialResume);
  const fields = [
    ['name', 'Full name'], ['title', 'Job title'], ['email', 'Email'], ['phone', 'Phone'], ['location', 'Location'], ['portfolio', 'Website/Portfolio'], ['linkedin', 'LinkedIn URL'], ['github', 'GitHub URL'],
    ['summary', 'Professional summary', 'textarea'], ['skills', 'Technical skills'], ['soft', 'Soft skills'], ['tools', 'Tools/software'], ['experience', 'Work experience', 'textarea'], ['education', 'Education', 'textarea'], ['projects', 'Projects', 'textarea'], ['certifications', 'Certifications'], ['languages', 'Languages', 'textarea'], ['achievements', 'Achievements', 'textarea'],
    ['template', 'Resume template', 'select', ['Classic', 'Modern', 'Minimal', 'Professional']],
  ].map(([key, label, type, options]) => ({
    key: String(key),
    label: String(label),
    type: type as any,
    options: options as string[] | undefined,
  }));
  return <ToolShell title="Resume Builder" description="Create an ATS-friendly professional resume with live preview, local draft saving, TXT/HTML download, and print." logic="Template-based local resume generation. Drafts are saved in this browser only. PDF export can be added later with a PDF library."><Panel title="Resume details"><SimpleForm fields={fields} values={values} setValues={setValues} /><div className="mt-3 flex flex-wrap gap-2"><Button onClick={() => setValues({ ...values, summary: `${values.title || 'Professional'} with experience in ${values.skills || 'core skills'}, focused on delivering measurable results and business impact.` })}>Auto-generate summary</Button><Button variant="danger" onClick={() => { localStorage.removeItem('resume_builder_draft'); reset(); }}>Clear saved draft</Button></div><p className="mt-2 text-xs text-gray-500">Saved in this browser only.</p></Panel><Preview title="Resume Preview" text={text} html={resumeHtml(text)} onReset={reset}><pre className="whitespace-pre-wrap rounded-2xl bg-white p-5 text-sm text-gray-900 shadow-inner">{text}</pre></Preview></ToolShell>;
}

export function CVMaker() {
  const [values, setValues] = useSavedState<FieldMap>('cv_maker_draft', { ...initialResume, title: 'Research Assistant', research: 'Machine learning research on document classification', publications: 'A. Sharma, Document AI Review, 2024', conferences: 'Presented at Student Tech Summit 2024', awards: 'Dean Merit Award', references: 'Available on request' });
  const text = `${buildResumeText(values, 'CV')}\n\nRESEARCH EXPERIENCE\n${values.research || ''}\n\nPUBLICATIONS\n${values.publications || ''}\n\nCONFERENCES\n${values.conferences || ''}\n\nAWARDS\n${values.awards || ''}\n\nREFERENCES\n${values.references || ''}`;
  const fields = ['name', 'title', 'email', 'phone', 'location', 'summary', 'education', 'experience', 'research', 'publications', 'conferences', 'certifications', 'awards', 'skills', 'languages', 'references'].map(key => ({ key, label: key.replace(/\b\w/g, c => c.toUpperCase()), type: ['summary', 'education', 'experience', 'research', 'publications', 'conferences', 'references'].includes(key) ? 'textarea' as const : 'text' as const }));
  return <ToolShell title="CV Maker" description="Create a detailed academic or professional CV with long-form sections." logic="Template-based CV generation with localStorage draft support."><Panel title="CV details"><SimpleForm fields={fields} values={values} setValues={setValues} /><p className="mt-2 text-xs text-gray-500">Saved in this browser only.</p></Panel><Preview title="CV Preview" text={text} html={resumeHtml(text)} onReset={() => setValues({})}><pre className="whitespace-pre-wrap rounded-2xl bg-white p-5 text-sm text-gray-900">{text}</pre></Preview></ToolShell>;
}

function GeneratedTextTool({ title, description, initial, fields, generate, logic, filename }: { title: string; description: string; initial: FieldMap; fields: { key: string; label: string; type?: 'text' | 'textarea' | 'select'; options?: string[] }[]; generate: (v: FieldMap, seed: number) => string; logic: string; filename?: string }) {
  const [values, setValues] = useState<FieldMap>(initial);
  const [seed, setSeed] = useState(0);
  const text = generate(values, seed);
  return <ToolShell title={title} description={description} logic={logic}><Panel title="Inputs"><SimpleForm fields={fields} values={values} setValues={setValues} /><div className="mt-3 flex flex-wrap gap-2"><Button onClick={() => setSeed(seed + 1)}><RefreshCw className="h-4 w-4" /> Regenerate</Button><Button variant="secondary" onClick={() => downloadText(filename || `${title}.txt`, text)}>Download TXT</Button></div></Panel><Preview title={`${title} Preview`} text={text} onReset={() => setValues(initial)}><div className="whitespace-pre-wrap rounded-2xl bg-purple-500/10 p-4 text-sm">{text}</div></Preview></ToolShell>;
}

export function CoverLetterGenerator() {
  const fields = [
    { key: 'name', label: 'Candidate name' }, { key: 'role', label: 'Job role' }, { key: 'company', label: 'Company name' }, { key: 'manager', label: 'Hiring manager optional' },
    { key: 'experience', label: 'Years of experience' }, { key: 'skills', label: 'Top skills' }, { key: 'achievement', label: 'Main achievement' }, { key: 'why', label: 'Why this company', type: 'textarea' as const },
    { key: 'tone', label: 'Tone', type: 'select' as const, options: ['formal', 'confident', 'friendly', 'short', 'fresher'] }, { key: 'length', label: 'Letter length', type: 'select' as const, options: ['short', 'medium', 'detailed'] },
  ];
  return <GeneratedTextTool title="Cover Letter Generator" description="Generate professional cover letters using local templates, not fake AI." initial={{ name: 'Aarav Sharma', role: 'Frontend Developer', company: 'Acme Tech', manager: '', experience: '3 years', skills: 'React, TypeScript, UI performance', achievement: 'improved page speed by 35%', why: 'I admire your product focus and engineering culture.', tone: 'formal', length: 'medium' }} fields={fields} logic="Local cover letter templates combine role, company, skills, achievement, and tone." generate={(v, seed) => `Subject: Application for ${v.role || 'the role'} at ${v.company || 'your company'}\n\nDear ${v.manager || 'Hiring Manager'},\n\nI am writing to apply for the ${v.role || 'open'} position at ${v.company || 'your company'}. With ${v.experience || 'relevant experience'} in ${v.skills || 'key skills'}, I can contribute quickly and professionally.\n\nIn my recent work, I ${v.achievement || 'delivered measurable results'}${seed % 2 ? ' while collaborating closely with cross-functional teams' : ''}. ${v.why || 'I am excited about this opportunity because it aligns with my career goals.'}\n\nThank you for considering my application. I would welcome the opportunity to discuss how I can help your team.\n\nSincerely,\n${v.name || 'Your Name'}`} />;
}

function scoreAts(resume: string, title: string, jd: string, manual: string) {
  const lower = resume.toLowerCase();
  const hasEmail = /\S+@\S+\.\S+/.test(resume);
  const hasPhone = /(\+?\d[\d\s-]{8,})/.test(resume);
  const sections = {
    summary: /summary|objective|profile/.test(lower),
    experience: /experience|employment|work history/.test(lower),
    education: /education|degree|university|college/.test(lower),
    skills: /skills|technical skills|core skills/.test(lower),
    projects: /projects/.test(lower),
    certifications: /certifications|certificate/.test(lower),
  };
  const verbs = actionVerbs.filter(v => lower.includes(v));
  const jdKeywords = [...extractKeywords(`${jd} ${manual}`, 'all keywords')].map(k => k.keyword.toLowerCase()).slice(0, 25);
  const matched = jdKeywords.filter(k => lower.includes(k));
  const missing = jdKeywords.filter(k => !lower.includes(k));
  let score = 0;
  if (hasEmail || hasPhone) score += 10;
  if (sections.summary) score += 10;
  if (sections.experience) score += 15;
  if (sections.education) score += 10;
  if (sections.skills) score += 15;
  if (verbs.length >= 3) score += 10;
  if (title && lower.includes(title.toLowerCase())) score += 10;
  score += jdKeywords.length ? Math.round((matched.length / jdKeywords.length) * 15) : 0;
  if (!/[│•◆■]{3,}|<table|img/i.test(resume)) score += 5;
  const warnings = [!hasEmail && 'Missing email', !hasPhone && 'Missing phone', resume.length < 700 && 'Resume may be too short', resume.length > 9000 && 'Resume may be too long', verbs.length < 3 && 'Add more action verbs', !/\d+%|\d+x|\$\d+|\d+\+/.test(resume) && 'Add measurable achievements'].filter(Boolean) as string[];
  return { score: Math.min(score, 100), hasEmail, hasPhone, sections, verbs, matched, missing, warnings };
}

export function ATSResumeChecker() {
  const [v, setV] = useState({ resume: buildResumeText(initialResume), title: 'Frontend Developer', jd: 'React TypeScript APIs performance communication Git', keywords: 'React, TypeScript, APIs, Git' });
  const report = scoreAts(v.resume, v.title, v.jd, v.keywords);
  const badge = report.score >= 80 ? 'Excellent' : report.score >= 60 ? 'Good' : report.score >= 40 ? 'Needs improvement' : 'Poor';
  const text = `ATS Score: ${report.score}/100 (${badge})\nMatched: ${report.matched.join(', ')}\nMissing: ${report.missing.join(', ')}\nWarnings: ${report.warnings.join(', ')}\nDisclaimer: This is a rule-based resume checker and not an official ATS system.`;
  return <ToolShell title="ATS Resume Checker" description="Check resume completeness, ATS-friendly sections, action verbs, formatting, and keyword match." logic="Transparent rule-based scoring out of 100 using contact info, sections, action verbs, title match, keyword match, and formatting warnings."><Panel title="ATS inputs"><Textarea label="Resume text" value={v.resume} onChange={resume => setV({ ...v, resume })} rows={9} /><Input label="Target job title" value={v.title} onChange={title => setV({ ...v, title })} /><Textarea label="Job description optional" value={v.jd} onChange={jd => setV({ ...v, jd })} /><Input label="Target keywords optional" value={v.keywords} onChange={keywords => setV({ ...v, keywords })} /></Panel><Preview title="ATS Report Preview" text={text} onReset={() => setV({ resume: '', title: '', jd: '', keywords: '' })}><div className="space-y-4"><div className="text-4xl font-black text-purple-500">{report.score}/100</div><div className="h-3 rounded-full bg-gray-200"><div className="h-3 rounded-full bg-gradient-to-r from-purple-600 to-blue-600" style={{ width: `${report.score}%` }} /></div><b>{badge}</b><p className="text-sm">Matched: {report.matched.join(', ') || 'None'}</p><p className="text-sm">Missing: {report.missing.join(', ') || 'None'}</p><ul className="list-disc pl-5 text-sm">{report.warnings.map(w => <li key={w}>{w}</li>)}</ul><p className="text-xs text-gray-500">This is a rule-based resume checker and not an official ATS system. Use it as a guide.</p></div></Preview></ToolShell>;
}

export function ResumeSummaryGenerator() {
  return <GeneratedTextTool title="Resume Summary Generator" description="Generate five resume summary options from local templates." initial={{ role: 'Frontend Developer', exp: '3 years', industry: 'SaaS', skills: 'React, TypeScript, performance', achievement: 'improved page speed by 35%', goal: 'build scalable user interfaces', tone: 'professional' }} fields={[{ key: 'role', label: 'Job title' }, { key: 'exp', label: 'Years of experience' }, { key: 'industry', label: 'Industry' }, { key: 'skills', label: 'Top skills' }, { key: 'achievement', label: 'Main achievement' }, { key: 'goal', label: 'Career goal' }, { key: 'tone', label: 'Tone', type: 'select', options: ['professional', 'fresher', 'experienced', 'leadership', 'technical', 'creative'] }]} logic="Local profile-summary templates generate variations." generate={v => Array.from({ length: 5 }, (_, i) => `${i + 1}. ${v.tone || 'Professional'} ${v.role || 'professional'} with ${v.exp || 'relevant experience'} in ${v.industry || 'the industry'}, skilled in ${v.skills || 'core skills'}. Known for ${v.achievement || 'delivering measurable results'} and seeking to ${v.goal || 'create business impact'}.`).join('\n\n')} />;
}

export function ResumeBulletPointGenerator() {
  return <GeneratedTextTool title="Resume Bullet Point Generator" description="Turn simple responsibilities into stronger action-led resume bullets." initial={{ role: 'Frontend Developer', task: 'built reusable UI components', impact: 'reduced development time', metric: '30%', skill: 'React', tone: 'achievement-focused' }} fields={[{ key: 'role', label: 'Job role' }, { key: 'task', label: 'Task/responsibility' }, { key: 'impact', label: 'Impact/result optional' }, { key: 'metric', label: 'Metric optional' }, { key: 'skill', label: 'Skill used optional' }, { key: 'tone', label: 'Tone', type: 'select', options: ['professional', 'action-oriented', 'achievement-focused', 'fresher'] }]} logic="Action-verb templates combine task, skill, metric, and impact." generate={v => [`Developed ${v.task} using ${v.skill}, resulting in ${v.impact} by ${v.metric}.`, `Managed ${v.task} to improve ${v.metric || 'team efficiency'}.`, `Created ${v.task} for ${v.role}, helping ${v.impact}.`, `Optimized ${v.task} with ${v.skill}, achieving ${v.metric || 'measurable'} improvement.`, `Implemented ${v.task} and delivered ${v.impact || 'better workflow outcomes'}.`].join('\n')} />;
}

export function LinkedInHeadlineGenerator() {
  return <GeneratedTextTool title="LinkedIn Headline Generator" description="Generate professional LinkedIn headline options with character counts." initial={{ role: 'Frontend Developer', skills: 'React, TypeScript, UX', industry: 'SaaS', level: 'experienced', goal: 'job search', tone: 'recruiter-friendly' }} fields={[{ key: 'role', label: 'Job title' }, { key: 'skills', label: 'Skills' }, { key: 'industry', label: 'Industry' }, { key: 'level', label: 'Experience level', type: 'select', options: ['student', 'fresher', 'experienced', 'freelancer', 'founder'] }, { key: 'goal', label: 'Goal', type: 'select', options: ['job search', 'freelance clients', 'personal branding', 'networking'] }, { key: 'tone', label: 'Tone', type: 'select', options: ['simple', 'premium', 'bold', 'recruiter-friendly'] }]} logic="Local headline templates create recruiter-friendly variations." generate={v => Array.from({ length: 10 }, (_, i) => { const s = [`${v.role} | ${v.skills} | ${v.industry}`, `${v.level} ${v.role} helping teams build better ${v.industry} products`, `${v.role} focused on ${v.skills} | Open to ${v.goal}`, `${v.tone} ${v.role} | ${v.skills}`][i % 4]; return `${i + 1}. ${s} (${s.length} chars)`; }).join('\n')} />;
}

export function LinkedInAboutGenerator() {
  return <GeneratedTextTool title="LinkedIn About Generator" description="Generate an editable LinkedIn About section from local templates." initial={{ name: 'Aarav', profession: 'Frontend Developer', exp: '3 years', skills: 'React, TypeScript, performance', achievements: 'improved page speed by 35%', services: 'web apps and dashboards', goal: 'join a product-focused team', cta: 'Let’s connect.', tone: 'professional' }} fields={[{ key: 'name', label: 'Name optional' }, { key: 'profession', label: 'Profession' }, { key: 'exp', label: 'Experience' }, { key: 'skills', label: 'Skills' }, { key: 'achievements', label: 'Achievements' }, { key: 'services', label: 'Services/interest' }, { key: 'goal', label: 'Career goal' }, { key: 'cta', label: 'Contact CTA' }, { key: 'tone', label: 'Tone', type: 'select', options: ['professional', 'storytelling', 'confident', 'short', 'freelancer'] }]} logic="Template-based LinkedIn profile copy." generate={v => `${v.name ? `Hi, I’m ${v.name}.\n\n` : ''}I’m a ${v.profession} with ${v.exp} of experience in ${v.skills}. I enjoy working on ${v.services} and turning complex problems into clear, useful outcomes.\n\nA recent highlight: ${v.achievements}.\n\nI’m currently focused on ${v.goal}.\n\n${v.cta}\n\nCharacter count: ${(`${v.profession}${v.skills}${v.achievements}`).length}`} />;
}

export function JobDescriptionGenerator() {
  return <GeneratedTextTool title="Job Description Generator" description="Create a structured professional job description for hiring." initial={{ role: 'Frontend Developer', company: 'Acme Tech', location: 'Remote', type: 'full-time', level: 'Mid-level', responsibilities: 'Build UI components, improve performance, collaborate with design', required: 'React, TypeScript, HTML, CSS, APIs', preferred: 'Testing, accessibility', salary: '₹8-12 LPA', benefits: 'Flexible work, learning budget', apply: 'jobs@example.com' }} fields={[{ key: 'role', label: 'Job title' }, { key: 'company', label: 'Company name' }, { key: 'location', label: 'Location/remote' }, { key: 'type', label: 'Employment type', type: 'select', options: ['full-time', 'part-time', 'internship', 'contract', 'freelance'] }, { key: 'level', label: 'Experience level' }, { key: 'responsibilities', label: 'Responsibilities', type: 'textarea' }, { key: 'required', label: 'Required skills' }, { key: 'preferred', label: 'Preferred skills' }, { key: 'salary', label: 'Salary range optional' }, { key: 'benefits', label: 'Benefits optional' }, { key: 'apply', label: 'Application email/link' }]} logic="Structured JD template with role, responsibilities, requirements, benefits, and application details." generate={v => `${v.role} - ${v.company}\nLocation: ${v.location} | Type: ${v.type} | Level: ${v.level}\n\nAbout ${v.company}\nWe are hiring a ${v.role} to help us build high-quality work with ownership and collaboration.\n\nResponsibilities\n${lines(v.responsibilities).map(x => `- ${x}`).join('\n')}\n\nRequirements\n${lines(v.required).map(x => `- ${x}`).join('\n')}\n\nNice to have\n${lines(v.preferred).map(x => `- ${x}`).join('\n')}\n\nBenefits\n${v.benefits || 'Competitive benefits'}\n\nSalary\n${v.salary || 'As per experience'}\n\nHow to apply\n${v.apply}`} />;
}

export function InterviewQuestionsGenerator() {
  const [v, setV] = useState({ role: 'Frontend Developer', level: 'mid-level', type: 'mixed', count: '10' });
  const role = findCareerRole(v.role);
  const questions = [...(v.type === 'HR' || v.type === 'mixed' ? commonHrQuestions : []), ...(v.type === 'behavioral' || v.type === 'mixed' ? behavioralQuestions : []), ...(v.type === 'technical' || v.type === 'mixed' ? role.interviewQuestions : []), ...(v.type === 'situational' ? [`How would you handle a high-priority issue as a ${v.role}?`, `What would you do if project requirements changed suddenly?`] : [])].slice(0, Number(v.count));
  const text = questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
  return <ToolShell title="Interview Questions Generator" description="Generate role-based interview questions from local datasets." logic="Combines HR, behavioral, situational, and role-specific technical question datasets."><Panel title="Question settings"><SimpleForm fields={[{ key: 'role', label: 'Job role' }, { key: 'level', label: 'Experience level', type: 'select', options: ['fresher', 'junior', 'mid-level', 'senior'] }, { key: 'type', label: 'Question type', type: 'select', options: ['HR', 'technical', 'behavioral', 'situational', 'mixed'] }, { key: 'count', label: 'Number of questions', type: 'select', options: ['5', '10', '15', '20'] }]} values={v} setValues={value => setV(value as typeof v)} /></Panel><Preview title="Interview Questions Preview" text={text} onReset={() => setV({ role: '', level: 'fresher', type: 'mixed', count: '10' })}><ol className="list-decimal space-y-2 pl-5 text-sm">{questions.map(q => <li key={q}>{q}</li>)}</ol><p className="mt-4 text-sm text-purple-500">Tip: prepare examples with context, action, and measurable result.</p></Preview></ToolShell>;
}

export function InterviewAnswerGenerator() {
  return <GeneratedTextTool title="Interview Answer Generator" description="Generate structured answers for common interview questions." initial={{ question: 'Tell me about yourself', role: 'Frontend Developer', level: 'experienced', achievement: 'improved page speed by 35%', tone: 'confident', style: 'STAR method' }} fields={[{ key: 'question', label: 'Question' }, { key: 'role', label: 'Job role' }, { key: 'level', label: 'Experience level' }, { key: 'achievement', label: 'Personal details/achievement' }, { key: 'tone', label: 'Tone', type: 'select', options: ['confident', 'humble', 'fresher', 'experienced'] }, { key: 'style', label: 'Answer style', type: 'select', options: ['short', 'STAR method', 'detailed'] }]} logic="Local interview answer templates, including STAR structure." generate={v => v.style === 'STAR method' ? `Situation: In my previous ${v.role} work, I faced a challenge related to product delivery.\nTask: My responsibility was to improve the outcome while keeping quality high.\nAction: I used my technical and communication skills to identify the issue, coordinate with stakeholders, and implement a practical fix.\nResult: ${v.achievement || 'The result was measurable improvement and stronger team delivery.'}` : `I am a ${v.level} ${v.role}. My strengths are practical execution, communication, and learning quickly. One achievement I am proud of is that I ${v.achievement}. I believe this role is a strong match because it allows me to apply those strengths and keep growing.`} />;
}

export function SalaryNegotiationScriptGenerator() {
  return <GeneratedTextTool title="Salary Negotiation Script Generator" description="Create professional salary negotiation emails, messages, or call scripts." initial={{ name: 'Aarav', role: 'Frontend Developer', company: 'Acme Tech', offered: '₹8 LPA', expected: '₹10 LPA', exp: '3 years', achievements: 'improved frontend performance by 35%', tone: 'polite', type: 'email' }} fields={[{ key: 'name', label: 'Candidate name' }, { key: 'role', label: 'Job role' }, { key: 'company', label: 'Company name' }, { key: 'offered', label: 'Offered salary' }, { key: 'expected', label: 'Expected salary' }, { key: 'exp', label: 'Experience' }, { key: 'achievements', label: 'Key achievements' }, { key: 'tone', label: 'Tone', type: 'select', options: ['polite', 'confident', 'formal', 'short'] }, { key: 'type', label: 'Message type', type: 'select', options: ['email', 'WhatsApp/message', 'call script'] }]} logic="Negotiation templates use offer, expectation, achievements, and tone." generate={v => `Subject: Compensation Discussion for ${v.role}\n\nDear ${v.company} Team,\n\nThank you for offering me the ${v.role} position. I am excited about the opportunity to contribute to ${v.company}.\n\nBased on my ${v.exp} of experience and results such as ${v.achievements}, I was hoping we could consider a compensation closer to ${v.expected}. The current offer is ${v.offered}, and I would appreciate your flexibility in reviewing it.\n\nI remain very interested in the role and look forward to finding a mutually suitable package.\n\nRegards,\n${v.name}\n\nTip: negotiate with evidence, flexibility, and respect.`} />;
}

export function ResignationLetterGenerator() {
  return <GeneratedTextTool title="Resignation Letter Generator" description="Generate a professional resignation letter." initial={{ name: 'Aarav Sharma', company: 'Acme Tech', manager: 'Ms. Patel', role: 'Frontend Developer', last: '30 June 2026', notice: '30 days', reason: 'personal career growth', tone: 'thankful' }} fields={[{ key: 'name', label: 'Employee name' }, { key: 'company', label: 'Company name' }, { key: 'manager', label: 'Manager name' }, { key: 'role', label: 'Job title' }, { key: 'last', label: 'Last working day' }, { key: 'notice', label: 'Notice period' }, { key: 'reason', label: 'Reason optional' }, { key: 'tone', label: 'Tone', type: 'select', options: ['formal', 'thankful', 'short', 'detailed'] }]} logic="Professional resignation letter templates." generate={v => `Subject: Resignation from ${v.role}\n\nDear ${v.manager},\n\nPlease accept this letter as formal notice of my resignation from my position as ${v.role} at ${v.company}. My last working day will be ${v.last}, in line with my ${v.notice} notice period.\n\nI am grateful for the opportunities, learning, and support I have received during my time here. ${v.reason ? `I am moving on due to ${v.reason}.` : ''}\n\nI will do my best to ensure a smooth handover before my departure.\n\nSincerely,\n${v.name}`} />;
}

export function JobApplicationEmailGenerator() {
  return <GeneratedTextTool title="Job Application Email Generator" description="Generate a professional job application email with subject and body." initial={{ name: 'Aarav Sharma', role: 'Frontend Developer', company: 'Acme Tech', recruiter: '', exp: '3 years', skills: 'React, TypeScript, APIs', attached: 'yes', portfolio: 'https://aarav.dev', tone: 'formal' }} fields={[{ key: 'name', label: 'Candidate name' }, { key: 'role', label: 'Job title' }, { key: 'company', label: 'Company name' }, { key: 'recruiter', label: 'Recruiter name optional' }, { key: 'exp', label: 'Experience' }, { key: 'skills', label: 'Skills' }, { key: 'attached', label: 'Resume attached yes/no', type: 'select', options: ['yes', 'no'] }, { key: 'portfolio', label: 'Portfolio link optional' }, { key: 'tone', label: 'Tone', type: 'select', options: ['formal', 'short', 'fresher', 'experienced'] }]} logic="Job application email template." generate={v => `Subject: Application for ${v.role} - ${v.name}\n\nDear ${v.recruiter || 'Hiring Team'},\n\nI am applying for the ${v.role} position at ${v.company}. I have ${v.exp} of experience and skills in ${v.skills}.\n\n${v.portfolio ? `Portfolio: ${v.portfolio}\n` : ''}${v.attached === 'yes' ? 'I have attached my resume for your review.' : 'I can share my resume upon request.'}\n\nThank you for your time. I look forward to hearing from you.\n\nRegards,\n${v.name}`} />;
}

export function CareerPathFinder() {
  const [v, setV] = useState({ interests: 'coding, design', skills: 'HTML, CSS, JavaScript', education: 'Graduate', style: 'remote', goal: 'high salary' });
  const interests = wordList(v.interests.toLowerCase());
  const mapped = interests.flatMap(i => careerInterestMap[i] || []);
  const suggestions = Array.from(new Set(mapped.length ? mapped : roleNames)).slice(0, 5).map(findCareerRole);
  const text = suggestions.map(r => `${r.title}\nWhy matched: aligns with ${v.interests} and ${v.skills}\nRequired: ${r.requiredSkills.join(', ')}\nRoadmap: ${r.roadmap.join(' > ')}\nProjects: ${r.portfolioProjects.join(', ')}`).join('\n\n');
  return <ToolShell title="Career Path Finder" description="Suggest career paths from interests, skills, education, work style, and goals." logic="Local interest-to-career mapping plus role datasets."><Panel title="Career inputs"><SimpleForm fields={[{ key: 'interests', label: 'Interests' }, { key: 'skills', label: 'Current skills' }, { key: 'education', label: 'Education level' }, { key: 'style', label: 'Preferred work style', type: 'select', options: ['remote', 'office', 'freelance', 'business'] }, { key: 'goal', label: 'Goal', type: 'select', options: ['high salary', 'creative work', 'stable job', 'startup/business', 'quick earning'] }]} values={v} setValues={value => setV(value as typeof v)} /></Panel><Preview title="Career Path Preview" text={text} onReset={() => setV({ interests: '', skills: '', education: '', style: 'remote', goal: 'high salary' })}><div className="space-y-3">{suggestions.map(r => <div key={r.title} className="rounded-2xl bg-purple-500/10 p-3"><b>{r.title}</b><p className="text-sm">Required skills: {r.requiredSkills.join(', ')}</p><p className="text-sm">Beginner roadmap: {r.roadmap.join(' > ')}</p></div>)}</div></Preview></ToolShell>;
}

export function SkillGapAnalyzer() {
  const [v, setV] = useState({ role: 'Frontend Developer', current: 'HTML, CSS, JavaScript, React', jd: '', level: 'junior' });
  const role = findCareerRole(v.role);
  const current = wordList(v.current).map(x => x.toLowerCase());
  const jdSkills = extractKeywords(v.jd, 'skills').map(x => x.keyword);
  const required = Array.from(new Set([...role.requiredSkills, ...jdSkills]));
  const matched = required.filter(s => current.includes(s.toLowerCase()));
  const missing = required.filter(s => !current.includes(s.toLowerCase()));
  const pct = required.length ? matched.length / required.length * 100 : 0;
  const text = `Skill match: ${fmtPct(pct)}\nMatching: ${matched.join(', ')}\nMissing: ${missing.join(', ')}\nRoadmap: ${role.roadmap.join(' > ')}\nSuggested projects: ${role.portfolioProjects.join(', ')}`;
  return <ToolShell title="Skill Gap Analyzer" description="Compare current skills with target role and optional job description." logic="Compares current skills against local role skills plus parsed job-description skill keywords."><Panel title="Skill inputs"><SimpleForm fields={[{ key: 'role', label: 'Target job role' }, { key: 'current', label: 'Current skills' }, { key: 'jd', label: 'Target job description optional', type: 'textarea' }, { key: 'level', label: 'Experience level', type: 'select', options: ['fresher', 'junior', 'mid-level', 'senior'] }]} values={v} setValues={value => setV(value as typeof v)} /></Panel><Preview title="Skill Gap Preview" text={text} onReset={() => setV({ role: '', current: '', jd: '', level: 'junior' })}><div className="space-y-4"><div className="text-4xl font-black text-purple-500">{fmtPct(pct)}</div><div className="h-3 rounded-full bg-gray-200"><div className="h-3 rounded-full bg-gradient-to-r from-purple-600 to-blue-600" style={{ width: `${pct}%` }} /></div><p>Matching: {matched.join(', ') || 'None'}</p><p>Missing: {missing.join(', ') || 'None'}</p><p>Projects: {role.portfolioProjects.join(', ')}</p></div></Preview></ToolShell>;
}

export function PortfolioProjectIdeaGenerator() {
  const [v, setV] = useState({ field: 'web developer', level: 'beginner', goal: 'job' });
  const role = findCareerRole(v.field.includes('web') ? 'Frontend Developer' : v.field.includes('data') ? 'Data Analyst' : v.field.includes('design') ? 'UI/UX Designer' : v.field.includes('marketing') ? 'Digital Marketer' : v.field.includes('writer') ? 'Content Writer' : 'Frontend Developer');
  const ideas = Array.from({ length: 10 }, (_, i) => `${i + 1}. ${role.portfolioProjects[i % role.portfolioProjects.length]} for ${v.goal} (${v.level}) - show problem, process, tools, and measurable result.`);
  return <ToolShell title="Portfolio Project Idea Generator" description="Generate career-focused portfolio project ideas from local role data." logic="Uses local role portfolio project datasets and adapts them by level and goal."><Panel title="Project preferences"><SimpleForm fields={[{ key: 'field', label: 'Career field', type: 'select', options: ['web developer', 'app developer', 'UI/UX designer', 'digital marketer', 'data analyst', 'content writer', 'graphic designer', 'video editor'] }, { key: 'level', label: 'Skill level', type: 'select', options: ['beginner', 'intermediate', 'advanced'] }, { key: 'goal', label: 'Goal', type: 'select', options: ['job', 'freelance', 'internship', 'startup'] }]} values={v} setValues={value => setV(value as typeof v)} /></Panel><Preview title="Portfolio Ideas Preview" text={ideas.join('\n')} onReset={() => setV({ field: 'web developer', level: 'beginner', goal: 'job' })}><ol className="list-decimal space-y-2 pl-5 text-sm">{ideas.map(i => <li key={i}>{i.replace(/^\d+\.\s*/, '')}</li>)}</ol></Preview></ToolShell>;
}

export function FreelanceProfileGenerator() {
  return <GeneratedTextTool title="Freelance Profile Generator" description="Generate Fiverr, Upwork, Freelancer, or LinkedIn profile copy." initial={{ service: 'React website development', level: 'intermediate', platform: 'Upwork', client: 'startup founders', services: 'landing pages, dashboards, bug fixes', tone: 'professional' }} fields={[{ key: 'service', label: 'Skill/service' }, { key: 'level', label: 'Experience level' }, { key: 'platform', label: 'Platform', type: 'select', options: ['Fiverr', 'Upwork', 'Freelancer', 'LinkedIn'] }, { key: 'client', label: 'Target client' }, { key: 'services', label: 'Services offered' }, { key: 'tone', label: 'Tone', type: 'select', options: ['professional', 'friendly', 'premium', 'beginner'] }]} logic="Freelance profile templates create title, bio, skills, packages, gig ideas, and CTA." generate={v => `Profile title\n${v.service} Specialist for ${v.client}\n\nBio\nI help ${v.client} with ${v.services}. As a ${v.level} freelancer, I focus on clear communication, reliable delivery, and practical business outcomes.\n\nSkills\n${v.service}, communication, project delivery, client support\n\nService packages\nBasic: Small task or audit\nStandard: Complete ${v.service} project\nPremium: Strategy + execution + support\n\nGig title ideas\n- I will deliver professional ${v.service}\n- I will help ${v.client} improve results with ${v.service}\n\nCTA\nMessage me to discuss your project.`} />;
}

type JobApp = { id: number; company: string; role: string; link: string; date: string; status: string; contact: string; notes: string; interview: string; salary: string };

export function JobTracker() {
  const [items, setItems] = useSavedState<JobApp[]>('career_job_tracker', []);
  const [form, setForm] = useState<JobApp>({ id: 0, company: '', role: '', link: '', date: new Date().toISOString().slice(0, 10), status: 'applied', contact: '', notes: '', interview: '', salary: '' });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const visible = items.filter(i => (filter === 'all' || i.status === filter) && `${i.company} ${i.role}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date));
  const stats = ['applied', 'interview', 'offer', 'rejected'].map(status => `${status}: ${items.filter(i => i.status === status).length}`).join(' | ');
  const csv = ['Company,Role,Link,Applied Date,Status,Contact,Notes,Interview Date,Salary', ...items.map(i => [i.company, i.role, i.link, i.date, i.status, i.contact, i.notes, i.interview, i.salary].map(csvEscape).join(','))].join('\n');
  return <ToolShell title="Job Tracker" description="Track job applications locally in your browser with stats, filters, edit/delete, and CSV export." logic="Uses localStorage only. No backend required. Data is saved in this browser only."><Panel title="Add application"><SimpleForm fields={[{ key: 'company', label: 'Company name' }, { key: 'role', label: 'Job role' }, { key: 'link', label: 'Job link' }, { key: 'date', label: 'Applied date' }, { key: 'status', label: 'Status', type: 'select', options: ['saved', 'applied', 'interview', 'offer', 'rejected', 'accepted'] }, { key: 'contact', label: 'Recruiter/contact' }, { key: 'notes', label: 'Notes', type: 'textarea' }, { key: 'interview', label: 'Interview date optional' }, { key: 'salary', label: 'Salary range optional' }]} values={form as unknown as FieldMap} setValues={v => setForm(v as unknown as JobApp)} /><div className="mt-3 flex flex-wrap gap-2"><Button onClick={() => { if (form.company && form.role) { setItems([...items, { ...form, id: Date.now() }]); setForm({ ...form, id: 0, company: '', role: '', notes: '' }); } }}><Plus className="h-4 w-4" /> Add application</Button><Button variant="secondary" onClick={() => downloadText('job-tracker.csv', csv, 'text/csv;charset=utf-8')}>Export CSV</Button><Button variant="danger" onClick={() => setItems([])}>Clear all</Button></div><p className="mt-2 text-xs text-gray-500">Data is saved in this browser only.</p></Panel><Panel title="Search & filter"><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Input label="Search company/role" value={search} onChange={setSearch} /><Select label="Filter status" value={filter} onChange={setFilter} options={['all', 'saved', 'applied', 'interview', 'offer', 'rejected', 'accepted'].map(v => ({ value: v, label: v }))} /></div></Panel><Preview title="Job Tracker Preview" text={`${items.length} total applications\n${stats}`} onReset={() => setItems([])}><div className="space-y-3"><b>Total: {items.length} | {stats}</b>{visible.map(i => <div key={i.id} className="rounded-2xl bg-purple-500/10 p-3 text-sm"><div className="flex justify-between gap-2"><b>{i.company} - {i.role}</b><button aria-label="Delete application" onClick={() => setItems(items.filter(x => x.id !== i.id))}><Trash2 className="h-4 w-4 text-red-500" /></button></div><p>{i.status} · {i.date} · {i.salary}</p><p>{i.notes}</p></div>)}</div></Preview></ToolShell>;
}

export function ResumeKeywordExtractor() {
  const [v, setV] = useState({ text: 'We need a React TypeScript developer with APIs, Git, communication, and performance optimization experience.', type: 'all keywords' });
  const keywords = extractKeywords(v.text, v.type as any);
  const text = keywords.map(k => `${k.keyword}: ${k.count} (${k.type})`).join('\n');
  return <ToolShell title="Resume Keyword Extractor" description="Extract important skills, tools, action verbs, and keywords from resume or job description text." logic="Removes stop words, counts repeated words, and detects local skill/tool/action-verb keywords."><Panel title="Keyword input"><Textarea label="Resume or job description text" value={v.text} onChange={text => setV({ ...v, text })} /><Select label="Keyword type" value={v.type} onChange={type => setV({ ...v, type })} options={['skills', 'tools', 'action verbs', 'all keywords'].map(x => ({ value: x, label: x }))} /></Panel><Preview title="Keyword Extractor Preview" text={text} onReset={() => setV({ text: '', type: 'all keywords' })}><div className="flex flex-wrap gap-2">{keywords.map(k => <span key={`${k.keyword}-${k.type}`} className="rounded-full bg-purple-500/15 px-3 py-1 text-sm text-purple-500">{k.keyword} · {k.count}</span>)}</div></Preview></ToolShell>;
}

export function ATSKeywordMatchChecker() {
  const [v, setV] = useState({ resume: buildResumeText(initialResume), jd: 'React TypeScript APIs Git performance communication' });
  const r = extractKeywords(v.resume).map(k => k.keyword.toLowerCase());
  const j = extractKeywords(v.jd).map(k => k.keyword.toLowerCase()).slice(0, 30);
  const matched = j.filter(k => r.includes(k));
  const missing = j.filter(k => !r.includes(k));
  const pct = j.length ? matched.length / j.length * 100 : 0;
  const text = `Keyword match: ${fmtPct(pct)}\nMatched: ${matched.join(', ')}\nMissing: ${missing.join(', ')}`;
  return <ToolShell title="ATS Keyword Match Checker" description="Compare resume keywords with job-description keywords." logic="Extracts keywords from both texts and calculates match percentage."><Panel title="Texts to compare"><Textarea label="Resume text" value={v.resume} onChange={resume => setV({ ...v, resume })} rows={7} /><Textarea label="Job description text" value={v.jd} onChange={jd => setV({ ...v, jd })} rows={7} /></Panel><Preview title="ATS Keyword Match Preview" text={text} onReset={() => setV({ resume: '', jd: '' })}><div className="space-y-3"><div className="text-4xl font-black text-purple-500">{fmtPct(pct)}</div><p>Matched: {matched.join(', ') || 'None'}</p><p>Missing: {missing.join(', ') || 'None'}</p></div></Preview></ToolShell>;
}

export function ProfessionalBioGenerator() {
  return <GeneratedTextTool title="Professional Bio Generator" description="Generate short, medium, and long professional bios." initial={{ name: 'Aarav Sharma', profession: 'Frontend Developer', exp: '3 years', skills: 'React, TypeScript, UX-focused interfaces', achievement: 'improved page performance by 35%', use: 'LinkedIn', tone: 'friendly' }} fields={[{ key: 'name', label: 'Name' }, { key: 'profession', label: 'Profession' }, { key: 'exp', label: 'Experience' }, { key: 'skills', label: 'Skills' }, { key: 'achievement', label: 'Achievement' }, { key: 'use', label: 'Target use', type: 'select', options: ['LinkedIn', 'portfolio', 'website', 'speaker profile', 'short social bio'] }, { key: 'tone', label: 'Tone', type: 'select', options: ['formal', 'friendly', 'premium', 'creative'] }]} logic="Bio templates generate short, medium, and long versions." generate={v => `Short bio\n${v.name} is a ${v.profession} skilled in ${v.skills}.\n\nMedium bio\n${v.name} is a ${v.profession} with ${v.exp} of experience in ${v.skills}. A recent highlight includes ${v.achievement}.\n\nLong bio\n${v.name} is a ${v.tone} ${v.profession} with ${v.exp} of experience helping teams deliver better outcomes through ${v.skills}. Known for ${v.achievement}, ${v.name.split(' ')[0]} brings a practical, user-focused approach to every project. This bio is optimized for ${v.use}.`} />;
}

export function InternshipApplicationGenerator() {
  return <GeneratedTextTool title="Internship Application Generator" description="Generate internship application email and short cover letter." initial={{ name: 'Riya Patel', degree: 'BBA', college: 'Gujarat University', role: 'Marketing Intern', company: 'Acme Tech', skills: 'content writing, social media, research', projects: 'college campaign project', availability: 'June to August', tone: 'confident' }} fields={[{ key: 'name', label: 'Student name' }, { key: 'degree', label: 'Course/degree' }, { key: 'college', label: 'College' }, { key: 'role', label: 'Internship role' }, { key: 'company', label: 'Company name' }, { key: 'skills', label: 'Skills' }, { key: 'projects', label: 'Projects' }, { key: 'availability', label: 'Availability' }, { key: 'tone', label: 'Tone', type: 'select', options: ['formal', 'fresher', 'confident'] }]} logic="Student/fresher internship templates." generate={v => `Subject: Internship Application for ${v.role} - ${v.name}\n\nDear Hiring Team,\n\nI am ${v.name}, currently pursuing ${v.degree} at ${v.college}. I am applying for the ${v.role} internship at ${v.company}.\n\nI have skills in ${v.skills} and have worked on ${v.projects}. I am available ${v.availability} and would be grateful for the chance to contribute and learn with your team.\n\nShort cover letter\nI am excited about this internship because it matches my skills and career interests. I am ready to work hard, learn quickly, and support real projects.\n\nRegards,\n${v.name}`} />;
}

export function PromotionRequestLetterGenerator() {
  return <GeneratedTextTool title="Promotion Request Letter Generator" description="Generate a professional promotion request letter." initial={{ name: 'Aarav Sharma', current: 'Frontend Developer', desired: 'Senior Frontend Developer', company: 'Acme Tech', manager: 'Ms. Patel', achievements: 'led UI migration and improved performance by 35%', years: '3 years', skills: 'React, mentoring, architecture', tone: 'confident' }} fields={[{ key: 'name', label: 'Employee name' }, { key: 'current', label: 'Current role' }, { key: 'desired', label: 'Desired role' }, { key: 'company', label: 'Company name' }, { key: 'manager', label: 'Manager name' }, { key: 'achievements', label: 'Achievements', type: 'textarea' }, { key: 'years', label: 'Years in company' }, { key: 'skills', label: 'Skills/contributions' }, { key: 'tone', label: 'Tone', type: 'select', options: ['formal', 'confident', 'humble'] }]} logic="Promotion request templates using tenure, contribution, and target role." generate={v => `Subject: Request for Promotion to ${v.desired}\n\nDear ${v.manager},\n\nI would like to formally request consideration for promotion from ${v.current} to ${v.desired} at ${v.company}.\n\nOver the past ${v.years}, I have contributed through ${v.achievements}. I have also strengthened my impact in ${v.skills}, and I believe I am ready to take on broader responsibility.\n\nI would appreciate the opportunity to discuss my growth path and how I can continue contributing at the next level.\n\nSincerely,\n${v.name}`} />;
}
