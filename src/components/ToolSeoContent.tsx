import type { Tool } from '../data/tools';
import { getProgrammaticPagesForTool } from '../seo/programmaticSeo';
import { getToolSeoArticles } from '../seo/toolArticles';
import { getToolSeoProfile } from '../seo/toolSeoRegistry';
import { useApp } from '../context/AppContext';
import { getRelatedPublicTools, usePublicData } from '../context/PublicDataContext';
import RelatedTools from './RelatedTools';

function LinkButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-purple-600 dark:text-purple-300 font-semibold hover:underline">
      {children}
    </button>
  );
}

export default function ToolSeoContent({ tool }: { tool: Tool }) {
  const { darkMode, navigateToCategory, navigateToSeoPage } = useApp();
  const { publicTools, publicCategories } = usePublicData();
  const category = publicCategories.find(c => c.id === tool.category || c.slug === tool.categorySlug);
  const related = getRelatedPublicTools(tool, publicTools, publicCategories, 8);
  const longTailPages = getProgrammaticPagesForTool(tool.id, 10);
  const articles = getToolSeoArticles(tool);
  const profile = getToolSeoProfile(tool);
  const keyword = tool.name.toLowerCase();
  const platform = category?.name || 'online';
  const tips = [
    `Start with a clear goal before using ${tool.name}.`,
    `Review the live output instead of copying the first result blindly.`,
    `Adjust the inputs until the final output matches your actual use case.`,
    `Use related tools to continue the workflow without leaving the site.`,
  ];

  const mistakes = [
    'Skipping validation messages or safety notes.',
    'Using placeholder-style input instead of real context.',
    'Ignoring copy, export, or print options that preserve structure.',
    'Relying on generated output without final human review.',
  ];

  const examples = profile?.howToUse.slice(0, 3).map(step => `${tool.name}: ${step}`) || [
    `${tool.name} for students and freelancers handling quick tasks.`,
    `${tool.name} for small businesses improving day-to-day workflows.`,
    `${tool.name} for mobile and desktop browser users who want fast results.`,
  ];

  return (
    <article className={`mt-8 rounded-2xl border p-5 sm:p-6 ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-200 text-gray-700'} leading-relaxed`}>
      <section>
        <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Free {tool.name} Online</h2>
        <p>
          {profile?.longDescription || `${tool.name} helps you create, calculate, optimize, or prepare useful output quickly without installing software.`}
        </p>
        <p className="mt-3">
          This page includes how-to guidance, benefits, FAQs, related tools, and structured metadata around
          <strong> {keyword}</strong> so visitors can actually complete the workflow instead of landing on a thin tool page.
        </p>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>How to use {tool.name}</h2>
        <ol className="list-decimal pl-5 space-y-2">
          {(profile?.howToUse || []).map(step => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Benefits</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {(profile?.benefits || []).map(item => (
            <div key={item} className={`rounded-xl p-3 border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>{item}</div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Features</h2>
        <ul className="list-disc pl-5 space-y-2">
          {(profile?.features || []).map(feature => <li key={feature}>{feature}</li>)}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Examples and use cases</h2>
        <ul className="list-disc pl-5 space-y-2">
          {examples.map(example => <li key={example}>{example}</li>)}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Common mistakes to avoid</h2>
        <ul className="list-disc pl-5 space-y-2">
          {mistakes.map(mistake => <li key={mistake}>{mistake}</li>)}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Pro tips</h2>
        <ul className="list-disc pl-5 space-y-2">
          {tips.map(tip => <li key={tip}>{tip}</li>)}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Topic cluster links</h2>
        <p>
          Browse more <LinkButton onClick={() => category && navigateToCategory(category.id)}>{platform} tools</LinkButton>
          {longTailPages.length > 0 && ' or explore long-tail guides like '}
          {longTailPages.slice(0, 5).map((page, index) => (
            <span key={page.slug}>
              <LinkButton onClick={() => navigateToSeoPage(page.slug)}>{page.keywords[0]}</LinkButton>
              {index < Math.min(longTailPages.length, 5) - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Helpful articles about {tool.name}</h2>
        <p className="mb-4">
          These short articles cover practical search intent around <strong>{keyword}</strong>, including tutorials, examples,
          mistakes, mobile usage, advanced tips, and publishing checklists.
        </p>
        <div className="grid gap-4">
          {articles.map((article, index) => (
            <article key={article.title} className={`rounded-xl border p-4 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
              <div className={`text-xs font-semibold uppercase ${darkMode ? 'text-purple-300' : 'text-purple-600'}`}>Article {index + 1}</div>
              <h3 className={`mt-1 text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{article.title}</h3>
              <p className="mt-2 text-sm">{article.excerpt}</p>
              <ul className="mt-3 list-disc pl-5 text-sm space-y-1">
                {article.points.map(point => <li key={point}>{point}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>FAQ</h2>
        <div className="space-y-3">
          {(profile?.faqs || []).map(({ question, answer }) => (
            <div key={question} className={`rounded-xl p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
              <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h3>
              <p className="mt-1 text-sm">{answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>User notes</h2>
        <p>
          Use the result as a strong first draft. For best results, add your real context, brand vocabulary, location, audience, and offer.
          Helpful, specific output performs better for both users and search engines than generic copied text.
        </p>
      </section>

      <RelatedTools title={`More ${platform} tools`} tools={related.length ? related : publicTools.filter(t => t.id !== tool.id).slice(0, 8)} />
    </article>
  );
}
