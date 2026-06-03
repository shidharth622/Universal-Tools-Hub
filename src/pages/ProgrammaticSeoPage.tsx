import { useApp } from '../context/AppContext';
import { tools } from '../data/tools';
import RelatedTools from '../components/RelatedTools';
import { getProgrammaticPage, getProgrammaticPagesForTool } from '../seo/programmaticSeo';
import { getRelatedTools } from '../seo/seoUtils';
import AdBanner from '../components/AdBanner';

export default function ProgrammaticSeoPage() {
  const { activeSeoSlug, darkMode, navigateToTool, navigateToSeoPage } = useApp();
  const page = getProgrammaticPage(activeSeoSlug || '');
  if (!page) return null;
  const tool = tools.find(t => t.id === page.toolId);
  const relatedTools = tool ? getRelatedTools(tool, 8) : tools.slice(0, 8);
  const relatedPages = getProgrammaticPagesForTool(page.toolId, 12).filter(p => p.slug !== page.slug);

  const heading = page.title.replace(' (Free Tool) 2026', '');
  const platform = page.platform[0].toUpperCase() + page.platform.slice(1);

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <div className={`text-sm font-semibold mb-2 ${darkMode ? 'text-purple-300' : 'text-purple-600'}`}>{platform} Growth Guide</div>
          <h1 className={`text-3xl sm:text-4xl font-extrabold leading-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>{heading}</h1>
          <p className={`mt-3 text-base ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{page.description}</p>
        </div>

        <AdBanner slot="1212121212" format="horizontal" className="mb-6" />

        <article className={`rounded-2xl border p-5 sm:p-7 space-y-7 ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-200 text-gray-700'} leading-relaxed`}>
          <section>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Why this {page.topic.toLowerCase()} page matters</h2>
            <p>
              People searching for <strong>{page.keywords[0]}</strong> usually want ready-to-use inspiration, but they also need context:
              what works on {platform}, what looks natural, what avoids spam signals, and how to adapt examples for a real profile or post.
              This guide gives you a structured workflow, examples, mistakes, FAQs, and a direct path to the free tool that helps you finish faster.
            </p>
            <p className="mt-3">
              The best results are specific. A {page.audience} page should use different language, examples, calls to action, and tone than a generic
              page. That specificity improves user satisfaction, click-through rate, and long-tail search relevance.
            </p>
          </section>

          <section>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>How to create better {page.platform} {page.topic.toLowerCase()}</h2>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Define the audience: in this case, focus on {page.audience} and their intent.</li>
              <li>Choose one clear outcome: visibility, clicks, followers, saves, comments, leads, or brand recall.</li>
              <li>Use the free {tool?.name || page.topic} to generate a first draft.</li>
              <li>Edit the output so it sounds specific, human, and relevant to your niche.</li>
              <li>Pair it with related tools for hashtags, captions, bios, tags, scripts, or SEO checks.</li>
            </ol>
          </section>

          <section>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Examples for {page.audience}</h2>
            <div className="grid gap-3">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className={`rounded-xl p-4 border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                  <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Example {i}</h3>
                  <p className="text-sm mt-1">
                    Use a clear {page.platform} angle for {page.audience}: combine a specific promise, natural keywords, and one simple action.
                    Example theme: "{page.topic} that helps {page.audience} get noticed without sounding generic."
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Best practices</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Use the primary keyword naturally in the first line when it improves clarity.</li>
              <li>Add audience-specific language, not just broad social media phrases.</li>
              <li>Make the first few words strong because they influence clicks and scrolling behavior.</li>
              <li>Avoid keyword stuffing, repeated emojis, misleading claims, or copied templates.</li>
              <li>Refresh examples regularly so the page stays useful for current search demand.</li>
            </ul>
          </section>

          <section>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Common mistakes</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Using the same text for every niche or audience.</li>
              <li>Writing for algorithms only and forgetting real readers.</li>
              <li>Creating vague output that could apply to any account, channel, or brand.</li>
              <li>Skipping the final edit before publishing.</li>
            </ul>
          </section>

          <section>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Use the free tool</h2>
            <p>
              The fastest next step is to open the tool, enter your niche or topic, generate multiple ideas, and edit the best one.
              This keeps the workflow fast while still producing a result that feels specific.
            </p>
            {tool && (
              <button type="button" onClick={() => navigateToTool(tool.id)} className="mt-4 w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold">
                Open {tool.name}
              </button>
            )}
          </section>

          <section>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>FAQ</h2>
            <div className="space-y-3">
              {[
                [`What is the best ${page.platform} ${page.topic.toLowerCase()} for ${page.audience}?`, `The best option is specific, clear, and matched to the audience. Start with examples, then edit for your niche and voice.`],
                ['Can I copy these examples?', 'Use them as inspiration and customize the wording before publishing. Unique edits are better for both users and SEO.'],
                ['Is the tool free?', 'Yes. The tool is free to start. Free users may see ads, and Premium users get an ad-free experience.'],
                ['How do I make the result less generic?', 'Add your niche, audience, tone, location, offer, and one clear call to action.'],
              ].map(([q, a]) => (
                <div key={q} className={`rounded-xl p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
                  <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{q}</h3>
                  <p className="mt-1 text-sm">{a}</p>
                </div>
              ))}
            </div>
          </section>

          {relatedPages.length > 0 && (
            <section>
              <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>More long-tail guides</h2>
              <div className="flex flex-wrap gap-2">
                {relatedPages.slice(0, 10).map(related => (
                  <button key={related.slug} type="button" onClick={() => navigateToSeoPage(related.slug)} className={`px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                    {related.keywords[0]}
                  </button>
                ))}
              </div>
            </section>
          )}
        </article>

        <RelatedTools title="Related tools" tools={relatedTools} />
      </div>
    </div>
  );
}

