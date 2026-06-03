import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { usePublicData } from '../context/PublicDataContext';
import { globalCountries } from '../data/countries';
import { globalCurrencies } from '../data/currencies';
import {
  createPaymentCheckout,
  createPaymentPortal,
  getPaymentHistory,
  getPaymentPlans,
  verifyPayment,
  type CheckoutResponse,
  type PaymentPlan,
} from '../utils/payments';

function parseHashQuery(hash: string) {
  const idx = hash.indexOf('?');
  if (idx === -1) return new URLSearchParams();
  return new URLSearchParams(hash.slice(idx + 1));
}

type Invoice = {
  id: string;
  number: string | null;
  status: string | null;
  amountPaid: number;
  currency: string;
  hostedInvoiceUrl: string | null;
  invoicePdf: string | null;
  created: number;
};

export default function PremiumPage() {
  const {
    darkMode,
    premiumActive,
    premiumLoading,
    superAdminTestBypassActive,
    premiumCustomerId,
    setPremiumCustomerId,
    refreshPremiumStatus,
    country,
    setCountry,
    currency,
    setCurrency,
    formatCurrency,
    convertAmount,
    exchangeApiStatus,
    exchangeApiMessage,
    navigateToPage,
  } = useApp();
  const { user } = useAuth();
  const { plans } = usePublicData();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [paymentPlans, setPaymentPlans] = useState<PaymentPlan[]>([]);
  const [providers, setProviders] = useState<Record<string, boolean>>({});
  const [selectedProvider, setSelectedProvider] = useState('');
  const [paymentRegionMessage, setPaymentRegionMessage] = useState('');

  const freePlan = plans.find(item => item.id === 'free' || item.name.toLowerCase().includes('free'));
  const monthlyPlan = plans.find(item => item.checkoutPlan === 'monthly' || item.interval === 'monthly' || item.id.includes('monthly'));
  const yearlyPlan = plans.find(item => item.checkoutPlan === 'yearly' || item.interval === 'yearly' || item.id.includes('yearly'));
  const selectedPlanConfig = plan === 'monthly' ? monthlyPlan : yearlyPlan;
  const backendSelectedPlan = paymentPlans.find(item => item.checkoutPlan === plan);
  const backendFreePlan = paymentPlans.find(item => item.checkoutPlan === 'free');
  const backendMonthlyPlan = paymentPlans.find(item => item.checkoutPlan === 'monthly');
  const backendYearlyPlan = paymentPlans.find(item => item.checkoutPlan === 'yearly');
  const monthlyUsd = Number(monthlyPlan?.priceUsd || monthlyPlan?.monthlyUsd || ((import.meta as any).env?.VITE_PREMIUM_MONTHLY_USD as string | undefined) || 4.99);
  const yearlyUsd = Number(yearlyPlan?.priceUsd || yearlyPlan?.yearlyUsd || ((import.meta as any).env?.VITE_PREMIUM_YEARLY_USD as string | undefined) || 39.99);
  const selectedUsd = plan === 'monthly' ? monthlyUsd : yearlyUsd;
  const yearlySavings = Math.max(0, monthlyUsd * 12 - yearlyUsd);
  const freeFeatures = freePlan?.features?.length ? freePlan.features : ['100+ tools access', 'AI assistant with configured limits', 'Copy/download after ad gate', 'Owner ads enabled'];
  const proFeatures = selectedPlanConfig?.features?.length ? selectedPlanConfig.features : ['No ads anywhere', 'No copy/download ad gate', 'Cleaner and faster experience', 'Billing portal and invoice history'];

  const formatPrice = (usd: number) => {
    const converted = convertAmount(usd, 'USD', currency);
    if (converted) return formatCurrency(converted.amount, currency, true);
    return formatCurrency(usd, 'USD', true);
  };
  const conversionUnavailable = currency !== 'USD' && !convertAmount(selectedUsd, 'USD', currency);
  const paymentProviderOptions = [
    { id: 'auto', label: 'Auto' },
    { id: 'stripe', label: 'Stripe Cards' },
    { id: 'razorpay', label: 'Razorpay India' },
    { id: 'paypal', label: 'PayPal' },
  ].filter(item => item.id === 'auto' || providers[item.id]);
  const displayPrice = (item?: PaymentPlan, fallbackUsd = 0) => {
    if (item?.price) return formatCurrency(item.price.amount, item.price.currency, true);
    return formatPrice(fallbackUsd);
  };
  const yearlySavingsDisplay = () => {
    const monthlyPrice = backendMonthlyPlan?.price;
    const yearlyPrice = backendYearlyPlan?.price;
    if (monthlyPrice && yearlyPrice && monthlyPrice.currency === yearlyPrice.currency) {
      const saved = Math.max(0, monthlyPrice.amount * 12 - yearlyPrice.amount);
      if (saved > 0) return formatCurrency(saved, yearlyPrice.currency, true);
    }
    return yearlySavings > 0 ? formatPrice(yearlySavings) : '';
  };
  const yearlySavingsText = yearlySavingsDisplay();
  const selectedDisplayPrice = displayPrice(backendSelectedPlan, selectedUsd);
  const freeDisplayPrice = displayPrice(backendFreePlan, 0);
  const backendConversionUnavailable = Boolean(backendSelectedPlan?.price?.source === 'fallback' && backendSelectedPlan.price.requestedCurrency && backendSelectedPlan.price.requestedCurrency !== backendSelectedPlan.price.currency);
  const staticPriceFallback = backendSelectedPlan?.price?.source === 'static-fallback';
  const showFallbackCurrencyWarning = backendConversionUnavailable || (conversionUnavailable && !backendSelectedPlan);

  const qp = useMemo(() => {
    const search = new URLSearchParams(window.location.search);
    const hash = parseHashQuery(window.location.hash);
    hash.forEach((value, key) => search.set(key, value));
    return search;
  }, []);
  const sessionId = qp.get('session_id');
  const canceled = qp.get('canceled');

  useEffect(() => {
    if (canceled) setMsg('Payment canceled. You are still on the Free plan.');
  }, [canceled]);

  useEffect(() => {
    const verify = async () => {
      const provider = qp.get('provider') || (sessionId ? 'stripe' : '');
      const paypalToken = qp.get('token') || qp.get('subscription_id') || qp.get('ba_token');
      if (!sessionId && !paypalToken) return;
      setBusy(true);
      try {
        const res = await verifyPayment({
          provider,
          session_id: sessionId,
          token: paypalToken,
          subscription_id: qp.get('subscription_id'),
          plan: qp.get('plan') || plan,
          userId: user?.uid,
        });
        if (res.active && (res.accessToken || res.customerId)) {
          setPremiumCustomerId(res.accessToken || res.customerId || null);
          await refreshPremiumStatus();
          setMsg('Payment successful. Premium is active.');
        } else {
          setMsg(res.message || res.error || 'Payment could not be verified. Please try again.');
        }
      } catch {
        setMsg('Payment could not be verified. Please try again.');
      } finally {
        setBusy(false);
      }
    };
    verify().catch(() => {});
  }, [plan, qp, refreshPremiumStatus, sessionId, setPremiumCustomerId, user?.uid]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const data = await getPaymentPlans(country, currency);
        if (!alive) return;
        setPaymentPlans(data.plans || []);
        setProviders(data.providers || {});
        setSelectedProvider(prev => prev || data.defaultProvider || 'auto');
        setPaymentRegionMessage(data.message || '');
      } catch {
        if (!alive) return;
        setPaymentPlans([]);
        setProviders({});
        setPaymentRegionMessage('Payment plan API is not configured yet.');
      }
    };
    load().catch(() => {});
    return () => {
      alive = false;
    };
  }, [country, currency]);

  const loadRazorpayScript = () => new Promise<boolean>(resolve => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const openRazorpayCheckout = async (checkout: CheckoutResponse) => {
    const ready = await loadRazorpayScript();
    if (!ready || !checkout.order || !checkout.keyId) {
      setMsg('Razorpay checkout could not load.');
      setBusy(false);
      return;
    }
    const Razorpay = (window as any).Razorpay;
    const options = {
      key: checkout.keyId,
      amount: checkout.order.amount,
      currency: checkout.order.currency,
      name: 'Universal Tools Hub',
      description: checkout.plan?.name || 'Premium plan',
      order_id: checkout.order.id,
      prefill: { email: user?.email || '' },
      handler: async (response: any) => {
        try {
          const verified = await verifyPayment({
            provider: 'razorpay',
            ...response,
            plan,
            userId: user?.uid,
            currency: checkout.order?.currency,
            amount: checkout.price?.amount,
          });
          if (verified.active && verified.accessToken) {
            setPremiumCustomerId(verified.accessToken);
            setMsg('Payment successful. Premium is active.');
            await refreshPremiumStatus();
          } else {
            setMsg(verified.message || verified.error || 'Razorpay payment could not be verified.');
          }
        } catch {
          setMsg('Razorpay payment could not be verified.');
        } finally {
          setBusy(false);
        }
      },
      modal: {
        ondismiss: () => {
          setMsg('Payment canceled. You are still on the Free plan.');
          setBusy(false);
        },
      },
    };
    new Razorpay(options).open();
  };

  const startCheckout = async () => {
    if (!user) {
      setMsg('Please sign in to upgrade and link billing to your account.');
      navigateToPage('login');
      return;
    }
    setBusy(true);
    setMsg('');
    try {
      const returnUrl = `${window.location.origin}/premium`;
      const res = await createPaymentCheckout({
        returnUrl,
        plan,
        provider: selectedProvider === 'auto' ? undefined : selectedProvider,
        country,
        currency,
        userId: user.uid,
        email: user.email,
      });
      if (!res.configured) {
        setMsg(res.message || 'Payment is not available in your region yet.');
        setBusy(false);
        return;
      }
      if (res.type === 'razorpay') {
        await openRazorpayCheckout(res);
        return;
      }
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      setMsg('Payment provider did not return a checkout URL.');
      setBusy(false);
    } catch {
      setMsg('Payment setup missing. Please check server env/config.');
      setBusy(false);
    }
  };

  const openPortal = async () => {
    if (!premiumCustomerId) {
      if (superAdminTestBypassActive) setMsg('Super admin test access is active. Billing portal needs a real provider customer/payment id.');
      return;
    }
    setBusy(true);
    setMsg('');
    try {
      const returnUrl = `${window.location.origin}/premium`;
      const res = await createPaymentPortal({ access: premiumCustomerId, customerId: premiumCustomerId?.startsWith('cus_') ? premiumCustomerId : null, returnUrl });
      window.location.href = res.url;
    } catch {
      setMsg('Billing portal could not open. Please check server config.');
      setBusy(false);
    }
  };

  const logoutDevice = () => {
    setPremiumCustomerId(null);
    setMsg('Premium session removed from this device.');
  };

  const loadPaymentHistory = async () => {
    if (!premiumCustomerId) {
      if (superAdminTestBypassActive) setMsg('Super admin test access is active. Payment history needs a real provider customer/payment id.');
      return;
    }
    setBusy(true);
    try {
      const data = await getPaymentHistory(premiumCustomerId);
      setInvoices(data.invoices);
      setMsg(data.invoices.length ? 'Payment history loaded.' : data.message || 'No invoices found yet.');
    } catch {
      setMsg('Payment history could not load.');
    } finally {
      setBusy(false);
    }
  };

  const Card = ({ children, highlight = false }: { children: React.ReactNode; highlight?: boolean }) => (
    <div className={`rounded-2xl border p-6 shadow-sm ${highlight ? darkMode ? 'bg-gray-800 border-purple-500/60' : 'bg-white border-purple-300' : darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="max-w-5xl mx-auto px-4">
        <div className="mb-6">
          <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Premium Plans</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Choose Free or Pro. Prices use verified backend/manual exchange rates only; checkout is never shown with fake conversion.
          </p>
        </div>

        <div className={`mb-6 grid gap-3 rounded-2xl border p-4 md:grid-cols-3 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <label className="text-xs font-semibold uppercase tracking-wide">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Country</span>
            <select
              value={country}
              onChange={event => setCountry(event.target.value)}
              className={`mt-2 w-full rounded-xl border px-3 py-2 text-sm outline-none ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-200 bg-gray-50 text-gray-900'}`}
            >
              {globalCountries.map(item => <option key={item.countryCode} value={item.countryCode}>{item.name}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold uppercase tracking-wide">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Currency</span>
            <select
              value={currency}
              onChange={event => setCurrency(event.target.value)}
              className={`mt-2 w-full rounded-xl border px-3 py-2 text-sm outline-none ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-200 bg-gray-50 text-gray-900'}`}
            >
              {globalCurrencies.filter(item => item.enabled).map(item => <option key={item.code} value={item.code}>{item.code} - {item.name}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold uppercase tracking-wide">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Payment method</span>
            <select
              value={selectedProvider || 'auto'}
              onChange={event => setSelectedProvider(event.target.value)}
              className={`mt-2 w-full rounded-xl border px-3 py-2 text-sm outline-none ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-200 bg-gray-50 text-gray-900'}`}
            >
              {paymentProviderOptions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          {paymentRegionMessage && (
            <div className="md:col-span-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-300">
              {paymentRegionMessage}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card>
            <div className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{freePlan?.name || 'Free Plan'}</div>
            <div className={`text-4xl font-extrabold mt-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{freeDisplayPrice}</div>
            <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{freePlan?.description || 'Best for trying all tools with ads.'}</p>
            <ul className={`mt-5 space-y-2 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {freeFeatures.map(feature => <li key={feature}>{feature}</li>)}
            </ul>
          </Card>

          <Card highlight>
            <div className="flex items-center justify-between gap-3">
              <div className={`text-sm font-semibold ${darkMode ? 'text-purple-300' : 'text-purple-600'}`}>{selectedPlanConfig?.name || 'Pro Plan'}</div>
              <span className="px-2 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold">{selectedPlanConfig?.badge || 'POPULAR'}</span>
            </div>
            <div className={`text-4xl font-extrabold mt-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {selectedDisplayPrice}
              <span className={`text-sm font-semibold ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>/{plan === 'monthly' ? 'month' : 'year'}</span>
            </div>
            {plan === 'yearly' && yearlySavingsText && <div className="text-sm text-green-500 mt-1">Save {yearlySavingsText} per year</div>}
            {showFallbackCurrencyWarning && (
              <div className="mt-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-300">
                {exchangeApiStatus === 'missing' ? exchangeApiMessage : 'Selected currency conversion is unavailable right now.'} Checkout will use the provider-safe fallback currency.
              </div>
            )}
            {staticPriceFallback && (
              <div className="mt-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-700 dark:text-cyan-200">
                Local currency display uses built-in fallback rates until live exchange API is configured.
              </div>
            )}
            <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{selectedPlanConfig?.description || 'Best for creators, marketers, students, and businesses.'}</p>
            <ul className={`mt-5 space-y-2 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {proFeatures.map(feature => <li key={feature}>{feature}</li>)}
            </ul>
          </Card>
        </div>

        <Card>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Status</div>
              <div className={`text-xl font-bold ${premiumActive ? 'text-green-500' : darkMode ? 'text-white' : 'text-gray-900'}`}>
                {!user ? 'Sign in required' : premiumLoading ? 'Checking...' : superAdminTestBypassActive ? 'Super Admin Test Access' : premiumActive ? 'Premium Active' : 'Free Plan'}
              </div>
            </div>
            {!premiumActive ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className={`flex items-center rounded-xl p-1 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  {(['monthly', 'yearly'] as const).map(item => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPlan(item)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize ${plan === item ? darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900' : darkMode ? 'text-gray-300' : 'text-gray-600'}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <button onClick={startCheckout} disabled={busy} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold disabled:opacity-50">
                  Upgrade {selectedDisplayPrice}
                </button>
              </div>
            ) : (
              <button onClick={openPortal} disabled={busy} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold disabled:opacity-50">
                {superAdminTestBypassActive && !premiumCustomerId ? 'Test Access Active' : 'Manage Billing'}
              </button>
            )}
          </div>

          {superAdminTestBypassActive && (
            <div className="mt-4 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-700 dark:text-cyan-200">
              Super admin test bypass active: premium/ad/copy/download gates are skipped for UI testing. Real checkout, billing portal, invoices, and provider logs still need payment keys.
            </div>
          )}

          {!user && (
            <div className={`rounded-2xl border p-4 mt-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Sign in to link premium purchases to your account and access billing from any device.
              </div>
              <button onClick={() => navigateToPage('login')} className="mt-3 inline-flex items-center px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-500">
                Sign in to upgrade
              </button>
            </div>
          )}

          {msg && <div className={`text-sm mt-4 ${msg.includes('successful') || msg.includes('loaded') ? 'text-green-400' : 'text-yellow-400'}`}>{msg}</div>}

          {user && (premiumCustomerId || superAdminTestBypassActive) && (
            <div className="space-y-3 mt-5">
              <div className="flex flex-wrap gap-3">
                <button onClick={loadPaymentHistory} disabled={busy} className={`text-sm underline ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
                  Load payment history
                </button>
                <button onClick={logoutDevice} className={`text-sm underline ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
                  Logout premium on this device
                </button>
              </div>
              {invoices.length > 0 && (
                <div className={`rounded-xl border overflow-hidden ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  {invoices.map(invoice => (
                    <div key={invoice.id} className={`flex items-center justify-between gap-3 p-3 border-b last:border-0 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                      <div>
                        <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{invoice.number || invoice.id}</div>
                        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {invoice.status} - {formatCurrency(invoice.amountPaid / 100, invoice.currency.toUpperCase(), true)}
                        </div>
                      </div>
                      {(invoice.hostedInvoiceUrl || invoice.invoicePdf) && (
                        <a href={invoice.hostedInvoiceUrl || invoice.invoicePdf || '#'} target="_blank" rel="noreferrer" className="text-xs font-semibold text-purple-500 hover:underline">
                          Invoice
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
