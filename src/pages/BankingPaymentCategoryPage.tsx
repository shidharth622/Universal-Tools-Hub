import { useMemo, useState } from 'react';
import { ArrowRight, BadgeIndianRupee, Building2, CreditCard, QrCode, Search, ShieldCheck, WalletCards } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import AdBanner from '../components/AdBanner';
import {
  bankingDisclaimersData,
  bankingPaymentCategoryFaqs,
  bankingPaymentRelatedCategoryIds,
  bankingPaymentToolSpecs,
  bankingToolTypesData,
} from '../data/bankingPaymentData';

const featuredIds = [
  'ifsc-code-finder',
  'bank-details-from-ifsc',
  'ifsc-code-validator',
  'upi-id-validator',
  'upi-payment-link-generator',
  'upi-qr-code-generator',
  'emi-calculator',
  'fd-calculator',
  'rd-calculator',
  'payment-receipt-generator',
];

export default function BankingPaymentCategoryPage() {
  const { darkMode, navigateToTool, navigateToCategory } = useApp();
  const { publicCategories } = usePublicData();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bankingPaymentToolSpecs.filter(tool => {
      const matchesType = type === 'all' || tool.kind === type || tool.tags.includes(type);
      const haystack = [tool.name, tool.description, tool.shortDescription, ...tool.tags, ...tool.keywords].join(' ').toLowerCase();
      return matchesType && (!q || haystack.includes(q));
    });
  }, [search, type]);

  const featuredTools = bankingPaymentToolSpecs.filter(tool => featuredIds.includes(tool.id));

  return (
    <div className="three-d-page min-h-screen pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4">
        <section className={`panel-3d overflow-hidden p-5 sm:p-7 ${darkMode ? 'text-white' : 'text-slate-950'}`}>
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className={`mb-3 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-black uppercase ${darkMode ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                <ShieldCheck className="h-4 w-4" />
                Secure browser-first tools
              </div>
              <h1 className="text-3xl font-extrabold sm:text-5xl">Banking & Payment Tools</h1>
              <p className={`mt-4 max-w-3xl text-base leading-7 sm:text-lg ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Find IFSC codes, validate UPI IDs, generate UPI payment links, calculate EMI, FD, RD, interest, bank charges, and create payment receipts with safe online tools.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => document.getElementById('banking-tools-grid')?.scrollIntoView({ behavior: 'smooth' })} className="btn-3d inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white">
                  Explore Banking Tools <ArrowRight className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => navigateToTool('ifsc-code-finder')} className={`btn-3d inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold ${darkMode ? 'bg-white/[0.08] text-white' : 'bg-white text-slate-900'}`}>
                  <Building2 className="h-4 w-4" /> Find IFSC Code
                </button>
              </div>
              <div className={`mt-5 rounded-lg border p-4 text-sm leading-6 ${darkMode ? 'border-amber-400/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-950'}`}>
                Never enter OTP, UPI PIN, ATM PIN, CVV, or banking passwords on any tool.
              </div>
            </div>
            <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-black/25' : 'border-slate-200 bg-slate-50'}`}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  [Building2, 'IFSC', 'API-ready branch lookup'],
                  [QrCode, 'UPI QR', 'Safe payment payloads'],
                  [BadgeIndianRupee, 'EMI/FD/RD', 'Real formulas'],
                  [CreditCard, 'Debt', 'Card payoff planning'],
                  [WalletCards, 'Receipts', 'Copy, HTML, print'],
                  [ShieldCheck, 'Security', 'No fake bank data'],
                ].map(([Icon, title, text]) => {
                  const IconComponent = Icon as typeof Building2;
                  return (
                    <div key={String(title)} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.045]' : 'border-slate-200 bg-white'}`}>
                      <IconComponent className="h-5 w-5 text-cyan-500" />
                      <div className="mt-3 text-sm font-black">{String(title)}</div>
                      <div className={`mt-1 text-xs leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{String(text)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <AdBanner slot="5656565656" format="horizontal" className="my-6" />

        <section className="mb-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Featured banking tools</h2>
            <span className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>10 highlighted tools</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {featuredTools.map(tool => (
              <button key={tool.id} type="button" onClick={() => navigateToTool(tool.id)} className={`card-3d tilt-touch rounded-lg border p-4 text-left transition hover:-translate-y-1 ${darkMode ? 'border-white/10 bg-white/[0.055] text-white' : 'border-slate-200 bg-white text-slate-950'}`}>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-blue-600 px-2 py-1 text-xs font-black text-white">{tool.icon}</span>
                  {tool.requiresApi && <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-black text-white">API</span>}
                </div>
                <div className="mt-3 text-sm font-bold">{tool.name}</div>
                <p className={`mt-1 line-clamp-2 text-xs leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{tool.shortDescription}</p>
              </button>
            ))}
          </div>
        </section>

        <section id="banking-tools-grid" className={`rounded-lg border p-4 sm:p-5 ${darkMode ? 'border-white/10 bg-white/[0.035]' : 'border-slate-200 bg-white'}`}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>All Banking & Payment Tools</h2>
              <p className={`mt-1 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{filteredTools.length} tools with validators, calculators, previews, exports, and honest API states.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className={`flex min-w-0 items-center gap-2 rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-white/[0.06]' : 'border-slate-200 bg-slate-50'}`}>
                <Search className="h-4 w-4 text-slate-400" />
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search IFSC, UPI, EMI, receipt..." className={`min-w-0 bg-transparent text-sm outline-none ${darkMode ? 'text-white placeholder-slate-500' : 'text-slate-950 placeholder-slate-400'}`} />
              </label>
              <select value={type} onChange={event => setType(event.target.value)} className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkMode ? 'border-white/10 bg-gray-900 text-white' : 'border-slate-200 bg-white text-slate-950'}`}>
                <option value="all">All types</option>
                <option value="api">API-required</option>
                <option value="validator">Validators</option>
                <option value="upi">UPI tools</option>
                <option value="calculator">Calculators</option>
                <option value="receipt">Receipts and notes</option>
                <option value="formatter">Formatters</option>
                <option value="planner">Planners</option>
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredTools.map(tool => (
              <article key={tool.id} className={`card-3d tilt-touch flex h-full flex-col rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.045] text-white' : 'border-slate-200 bg-slate-50 text-slate-950'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-emerald-500 text-xs font-black text-white">{tool.icon}</span>
                    <div>
                      <h3 className="font-bold">{tool.name}</h3>
                      <p className={`mt-1 text-sm leading-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{tool.shortDescription}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-white">FREE</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tool.tags.slice(0, 5).map(tag => <span key={tag} className={`rounded-md px-2 py-1 text-[11px] ${darkMode ? 'bg-white/[0.07] text-slate-300' : 'bg-white text-slate-600'}`}>{tag}</span>)}
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-black uppercase">
                  <span className={`rounded-md px-2 py-1 ${darkMode ? 'bg-cyan-500/10 text-cyan-200' : 'bg-blue-50 text-blue-700'}`}>{tool.estimatedTime}</span>
                  {tool.requiresApi && <span className="rounded-md bg-amber-500 px-2 py-1 text-white">API required</span>}
                </div>
                <button type="button" onClick={() => navigateToTool(tool.id)} className="btn-3d mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">
                  Open <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className={`mt-7 rounded-lg border p-5 sm:p-6 ${darkMode ? 'border-white/10 bg-white/[0.035] text-slate-300' : 'border-slate-200 bg-white text-slate-700'}`}>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Safe banking utilities for Indian users and businesses</h2>
          <p className="mt-3 leading-7">
            These tools help Indian users, freelancers, shop owners, students, creators, and small businesses prepare everyday payment work without unsafe shortcuts. You can validate IFSC and UPI formats, create UPI links, estimate loan EMIs, plan deposits, calculate bank charges from your own rates, split payments, format CSV statements locally, and generate clear receipts from user-entered details.
          </p>
          <p className="mt-3 leading-7">
            Live bank branch lookup, MICR lookup, SWIFT/BIC lookup, bank holidays, and real exchange rates need trusted APIs or verified datasets. The tools keep those states honest: no fake IFSC codes, no fake branch details, no fake payment success, and no account ownership claims.
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {bankingToolTypesData.map(typeItem => (
              <div key={typeItem.id} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'}`}>
                <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{typeItem.label}</h3>
                <p className="mt-2 text-sm leading-6">{typeItem.description}</p>
              </div>
            ))}
          </div>
          <div className={`mt-5 rounded-lg border p-4 text-sm leading-6 ${darkMode ? 'border-amber-400/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-950'}`}>
            {bankingDisclaimersData.security}
          </div>
        </section>

        <section className={`mt-7 rounded-lg border p-5 sm:p-6 ${darkMode ? 'border-white/10 bg-white/[0.035]' : 'border-slate-200 bg-white'}`}>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Banking & Payment FAQs</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {bankingPaymentCategoryFaqs.map(([question, answer]) => (
              <div key={question} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-black/20 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{question}</h3>
                <p className="mt-2 text-sm leading-6">{answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`mt-7 rounded-lg border p-5 ${darkMode ? 'border-white/10 bg-white/[0.035]' : 'border-slate-200 bg-white'}`}>
          <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Related categories</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {bankingPaymentRelatedCategoryIds.map(id => {
              const category = publicCategories.find(cat => cat.id === id || (id === 'productivity' && cat.id === 'time'));
              if (!category) return null;
              return (
                <button key={id} type="button" onClick={() => navigateToCategory(category.id)} className={`btn-3d rounded-lg px-3 py-2 text-sm font-semibold ${darkMode ? 'bg-white/[0.08] text-white' : 'bg-slate-50 text-slate-700'}`}>
                  {category.icon} {id === 'productivity' ? 'Productivity Tools' : category.name}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
