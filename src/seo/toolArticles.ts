import { categories, type Tool } from '../data/tools';

export type ToolSeoArticle = {
  title: string;
  excerpt: string;
  points: string[];
};

const articleAngles = [
  {
    title: 'How to use {tool} online',
    excerpt: '{tool} works best when you start with a clear goal, add accurate input, and review the result before using it in a real workflow.',
    points: ['Start with specific input', 'Review the generated result', 'Use related tools for the final polish'],
  },
  {
    title: 'Best {tool} tips for beginners',
    excerpt: 'Beginners can get better results from {tool} by keeping the workflow simple, checking every output, and learning what each option changes.',
    points: ['Use simple inputs first', 'Compare multiple results', 'Save or copy only the final version'],
  },
  {
    title: '{tool} examples for daily work',
    excerpt: '{tool} can help creators, students, teams, and small businesses finish repeat tasks faster without installing extra software.',
    points: ['Use it for quick drafts', 'Adapt examples to your audience', 'Keep results clear and useful'],
  },
  {
    title: 'Common {tool} mistakes to avoid',
    excerpt: 'Most weak results come from vague input, skipped review, or copying output without adapting it to the real audience or task.',
    points: ['Avoid generic input', 'Check accuracy before publishing', 'Edit the result for your brand or purpose'],
  },
  {
    title: 'Why use a free {tool}',
    excerpt: 'A free browser-based {tool} keeps the workflow fast, accessible, and easy to repeat on desktop or mobile whenever you need it.',
    points: ['No install required', 'Works across modern devices', 'Good for fast repeat workflows'],
  },
  {
    title: '{tool} for {category} workflows',
    excerpt: 'When used inside a broader {category} workflow, {tool} helps users move from input to usable output with fewer manual steps.',
    points: ['Match the tool to the task', 'Combine it with related utilities', 'Keep the final output practical'],
  },
  {
    title: 'Advanced ways to improve {tool} results',
    excerpt: 'Advanced users can improve {tool} output by adding context, comparing variants, and using the result as a strong first draft.',
    points: ['Add audience and purpose', 'Generate more than one version', 'Refine the strongest result'],
  },
  {
    title: '{tool} checklist before publishing',
    excerpt: 'Before you publish, download, copy, or share output from {tool}, run a quick quality check for clarity, accuracy, and formatting.',
    points: ['Check spelling and numbers', 'Confirm format and size', 'Make sure the result fits the platform'],
  },
  {
    title: '{tool} for mobile users',
    excerpt: '{tool} is useful on mobile because users can complete quick tasks, generate content, or calculate results directly in the browser.',
    points: ['Use short inputs on small screens', 'Preview before copying', 'Download files only after checking them'],
  },
  {
    title: 'How {tool} supports SEO and user experience',
    excerpt: 'Useful tool pages perform better when they include helpful instructions, examples, FAQs, related links, and clear next steps for users.',
    points: ['Answer real user questions', 'Use natural keywords', 'Link to related tools and guides'],
  },
];

function applyTemplate(template: string, tool: Tool) {
  const category = categories.find(c => c.id === tool.category)?.name || 'online tool';
  return template
    .replace(/\{tool\}/g, tool.name)
    .replace(/\{category\}/g, category.toLowerCase());
}

export function getToolSeoArticles(tool: Tool): ToolSeoArticle[] {
  return articleAngles.map(angle => ({
    title: applyTemplate(angle.title, tool),
    excerpt: applyTemplate(angle.excerpt, tool),
    points: angle.points.map(point => applyTemplate(point, tool)),
  }));
}
