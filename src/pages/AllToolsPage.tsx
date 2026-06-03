import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layers3, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import ToolCard from '../components/ToolCard';
import AdBanner from '../components/AdBanner';
import HorizontalScrollChips from '../components/HorizontalScrollChips';
import { getProgrammaticPagesForCategory } from '../seo/programmaticSeo';
import { findCategoryByValue, getToolCategoryLabel, toolMatchesCategory } from '../utils/categoryMatching';

interface AllToolsPageProps {
  filterTrending?: boolean;
  filterNew?: boolean;
  categoryFilter?: string | null;
}

const getUrlCategory = () => {
  if (typeof window === 'undefined') return 'all';
  return new URLSearchParams(window.location.search).get('category') || 'all';
};

const getSafeCategory = (categories: ReturnType<typeof usePublicData>['publicCategories'], value: string | null | undefined) => {
  if (!value || value === 'all') return 'all';
  return findCategoryByValue(categories, value)?.id || 'all';
};

export default function AllToolsPage({ filterTrending, filterNew, categoryFilter }: AllToolsPageProps) {
  const { darkMode, t, searchQuery, toolUsage, navigateToSeoPage, navigateToCategory, navigateToPage } = useApp();
  const { publicTools, publicCategories } = usePublicData();
  const [localSearch, setLocalSearch] = useState(searchQuery || '');
  const [selectedCategory, setSelectedCategory] = useState(() => categoryFilter || getUrlCategory());
  const [sortBy, setSortBy] = useState('default');
  const normalizeCategory = useCallback((value: string | null | undefined) => getSafeCategory(publicCategories, value), [publicCategories]);

  useEffect(() => {
    setSelectedCategory(normalizeCategory(categoryFilter || getUrlCategory()));
  }, [categoryFilter, normalizeCategory]);

  useEffect(() => {
    const handlePopState = () => {
      if (!categoryFilter) {
        setSelectedCategory(normalizeCategory(getUrlCategory()));
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [categoryFilter, normalizeCategory]);

  const selectedCat = findCategoryByValue(publicCategories, selectedCategory);
  const title = categoryFilter && selectedCat ? selectedCat.name : filterTrending ? t('trendingTools') : filterNew ? t('newArrivals') : t('allTools');
  const eyebrow = filterTrending ? 'Trending now' : filterNew ? 'Recently added' : 'Tool catalog';
  const emoji = filterTrending ? '🔥' : filterNew ? '🆕' : '🛠';

  const filteredTools = useMemo(() => {
    const categoryScopedTools = publicTools.filter(tool => toolMatchesCategory(tool, selectedCategory, publicCategories));
    let result = categoryScopedTools;

    if (filterTrending) {
      const trendingInCategory = categoryScopedTools.filter(tool => tool.isTrending);
      result = selectedCategory !== 'all' && trendingInCategory.length === 0 ? categoryScopedTools : trendingInCategory;
    }

    if (filterNew) {
      const newInCategory = categoryScopedTools.filter(tool => tool.isNew);
      result = selectedCategory !== 'all' && newInCategory.length === 0 ? categoryScopedTools : newInCategory;
    }

    const q = localSearch.trim().toLowerCase();
    if (q) {
      result = result.filter(tool => {
        const categoryLabel = getToolCategoryLabel(tool, publicCategories);
        return [
          tool.name,
          tool.description,
          tool.shortDescription,
          tool.category,
          tool.categorySlug,
          categoryLabel,
          ...(tool.tags || []),
          ...(tool.keywords || []),
        ].some(value => String(value || '').toLowerCase().includes(q));
      });
    }

    if (sortBy === 'mostUsed') result = [...result].sort((a, b) => (toolUsage[b.id] || 0) - (toolUsage[a.id] || 0));
    if (sortBy === 'aToZ') result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'newest') result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    return result;
  }, [localSearch, selectedCategory, sortBy, filterTrending, filterNew, toolUsage, publicTools, publicCategories]);

  const topicPages = selectedCat ? getProgrammaticPagesForCategory(selectedCat.id, 12) : [];
  const featuredCategoryTools = selectedCat ? filteredTools.filter(tool => tool.isFeatured || tool.featured).slice(0, 5) : [];
  const recipeCategoryFaqs = [
    ['What are Recipe & Food Tools?', 'Recipe & Food Tools are online calculators and planners that help with cooking, ingredients, calories, grocery lists, meal planning, and kitchen management.'],
    ['Are these recipe tools free?', 'Yes, all basic recipe calculators and food planning tools are free to use.'],
    ['Does the calories calculator use a nutrition database?', 'The current calculator uses user-entered calorie values for accurate manual calculation. Nutrition API support can be added later.'],
    ['Can I save my grocery list?', 'If browser storage is enabled, grocery or inventory data can be saved locally. Cloud saving requires backend login/database support.'],
    ['Are the measurements exact?', 'Weight and volume conversions are calculated using standard values. Cup-based conversions may vary by ingredient density.'],
    ['Can these tools work for Indian recipes?', 'Yes, tools include support for Indian cooking, tiffin ideas, spice mixes, Gujarati/Punjabi/South Indian meal styles, and common Indian ingredients.'],
  ];
  const careerCategoryFaqs = [
    ['What are Resume & Career Tools?', 'Resume & Career Tools help job seekers create resumes, cover letters, LinkedIn profiles, interview answers, job applications, and career plans using online tools.'],
    ['Are these tools free?', 'Yes, the basic resume and career tools are free to use.'],
    ['Is the ATS Resume Checker real?', 'It uses transparent rule-based checks for keywords, sections, formatting, and resume completeness. It is not an official ATS system but helps improve resume quality.'],
    ['Can I download my resume?', 'Yes, the resume builder supports copy, text download, HTML download, and browser print. PDF export can be added if a PDF library is connected.'],
    ['Is my data saved?', 'Some tools can save data in browser localStorage only. Cloud saving requires backend and user login.'],
    ['Can freshers use these tools?', 'Yes, tools include fresher resumes, internship applications, interview answers, and career path suggestions.'],
    ['Can I use this for LinkedIn?', 'Yes, LinkedIn headline, LinkedIn about section, professional bio, and profile content tools are included.'],
  ];
  const businessCategoryFaqs = [
    ['What are Business & Startup Tools?', 'Business & Startup Tools are online calculators, templates, and generators that help entrepreneurs plan, launch, price, market, and grow a business.'],
    ['Are these tools free?', 'Yes, the basic business calculators, templates, and document generators are free to use.'],
    ['Can I create a business plan with these tools?', 'Yes, the Business Plan Generator creates a structured business plan with executive summary, target market, revenue model, marketing strategy, operations, and financial overview.'],
    ['Are the calculator results accurate?', 'The calculators use transparent formulas and user-provided inputs. Results depend on the accuracy of the numbers entered.'],
    ['Can I download invoices and business documents?', 'Yes, supported tools include copy, text/HTML download, CSV where useful, and browser print options. PDF export can be added later.'],
    ['Is the co-founder checklist legal advice?', 'No. The co-founder checklist is for educational planning only and is not legal advice. Consult a qualified lawyer before signing any agreement.'],
    ['Is my data saved?', 'Some tools can save drafts in browser localStorage only. Cloud saving requires backend and user login.'],
  ];
  const legalCategoryFaqs = [
    ['What are Legal Document Tools?', 'Legal Document Tools are online template generators that help create draft policies, contracts, agreements, letters, and legal checklists using user-provided details.'],
    ['Are these documents legal advice?', 'No. These tools provide general templates for informational purposes only. They are not legal advice. Consult a qualified lawyer before using or signing any document.'],
    ['Can I use these documents for my business?', 'You can use them as a starting template, but business laws vary by country and state. Review with a legal professional before final use.'],
    ['Can I download the documents?', 'Yes, supported tools include copy, TXT download, HTML download, and browser print options. PDF export can be added later.'],
    ['Is my data saved?', 'Some tools can save drafts in browser localStorage only. Cloud saving requires backend and user login.'],
    ['Are the documents country-specific?', 'The templates are general and not jurisdiction-specific unless a qualified legal review system is added.'],
    ['Can these tools create website policies?', 'Yes, tools include privacy policy, terms and conditions, refund policy, cookie policy, shipping policy, return policy, and disclaimer generators.'],
  ];
  const ecommerceCategoryFaqs = [
    ['What are E-commerce Seller Tools?', 'E-commerce Seller Tools are online calculators, templates, and generators that help sellers create product listings, calculate profit, plan pricing, write SEO content, manage shipping, reply to reviews, and prepare store policies.'],
    ['Are these tools free?', 'Yes, the basic e-commerce seller calculators, listing generators, and templates are free to use.'],
    ['Are marketplace fees live and official?', 'No. Fee tools use user-entered values and editable percentages. Marketplace fees can change, so sellers should verify current fees on the platform.'],
    ['Can I create Amazon or Shopify listings?', 'Yes, the listing generators create structured product titles, bullet points, descriptions, tags, and SEO content using local templates and user inputs.'],
    ['Can I calculate real profit?', 'Yes, profit calculators use transparent formulas based on selling price, product cost, shipping, ads, platform fees, payment fees, tax, returns, and quantity.'],
    ['Can I download product descriptions and invoices?', 'Yes, supported tools include copy, TXT/HTML download, CSV export for tables, and browser print for invoices.'],
    ['Is my data saved?', 'Some tools can save drafts in browser localStorage only. Cloud saving requires backend and user login.'],
  ];
  const realEstateCategoryFaqs = [
    ['What are Real Estate Tools?', 'Real Estate Tools are online calculators, templates, and checklists that help home buyers, tenants, landlords, investors, agents, and builders estimate costs, loans, rent, ROI, construction needs, and property planning.'],
    ['Are these tools free?', 'Yes, the basic real estate calculators, templates, and checklists are free to use.'],
    ['Are the results legally or financially guaranteed?', 'No. These tools provide estimates based on user inputs and formulas. Verify with banks, government sources, real estate professionals, CAs, or lawyers before making decisions.'],
    ['Can I calculate home loan EMI?', 'Yes, the Home Loan EMI Calculator estimates monthly EMI, total interest, and total payment using the standard EMI formula.'],
    ['Can I estimate construction cost?', 'Yes, construction calculators estimate cost using area, rate per square foot, quality level, and additional costs.'],
    ['Can I calculate stamp duty?', 'Yes, the Stamp Duty Calculator estimates duty using user-entered rates. Official rates vary by state, city, property type, and buyer category.'],
    ['Can I download results?', 'Yes, supported tools include copy, TXT/CSV/HTML downloads, and browser print for receipts, letters, and checklists.'],
    ['Is my data saved?', 'Some tools can save drafts or checklist progress in browser localStorage only. Cloud saving requires backend and user login.'],
  ];
  const marketingCategoryFaqs = [
    ['What are Marketing Tools?', 'Marketing Tools are online calculators, templates, and generators that help create campaigns, ad copy, landing page copy, email marketing, buyer personas, content calendars, CTAs, and marketing performance reports.'],
    ['Are these tools free?', 'Yes, the basic marketing generators, planners, and calculators are free to use.'],
    ['Are the ad metrics live?', 'No. Calculator tools use user-provided values and formulas. Live ad platform data requires API integration.'],
    ['Can I create Google Ads and Facebook Ads copy?', 'Yes, the ad copy tools create local template-based ad headlines, descriptions, primary text, CTAs, and campaign variations.'],
    ['Can I track campaign links?', 'Yes, the UTM Builder creates properly encoded campaign tracking URLs.'],
    ['Can I download marketing plans and calendars?', 'Yes, supported tools include copy, TXT/HTML download, CSV export for calendars, and browser print for plans or press releases.'],
    ['Is my data saved?', 'Some tools can save drafts in browser localStorage only. Cloud saving requires backend and user login.'],
  ];
  const weddingCategoryFaqs = [
    ['What are Wedding & Invitation Tools?', 'Wedding & Invitation Tools are online generators, calculators, trackers, and checklists that help create invitation text, RSVP forms, guest lists, budgets, event schedules, hashtags, wedding website content, and planning resources.'],
    ['Are these tools free?', 'Yes, the basic wedding invitation, planning, checklist, calculator, and message tools are free to use.'],
    ['Can I create wedding invitation text?', 'Yes, the Wedding Invitation Text Generator creates formal, modern, traditional, royal, Hindi-English, and Gujarati-English invitation wording.'],
    ['Can I manage a wedding guest list?', 'Yes, the Guest List Manager can save guests in browser localStorage, track RSVP status, calculate headcount, and export CSV.'],
    ['Can RSVP forms collect responses?', 'The tool can generate form fields and HTML preview. Actual response saving requires backend/database integration.'],
    ['Can I download invitation content?', 'Yes, supported tools include copy, TXT/HTML download, CSV export for tables, and browser print.'],
    ['Is my data saved?', 'Some tools can save drafts or progress in browser localStorage only. Cloud saving requires backend and user login.'],
    ['Can I generate QR codes?', 'If a QR component/library is available, the tool can render QR codes. Otherwise it generates QR payload content and integration instructions without faking a QR image.'],
  ];
  const travelCategoryFaqs = [
    ['What are Travel Tools?', 'Travel Tools are online calculators, planners, generators, and checklists that help travelers plan trips, calculate budgets, create itineraries, pack correctly, split expenses, prepare documents, and organize travel details.'],
    ['Are these travel tools free?', 'Yes, the basic travel calculators, itinerary planners, checklists, and generators are free to use.'],
    ['Are travel prices live?', 'No. These tools use user-entered values and local templates. Live flight, hotel, currency, weather, and distance data requires API integration.'],
    ['Can I create a day-wise itinerary?', 'Yes, the Travel Itinerary Planner creates a day-wise plan using your destination, dates, travel style, interests, and custom places.'],
    ['Can I split trip expenses?', 'Yes, the Travel Expense Splitter can track who paid, split expenses among travelers, and calculate who owes whom.'],
    ['Can I prepare visa documents?', 'Yes, the Visa Document Checklist creates a general checklist by visa type and traveler status, but official embassy/government rules must be verified.'],
    ['Can I download my travel plan?', 'Yes, supported tools include copy, TXT/HTML download, CSV export for tables, and browser print for itineraries and checklists.'],
    ['Is my data saved?', 'Some tools can save drafts or checklist progress in browser localStorage only. Cloud saving requires backend and user login.'],
  ];
  const domainHostingCategoryFaqs = [
    ['What are Domain & Hosting Tools?', 'Domain & Hosting Tools are online generators, calculators, checklists, and lookup helpers for domains, DNS, SSL, hosting, uptime, email records, website migration, and website launch planning.'],
    ['Are these tools free?', 'Yes, the basic domain, hosting, DNS record, checklist, and calculator tools are free to use.'],
    ['Do live lookup tools work without backend?', 'No. WHOIS, DNS lookup, SSL checks, uptime checks, port checks, and IP lookups usually require backend/API integration for accurate results.'],
    ['Can I generate DNS records?', 'Yes, tools like SPF Record Generator, DMARC Record Generator, CNAME Record Generator, and A Record Guide can generate DNS record instructions locally.'],
    ['Can I calculate hosting cost?', 'Yes, hosting calculators estimate costs based on user-entered prices, storage, bandwidth, domain, SSL, email, backup, CDN, and security costs.'],
    ['Can I save checklist progress?', 'Yes, checklist tools can save progress in browser localStorage only. Cloud saving requires backend and user login.'],
    ['Can I check domain availability?', 'The frontend is built, but real availability checking requires a domain availability API or backend integration.'],
  ];

  const handleCategoryChange = (value: string) => {
    const nextCategory = normalizeCategory(value);
    setSelectedCategory(nextCategory);

    if (categoryFilter) {
      if (nextCategory === 'all') {
        navigateToPage('tools');
      } else {
        navigateToCategory(nextCategory);
      }
      return;
    }

    const url = new URL(window.location.href);
    if (nextCategory === 'all') {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', nextCategory);
    }
    window.history.pushState(null, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const handleResetFilters = () => {
    setLocalSearch('');
    setSortBy('default');
    handleCategoryChange('all');
  };

  return (
    <div className="three-d-page tools-3d-page min-h-screen pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className={`tools-page-hero panel-3d tilt-touch mb-8 p-5 sm:p-7 ${darkMode ? 'text-white' : 'text-slate-950'}`}>
          {categoryFilter && selectedCat && (
            <div className={`category-badge-3d inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4 bg-gradient-to-r ${selectedCat.color} text-white`}>
              <span className="text-xl">{selectedCat.icon}</span>
              <span className="font-semibold">{selectedCat.name}</span>
            </div>
          )}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 text-xs font-black uppercase text-cyan-500">
                <Layers3 className="h-4 w-4" />
                {eyebrow}
              </div>
              <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-slate-950'}`}>
                {title}
              </h1>
            </div>
            <div className="status-chip-3d inline-flex items-center gap-2 self-start sm:self-end px-3 py-2 text-sm font-bold">
              <Sparkles className="h-4 w-4" />
              {filteredTools.length} ready to run
            </div>
          </div>
          {categoryFilter && selectedCat && (
            <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{selectedCat.description}</p>
          )}
        </div>

        <AdBanner slot="5555555555" format="horizontal" className="mb-6" />

        {selectedCat && featuredCategoryTools.length > 0 && (
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Featured {selectedCat.name}</h2>
              <span className={`text-xs font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{featuredCategoryTools.length} highlighted tools</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {featuredCategoryTools.map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
            </div>
          </section>
        )}

        {/* Search & Filters */}
        <div className={`filter-3d panel-3d flex flex-col sm:flex-row gap-3 mb-6 p-4 rounded-lg ${darkMode ? 'bg-white/[0.055] border border-white/10' : 'bg-white border border-slate-200'}`}>
          <div className={`input-3d flex-1 flex items-center gap-2 px-3 py-2 rounded-lg border ${darkMode ? 'bg-white/[0.06] border-white/10' : 'bg-slate-50 border-slate-200'}`}>
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" value={localSearch} onChange={e => setLocalSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className={`min-w-0 flex-1 bg-transparent outline-none text-sm ${darkMode ? 'text-white placeholder-gray-500' : 'text-slate-950 placeholder-gray-400'}`} />
          </div>
          <div className="flex gap-2">
            <select value={selectedCategory} onChange={e => handleCategoryChange(e.target.value)}
              className={`input-3d min-w-0 flex-1 px-3 py-2 rounded-lg border text-sm outline-none sm:flex-none ${darkMode ? 'bg-white/[0.06] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-950'}`}>
              <option value="all">{t('allCategories')}</option>
              {publicCategories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              className={`input-3d min-w-0 flex-1 px-3 py-2 rounded-lg border text-sm outline-none sm:flex-none ${darkMode ? 'bg-white/[0.06] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-950'}`}>
              <option value="default">Default</option>
              <option value="mostUsed">{t('mostUsed')}</option>
              <option value="newest">{t('newest')}</option>
              <option value="aToZ">{t('aToZ')}</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        {!categoryFilter && (
          <HorizontalScrollChips
            activeKey={selectedCategory}
            ariaLabel="Tool categories"
            hint="Swipe horizontally to view all categories"
            darkMode={darkMode}
            className="-mx-4 sm:mx-0"
          >
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              aria-pressed={selectedCategory === 'all'}
              data-chip-key="all"
              className={`category-3d-item tilt-touch shrink-0 snap-start whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedCategory === 'all' ? 'is-selected bg-gradient-to-r from-blue-600 to-cyan-500 text-white' : darkMode ? 'bg-white/[0.055] text-gray-400 hover:bg-white/[0.08]' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              All
            </button>
            {publicCategories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                aria-pressed={selectedCategory === cat.id}
                data-chip-key={cat.id}
                className={`category-3d-item tilt-touch flex shrink-0 snap-start items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedCategory === cat.id ? 'is-selected bg-gradient-to-r from-blue-600 to-cyan-500 text-white' : darkMode ? 'bg-white/[0.055] text-gray-400 hover:bg-white/[0.08]' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </HorizontalScrollChips>
        )}

        {/* Tools Grid */}
        {filteredTools.length > 0 ? (
          <div className="tools-grid-3d grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filteredTools.map((tool, i) => (
              <div key={tool.id} className="contents">
                <ToolCard key={tool.id} tool={tool} />
                {(i + 1) % 20 === 0 && (
                  <div className="col-span-full">
                    <AdBanner slot="6666666666" format="horizontal" className="my-2" />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className={`panel-3d text-center py-16 px-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <div className="text-6xl mb-4">🔍</div>
            <div className={`text-lg font-semibold mb-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {selectedCategory !== 'all' ? 'No tools found in this category' : t('noResults')}
            </div>
            <div className="text-sm">{t('trySearching')}</div>
            <button
              type="button"
              onClick={handleResetFilters}
              className={`btn-3d tilt-touch mt-5 rounded-lg px-4 py-2 text-sm font-semibold ${darkMode ? 'bg-white/[0.08] text-white hover:bg-white/[0.12]' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
            >
              Reset Filters
            </button>
          </div>
        )}

        {selectedCat && (
          <section className={`content-3d panel-3d tilt-touch mt-10 rounded-lg border p-5 sm:p-6 ${darkMode ? 'bg-white/[0.055] border-white/10 text-gray-300' : 'bg-white border-slate-200 text-slate-700'}`}>
            <h2 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Best {selectedCat.name} tools online</h2>
            <p>
              {selectedCat.id === 'recipe-food-tools'
                ? 'Use free recipe and food tools for ingredient scaling, cooking conversions, calorie calculation, meal planning, grocery lists, kitchen inventory, expiry planning, tiffin ideas, baking measurements, and Indian spice mixes.'
                : selectedCat.id === 'legal-document-tools'
                ? 'Use free legal document tools to create editable website policies, agreements, contracts, employment letters, payment terms, legal notice drafts, consent letters, affidavits, and legal preparation checklists. These templates are informational only and should be reviewed by a qualified lawyer.'
                : selectedCat.id === 'ecommerce-seller-tools'
                ? 'Use free e-commerce seller tools for Shopify, Amazon, Flipkart, Etsy, eBay, dropshipping, D2C stores, and small online brands. Create product listings, SEO metadata, product titles, review replies, seller invoices, launch checklists, shipping estimates, pricing plans, and profit calculations with local templates and transparent formulas.'
                : selectedCat.id === 'real-estate-tools'
                ? 'Use free real estate tools for home buyers, tenants, landlords, agents, investors, and builders. Calculate home loan EMI, mortgage payments, rent vs buy scenarios, rental yield, property ROI, construction cost, stamp duty estimates, area conversions, brokerage, rent receipts, lease renewal letters, and property checklists with transparent formulas and local templates.'
                : selectedCat.id === 'marketing-tools'
                ? 'Use free marketing tools for startups, agencies, freelancers, e-commerce sellers, creators, marketers, and small businesses. Create ad copy, landing page copy, email campaigns, buyer personas, content calendars, UTM links, social campaign plans, press releases, offers, and marketing performance calculations with local templates and transparent formulas.'
                : selectedCat.id === 'wedding-invitation-tools'
                ? 'Use free wedding and invitation tools for couples, families, wedding planners, card designers, photographers, and event creators. Create invitation wording, RSVP form snippets, guest lists, budgets, schedules, hashtags, wedding website content, checklists, menus, vows, and map links with local templates, browser storage, and transparent calculations.'
                : selectedCat.id === 'travel-tools'
                ? 'Use free travel tools for tourists, couples, families, students, road-trippers, honeymoon couples, business travelers, and travel planners. Calculate trip budgets, create day-wise itineraries, generate packing lists, split expenses, prepare visa documents, plan road trips, create map links, and organize travel with local templates and transparent formulas.'
                : selectedCat.id === 'domain-hosting-tools'
                ? 'Use free domain and hosting tools for website owners, developers, agencies, bloggers, e-commerce sellers, startups, and businesses. Generate domain ideas, prepare DNS records, estimate hosting cost, plan bandwidth and storage, create migration and launch checklists, and prepare API-ready lookup workflows without fake live results.'
                : `This category groups together focused ${selectedCat.name.toLowerCase()} tools so users and search engines can understand the topic cluster. Each tool page includes examples, FAQs, related tools, and practical tips to help visitors finish a real workflow instead of landing on a thin page.`}
            </p>
            {selectedCat.id === 'legal-document-tools' && (
              <div className={`mt-4 rounded-2xl border p-4 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                This tool category provides general legal document templates for informational purposes only and is not legal advice. Laws vary by country, state, and situation. Please consult a qualified lawyer before using, signing, or relying on any legal document.
              </div>
            )}
            {selectedCat.id === 'real-estate-tools' && (
              <div className={`mt-4 rounded-2xl border p-4 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                This category provides estimates for informational purposes only. Real estate prices, taxes, stamp duty, registration fees, loan rates, and legal rules vary by location and situation. Verify results with a bank, government source, real estate professional, CA, or lawyer before making decisions.
              </div>
            )}
            {selectedCat.id === 'marketing-tools' && (
              <div className={`mt-4 rounded-2xl border p-4 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                Marketing calculators use user-entered assumptions and local formulas. Live Google Ads, Meta Ads, TikTok Ads, keyword volume, CPC, CPM, CTR, conversion rate, and competitor data require real API integration.
              </div>
            )}
            {selectedCat.id === 'wedding-invitation-tools' && (
              <div className={`mt-4 rounded-2xl border p-4 text-sm ${darkMode ? 'border-rose-500/30 bg-rose-500/10 text-rose-100' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
                RSVP response saving, email/SMS/WhatsApp sending, QR tracking, public invitation pages, cloud guest lists, and image generation require backend/API integration. These tools use local templates, formulas, exports, and browser storage only.
              </div>
            )}
            {selectedCat.id === 'travel-tools' && (
              <div className={`mt-4 rounded-2xl border p-4 text-sm ${darkMode ? 'border-sky-500/30 bg-sky-500/10 text-sky-100' : 'border-sky-200 bg-sky-50 text-sky-900'}`}>
                Travel costs, visa rules, weather, transport availability, hotel prices, exchange rates, maps, and local regulations can change. Live travel data requires backend/API integration; current tools use manual inputs, local templates, exports, and browser storage only.
              </div>
            )}
            {selectedCat.id === 'domain-hosting-tools' && (
              <div className={`mt-4 rounded-2xl border p-4 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                Live lookup tools may require backend/API integration. Browser-only JavaScript cannot reliably perform WHOIS, DNS, SSL certificate, uptime, port, or server header checks for all domains.
              </div>
            )}
            <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Popular use cases</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Create faster results without installing software.</li>
              <li>Move between related tools in the same topic cluster.</li>
              <li>Use mobile-friendly utilities for creator, business, student, and developer workflows.</li>
            </ul>
            {selectedCat.id === 'recipe-food-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Recipe & Food Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {recipeCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['calculator', 'health', 'time', 'education'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'ecommerce-seller-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>E-commerce Seller Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {ecommerceCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['business-startup-tools', 'seo', 'ai', 'legal-document-tools', 'social', 'image', 'finance'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'real-estate-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Real Estate Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {realEstateCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['finance', 'business-startup-tools', 'legal-document-tools', 'ecommerce-seller-tools', 'pdf'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'marketing-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Marketing Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {marketingCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['business-startup-tools', 'ecommerce-seller-tools', 'seo', 'social', 'ai', 'finance'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'wedding-invitation-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Wedding & Invitation Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {weddingCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['image', 'pdf', 'social', 'legal-document-tools', 'business-startup-tools', 'marketing-tools'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'travel-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Travel Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {travelCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['finance', 'real-estate-tools', 'wedding-invitation-tools', 'pdf', 'image', 'social', 'domain-hosting-tools'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'domain-hosting-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Domain & Hosting Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {domainHostingCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['developer', 'seo', 'business-startup-tools', 'ecommerce-seller-tools', 'legal-document-tools', 'finance'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'resume-career-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Resume & Career Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {careerCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['ai', 'text', 'education', 'pdf', 'social'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'business-startup-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Business & Startup Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {businessCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['finance', 'seo', 'ai', 'resume-career-tools', 'social'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {selectedCat.id === 'legal-document-tools' && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Legal Document Tools FAQ</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {legalCategoryFaqs.map(([question, answer]) => (
                    <div key={question} className={`rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60' : 'border-gray-200 bg-gray-50'}`}>
                      <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h4>
                      <p className="mt-1 text-sm">{answer}</p>
                    </div>
                  ))}
                </div>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Related categories</h3>
                <div className="flex flex-wrap gap-2">
                  {['business-startup-tools', 'finance', 'resume-career-tools', 'pdf', 'seo'].map(id => {
                    const related = publicCategories.find(c => c.id === id);
                    return related ? (
                      <button key={id} type="button" onClick={() => navigateToCategory(id)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                        {related.icon} {related.name}
                      </button>
                    ) : null;
                  })}
                </div>
              </>
            )}
            {topicPages.length > 0 && (
              <>
                <h3 className={`text-lg font-bold mt-5 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Long-tail guides</h3>
                <div className="flex flex-wrap gap-2">
                  {topicPages.map(page => (
                    <button key={page.slug} type="button" onClick={() => navigateToSeoPage(page.slug)} className={`btn-3d tilt-touch px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
                      {page.keywords[0]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
