import type { AssistantProfile } from '../../data/assistantProfiles';
import { getLanguageByCode } from '../../data/languages';

export type AssistantLanguageMode = 'selected' | 'auto' | 'mixed';

export interface DetectedAssistantLanguage {
  detectedLanguage: string;
  locale: string;
  confidence: number;
}

const FALLBACK_LANGUAGE = 'en';

const hinglishWords = /\b(karo|karna|kaise|mujhe|mera|meri|mere|paisa|paise|rupaye|rupees|banao|banavo|chahiye|hai|hoon|hoga|hogi|ke liye|batao|calculate karo|prompt banao|text banao)\b/i;
const gujaratiEnglishWords = /\b(tame|tamne|mane|mara|mari|shu|kem|banavo|karvu|karjo|chhe|nathi|aapo|ganatri|rupiya)\b/i;

export function normalizeAssistantLanguage(language?: string) {
  const value = String(language || '').trim().toLowerCase();
  if (!value || value === 'auto') return 'auto';
  if (value === 'gujarati-english' || value === 'gujlish') return 'gujarati-english';
  if (value === 'gujarati') return 'gu';
  if (value === 'hindi') return 'hi';
  if (value === 'english') return 'en';
  return value;
}

export function detectUserLanguage(input: string): DetectedAssistantLanguage {
  const text = input.trim();
  const lower = text.toLowerCase();
  if (!text) return { detectedLanguage: FALLBACK_LANGUAGE, locale: 'en-US', confidence: 0.3 };
  if (/[\u0A80-\u0AFF]/.test(text)) return { detectedLanguage: 'gu', locale: 'gu-IN', confidence: 0.92 };
  if (/[\u0900-\u097F]/.test(text)) return { detectedLanguage: 'hi', locale: 'hi-IN', confidence: 0.9 };
  if (/[\u0600-\u06FF]/.test(text)) return { detectedLanguage: 'ar', locale: 'ar-SA', confidence: 0.85 };
  if (gujaratiEnglishWords.test(lower)) return { detectedLanguage: 'gujarati-english', locale: 'gu-IN', confidence: 0.78 };
  if (hinglishWords.test(lower)) return { detectedLanguage: 'hinglish', locale: 'en-IN', confidence: 0.8 };
  if (/\b(el|la|los|para|como|quiero|generar|calcular|dinero|precio)\b/i.test(lower)) return { detectedLanguage: 'es', locale: 'es-ES', confidence: 0.62 };
  if (/\b(le|la|les|pour|comment|je veux|calculer|argent|prix)\b/i.test(lower)) return { detectedLanguage: 'fr', locale: 'fr-FR', confidence: 0.62 };
  return { detectedLanguage: 'en', locale: 'en-US', confidence: 0.7 };
}

export function detectAssistantLanguage(input: string) {
  return detectUserLanguage(input).detectedLanguage;
}

export function resolveAssistantLanguage({
  selectedLanguage,
  message,
  mode = 'mixed',
}: {
  selectedLanguage?: string;
  message?: string;
  mode?: AssistantLanguageMode;
}) {
  const selected = normalizeAssistantLanguage(selectedLanguage);
  const detected = detectUserLanguage(message || '');
  if (mode === 'auto') return detected.detectedLanguage;
  if (mode === 'selected') return selected === 'auto' ? detected.detectedLanguage : selected;
  if (selected === 'auto') return detected.detectedLanguage;
  if (message && detected.confidence >= 0.86 && detected.detectedLanguage !== selected) return detected.detectedLanguage;
  return selected;
}

export function localeForAssistantLanguage(language?: string, fallbackLocale = 'en-US') {
  const normalized = normalizeAssistantLanguage(language);
  if (normalized === 'auto') return fallbackLocale;
  if (normalized === 'gujarati-english') return 'gu-IN';
  const profile = getLanguageByCode(normalized);
  return profile?.locale || fallbackLocale;
}

export function voiceLocaleForLanguage(language?: string, fallbackLocale = 'en-US') {
  const normalized = normalizeAssistantLanguage(language);
  if (normalized === 'auto') return fallbackLocale;
  if (normalized === 'gujarati-english') return 'gu-IN';
  const profile = getLanguageByCode(normalized);
  return profile?.voiceLocale || profile?.locale || fallbackLocale;
}

const translations: Record<string, Record<string, string>> = {
  en: {
    'assistant.backendMissing': 'AI backend is not connected yet. Local tool helper mode is available.',
    'assistant.localMode': 'Local tool helper mode',
    'assistant.backendMode': 'Backend-ready AI mode',
    'assistant.ready': 'Ready',
    'assistant.apiNotice': 'This assistant can run local website tools. Live/API tasks need backend keys in the backend environment.',
    'assistant.placeholder': 'Type or speak a task...',
    'assistant.listening': 'Listening...',
    'assistant.send': 'Send',
    'assistant.voice': 'Voice',
    'assistant.voiceInput': 'Voice input',
    'assistant.stopSpeaking': 'Stop',
    'assistant.replay': 'Replay',
    'assistant.try': 'Try',
    'assistant.settings': 'Assistant Settings',
    'assistant.savedBrowserOnly': 'Saved in this browser only.',
    'assistant.profile': 'Assistant profile',
    'assistant.voiceReplies': 'Voice replies',
    'assistant.voiceRepliesHelp': 'Uses browser speechSynthesis when available.',
    'assistant.languagePreference': 'Language preference',
    'assistant.languageMode': 'Assistant language mode',
    'assistant.languageModeHelp': 'Selected uses your chosen language. Auto follows the message. Mixed is smart default.',
    'assistant.voiceSpeed': 'Voice speed',
    'assistant.suggestions': 'Suggested prompts',
    'assistant.suggestionsHelp': 'Show quick task chips.',
    'assistant.saveChat': 'Save chat in this browser',
    'assistant.saveChatHelp': 'Sensitive text is not stored intentionally.',
    'assistant.clearChat': 'Clear chat',
    'assistant.clearMemory': 'Clear local assistant memory',
    'assistant.usedTool': 'Used tool',
    'assistant.needsAttention': 'Needs attention',
    'assistant.copyResult': 'Copy result',
    'assistant.downloadResult': 'Download result',
    'assistant.openTool': 'Open full tool',
    'assistant.runAgain': 'Run again',
    'assistant.inputs': 'Inputs',
    'assistant.userRequest': 'User request',
    'assistant.copied': 'Copied',
    'assistant.copyFailed': 'Copy failed',
    'assistant.downloaded': 'Downloaded',
    'assistant.downloadFailed': 'Download failed',
    'assistant.missingInputs': 'I need a few details. The required inputs are shown below.',
    'assistant.calculationDone': 'I used {toolCount} website tool.',
    'assistant.calculationDonePlural': 'I used {toolCount} website tools.',
    'assistant.guide': '{name} is ready. The AI backend is not connected yet, but local tool helper mode is available. You can ask for EMI, UPI format checks, product copy, SEO content, image/video prompts, wedding text, planners, checklists, and domain ideas.',
    'assistant.safetyWarning': 'Never share OTP, UPI PIN, CVV, or passwords. I cannot handle sensitive banking data.',
    'assistant.voiceUnsupported': 'Voice input is not supported in this browser. Please type your message.',
    'assistant.micPermissionDenied': 'Mic permission denied. You can still type your message.',
    'assistant.speechError': 'Speech recognition error. Please try again or type your message.',
    'assistant.speechStartError': 'Voice input could not start. Please try again or type your message.',
    'assistant.ttsUnsupported': 'Text-to-speech is not supported in this browser.',
    'assistant.ttsFailed': 'Voice reply failed. Text reply is still available.',
    'assistant.voiceFallback': 'Selected language voice is not available in this browser. Using default voice.',
    'assistant.apiRequired': 'This tool needs API integration for live results.',
    'assistant.requiredSetup': 'Required setup',
    'assistant.noFakeResult': 'No fake API/live result was shown.',
    'assistant.toolFound': 'Tool helper available',
    'assistant.toolFoundSummary': 'I found {toolName}. Open the full tool to use its complete UI.',
    'assistant.toolNotLocal': 'This tool is not locally executable by the assistant yet.',
    'assistant.executionError': 'Tool execution error',
    'assistant.validInputs': 'Please provide valid inputs.',
    'assistant.requiredDetails': 'Please provide required details.',
    'assistant.empty': 'Please type your question or task.',
    'assistant.tooLong': 'Message is too long. Please send a shorter request.',
    'assistant.voiceMode': 'Voice Mode',
    'assistant.toolUsage': 'Tool Usage',
    'assistant.recentResults': 'Recent Results',
    'assistant.generatedAt': 'Generated',
    'assistant.currency': 'Currency',
    'assistant.locale': 'Locale',
    'result.monthlyEmi': 'Monthly EMI',
    'result.totalInterest': 'Total Interest',
    'result.totalPayment': 'Total Payment',
    'result.principal': 'Principal',
    'result.amount': 'Amount',
    'result.interestRate': 'Interest Rate',
    'result.tenure': 'Tenure',
    'result.currency': 'Currency',
    'result.date': 'Date',
    'result.status': 'Status',
    'result.warning': 'Warning',
    'result.inputs': 'Inputs',
    'result.bankCode': 'Bank code',
    'result.branchCode': 'Branch code',
    'result.normalizedIfsc': 'Normalized IFSC',
    'result.normalizedUpi': 'Normalized UPI',
    'result.username': 'Username',
    'result.handle': 'Handle',
    'result.requiredSetup': 'Required setup',
  },
  hinglish: {
    'assistant.backendMissing': 'AI backend abhi connected nahi hai. Local tool helper mode available hai.',
    'assistant.localMode': 'Local tool helper mode',
    'assistant.backendMode': 'Backend-ready AI mode',
    'assistant.ready': 'Ready',
    'assistant.apiNotice': 'Assistant local website tools chala sakta hai. Live/API tasks ke liye backend environment me keys chahiye.',
    'assistant.placeholder': 'Task type ya speak karo...',
    'assistant.listening': 'Listening...',
    'assistant.send': 'Send',
    'assistant.voice': 'Voice',
    'assistant.voiceInput': 'Voice input',
    'assistant.stopSpeaking': 'Stop',
    'assistant.replay': 'Replay',
    'assistant.try': 'Try',
    'assistant.settings': 'Assistant Settings',
    'assistant.savedBrowserOnly': 'Sirf is browser me saved.',
    'assistant.profile': 'Assistant profile',
    'assistant.voiceReplies': 'Voice replies',
    'assistant.voiceRepliesHelp': 'Browser speechSynthesis available ho to use hota hai.',
    'assistant.languagePreference': 'Language preference',
    'assistant.languageMode': 'Assistant language mode',
    'assistant.languageModeHelp': 'Selected chosen language use karta hai. Auto message follow karta hai. Mixed smart default hai.',
    'assistant.voiceSpeed': 'Voice speed',
    'assistant.suggestions': 'Suggested prompts',
    'assistant.suggestionsHelp': 'Quick task chips dikhaye.',
    'assistant.saveChat': 'Chat is browser me save karo',
    'assistant.saveChatHelp': 'Sensitive text intentionally store nahi hota.',
    'assistant.clearChat': 'Clear chat',
    'assistant.clearMemory': 'Clear local assistant memory',
    'assistant.usedTool': 'Used tool',
    'assistant.needsAttention': 'Details chahiye',
    'assistant.copyResult': 'Copy result',
    'assistant.downloadResult': 'Download result',
    'assistant.openTool': 'Full tool kholo',
    'assistant.runAgain': 'Phir run karo',
    'assistant.inputs': 'Inputs',
    'assistant.userRequest': 'User request',
    'assistant.copied': 'Copied',
    'assistant.copyFailed': 'Copy failed',
    'assistant.downloaded': 'Downloaded',
    'assistant.downloadFailed': 'Download failed',
    'assistant.missingInputs': 'Mujhe kuch details chahiye. Neeche required input dikh raha hai.',
    'assistant.calculationDone': 'Maine {toolCount} website tool use kiya.',
    'assistant.calculationDonePlural': 'Maine {toolCount} website tools use kiye.',
    'assistant.guide': '{name} yahan ready hai. AI backend abhi connected nahi hai, lekin local tool helper mode available hai. Aap EMI, UPI format, product copy, SEO content, image/video prompts, wedding text, planner, checklist, domain ideas jaise tasks directly bol sakte ho.',
    'assistant.safetyWarning': 'OTP, UPI PIN, CVV ya password kabhi share mat karo. Main sensitive banking data handle nahi kar sakta.',
    'assistant.voiceUnsupported': 'Voice input is browser me supported nahi hai. Please message type karo.',
    'assistant.micPermissionDenied': 'Mic permission denied. Aap abhi bhi message type kar sakte ho.',
    'assistant.speechError': 'Speech recognition error. Please dobara try karo ya type karo.',
    'assistant.speechStartError': 'Voice input start nahi ho paya. Please dobara try karo ya type karo.',
    'assistant.ttsUnsupported': 'Text-to-speech is browser me supported nahi hai.',
    'assistant.ttsFailed': 'Voice reply fail ho gaya. Text reply available hai.',
    'assistant.voiceFallback': 'Selected language voice is browser me available nahi hai. Default voice use ho rahi hai.',
    'assistant.apiRequired': 'Is tool ko live result ke liye backend/API integration chahiye.',
    'assistant.requiredSetup': 'Required setup',
    'assistant.noFakeResult': 'Fake API/live result nahi dikhaya gaya.',
    'assistant.toolFound': 'Tool helper available',
    'assistant.toolFoundSummary': 'Maine {toolName} find kiya. Complete UI ke liye full tool kholo.',
    'assistant.toolNotLocal': 'Ye tool assistant se locally executable nahi hai abhi.',
    'assistant.executionError': 'Tool execution error',
    'assistant.validInputs': 'Please valid inputs do.',
    'assistant.requiredDetails': 'Please required details do.',
    'assistant.empty': 'Please apna question ya task type karo.',
    'assistant.tooLong': 'Message bahut long hai. Please shorter request bhejo.',
    'assistant.voiceMode': 'Voice Mode',
    'assistant.toolUsage': 'Tool Usage',
    'assistant.recentResults': 'Recent Results',
    'assistant.generatedAt': 'Generated',
    'assistant.currency': 'Currency',
    'assistant.locale': 'Locale',
    'result.monthlyEmi': 'Monthly EMI',
    'result.totalInterest': 'Total Interest',
    'result.totalPayment': 'Total Payment',
    'result.principal': 'Principal',
    'result.amount': 'Amount',
    'result.interestRate': 'Interest Rate',
    'result.tenure': 'Tenure',
    'result.currency': 'Currency',
    'result.date': 'Date',
    'result.status': 'Status',
    'result.warning': 'Warning',
    'result.inputs': 'Inputs',
  },
  hi: {
    'assistant.backendMissing': 'AI backend अभी connected नहीं है। Local tool helper mode उपलब्ध है।',
    'assistant.localMode': 'Local tool helper mode',
    'assistant.backendMode': 'Backend-ready AI mode',
    'assistant.ready': 'तैयार',
    'assistant.apiNotice': 'यह assistant local website tools चला सकता है। Live/API tasks के लिए backend environment में keys चाहिए।',
    'assistant.placeholder': 'Task type करें या बोलें...',
    'assistant.listening': 'सुन रहा है...',
    'assistant.send': 'भेजें',
    'assistant.voice': 'Voice',
    'assistant.voiceInput': 'Voice input',
    'assistant.stopSpeaking': 'रोकें',
    'assistant.replay': 'फिर सुनें',
    'assistant.try': 'Try करें',
    'assistant.settings': 'Assistant Settings',
    'assistant.savedBrowserOnly': 'केवल इस browser में saved.',
    'assistant.profile': 'Assistant profile',
    'assistant.voiceReplies': 'Voice replies',
    'assistant.voiceRepliesHelp': 'Browser speechSynthesis उपलब्ध हो तो use होता है।',
    'assistant.languagePreference': 'Language preference',
    'assistant.languageMode': 'Assistant language mode',
    'assistant.languageModeHelp': 'Selected आपकी चुनी language use करता है। Auto message follow करता है। Mixed smart default है।',
    'assistant.voiceSpeed': 'Voice speed',
    'assistant.suggestions': 'Suggested prompts',
    'assistant.suggestionsHelp': 'Quick task chips दिखाएं।',
    'assistant.saveChat': 'Chat इस browser में save करें',
    'assistant.saveChatHelp': 'Sensitive text intentionally store नहीं होता।',
    'assistant.clearChat': 'Chat clear करें',
    'assistant.clearMemory': 'Local assistant memory clear करें',
    'assistant.usedTool': 'Used tool',
    'assistant.needsAttention': 'ध्यान चाहिए',
    'assistant.copyResult': 'Result copy करें',
    'assistant.downloadResult': 'Result download करें',
    'assistant.openTool': 'Full tool खोलें',
    'assistant.runAgain': 'फिर run करें',
    'assistant.inputs': 'Inputs',
    'assistant.userRequest': 'User request',
    'assistant.copied': 'Copied',
    'assistant.copyFailed': 'Copy failed',
    'assistant.downloaded': 'Downloaded',
    'assistant.downloadFailed': 'Download failed',
    'assistant.missingInputs': 'मुझे कुछ details चाहिए। Required inputs नीचे दिख रहे हैं।',
    'assistant.calculationDone': 'मैंने {toolCount} website tool use किया।',
    'assistant.calculationDonePlural': 'मैंने {toolCount} website tools use किए।',
    'assistant.guide': '{name} ready है। AI backend अभी connected नहीं है, लेकिन local tool helper mode available है। आप EMI, UPI format, product copy, SEO content, image/video prompts, wedding text, planner, checklist, domain ideas जैसे tasks directly बोल सकते हैं।',
    'assistant.safetyWarning': 'OTP, UPI PIN, CVV या password कभी share न करें। मैं sensitive banking data handle नहीं कर सकता।',
    'assistant.voiceUnsupported': 'Voice input इस browser में supported नहीं है। कृपया message type करें।',
    'assistant.micPermissionDenied': 'Mic permission denied. आप अभी भी message type कर सकते हैं।',
    'assistant.speechError': 'Speech recognition error. कृपया फिर try करें या type करें।',
    'assistant.speechStartError': 'Voice input start नहीं हो पाया। कृपया फिर try करें या type करें।',
    'assistant.ttsUnsupported': 'Text-to-speech इस browser में supported नहीं है।',
    'assistant.ttsFailed': 'Voice reply failed. Text reply available है।',
    'assistant.voiceFallback': 'Selected language voice इस browser में available नहीं है। Default voice use हो रही है।',
    'assistant.apiRequired': 'इस tool को live results के लिए backend/API integration चाहिए।',
    'assistant.requiredSetup': 'Required setup',
    'assistant.noFakeResult': 'Fake API/live result नहीं दिखाया गया।',
    'assistant.toolFound': 'Tool helper available',
    'assistant.toolFoundSummary': 'मैंने {toolName} find किया। Complete UI के लिए full tool खोलें।',
    'assistant.toolNotLocal': 'यह tool assistant से locally executable नहीं है अभी।',
    'assistant.executionError': 'Tool execution error',
    'assistant.validInputs': 'कृपया valid inputs दें।',
    'assistant.requiredDetails': 'कृपया required details दें।',
    'assistant.empty': 'कृपया अपना question या task type करें।',
    'assistant.tooLong': 'Message बहुत long है। कृपया shorter request भेजें।',
    'assistant.voiceMode': 'Voice Mode',
    'assistant.toolUsage': 'Tool Usage',
    'assistant.recentResults': 'Recent Results',
    'assistant.generatedAt': 'Generated',
    'assistant.currency': 'Currency',
    'assistant.locale': 'Locale',
    'result.monthlyEmi': 'मासिक EMI',
    'result.totalInterest': 'कुल ब्याज',
    'result.totalPayment': 'कुल भुगतान',
    'result.principal': 'Principal',
    'result.amount': 'Amount',
    'result.interestRate': 'Interest Rate',
    'result.tenure': 'Tenure',
    'result.currency': 'Currency',
    'result.date': 'Date',
    'result.status': 'Status',
    'result.warning': 'Warning',
    'result.inputs': 'Inputs',
  },
  gu: {
    'assistant.backendMissing': 'AI backend હજી connect નથી. Local tool helper mode available છે.',
    'assistant.localMode': 'Local tool helper mode',
    'assistant.backendMode': 'Backend-ready AI mode',
    'assistant.ready': 'તૈયાર',
    'assistant.apiNotice': 'આ assistant local website tools ચલાવી શકે છે. Live/API tasks માટે backend environment માં keys જોઈએ.',
    'assistant.placeholder': 'Task type કરો કે speak કરો...',
    'assistant.listening': 'સાંભળી રહ્યું છે...',
    'assistant.send': 'મોકલો',
    'assistant.voice': 'Voice',
    'assistant.voiceInput': 'Voice input',
    'assistant.stopSpeaking': 'રોકો',
    'assistant.replay': 'ફરી સાંભળો',
    'assistant.try': 'Try કરો',
    'assistant.settings': 'Assistant Settings',
    'assistant.savedBrowserOnly': 'ફક્ત આ browser માં saved.',
    'assistant.profile': 'Assistant profile',
    'assistant.voiceReplies': 'Voice replies',
    'assistant.voiceRepliesHelp': 'Browser speechSynthesis available હોય તો use થાય છે.',
    'assistant.languagePreference': 'Language preference',
    'assistant.languageMode': 'Assistant language mode',
    'assistant.languageModeHelp': 'Selected તમારી chosen language use કરે છે. Auto message follow કરે છે. Mixed smart default છે.',
    'assistant.voiceSpeed': 'Voice speed',
    'assistant.suggestions': 'Suggested prompts',
    'assistant.suggestionsHelp': 'Quick task chips બતાવો.',
    'assistant.saveChat': 'Chat આ browser માં save કરો',
    'assistant.saveChatHelp': 'Sensitive text intentionally store થતું નથી.',
    'assistant.clearChat': 'Chat clear કરો',
    'assistant.clearMemory': 'Local assistant memory clear કરો',
    'assistant.usedTool': 'Used tool',
    'assistant.needsAttention': 'Details જોઈએ',
    'assistant.copyResult': 'Result copy કરો',
    'assistant.downloadResult': 'Result download કરો',
    'assistant.openTool': 'Full tool ખોલો',
    'assistant.runAgain': 'ફરી run કરો',
    'assistant.inputs': 'Inputs',
    'assistant.userRequest': 'User request',
    'assistant.copied': 'Copied',
    'assistant.copyFailed': 'Copy failed',
    'assistant.downloaded': 'Downloaded',
    'assistant.downloadFailed': 'Download failed',
    'assistant.missingInputs': 'મને કેટલીક details જોઈએ. Required inputs નીચે બતાવ્યા છે.',
    'assistant.calculationDone': 'મેં {toolCount} website tool use કર્યું.',
    'assistant.calculationDonePlural': 'મેં {toolCount} website tools use કર્યા.',
    'assistant.guide': '{name} ready છે. AI backend હજી connected નથી, પરંતુ local tool helper mode available છે. તમે EMI, UPI format, product copy, SEO content, image/video prompts, wedding text, planner, checklist, domain ideas જેવા tasks directly કહી શકો છો.',
    'assistant.safetyWarning': 'OTP, UPI PIN, CVV કે password ક્યારેય share ન કરો. હું sensitive banking data handle કરી શકતો નથી.',
    'assistant.voiceUnsupported': 'Voice input આ browser માં supported નથી. કૃપા કરીને message type કરો.',
    'assistant.micPermissionDenied': 'Mic permission denied. તમે હજી message type કરી શકો છો.',
    'assistant.speechError': 'Speech recognition error. ફરી try કરો કે type કરો.',
    'assistant.speechStartError': 'Voice input start ન થઈ શક્યો. ફરી try કરો કે type કરો.',
    'assistant.ttsUnsupported': 'Text-to-speech આ browser માં supported નથી.',
    'assistant.ttsFailed': 'Voice reply failed. Text reply available છે.',
    'assistant.voiceFallback': 'Selected language voice આ browser માં available નથી. Default voice use થાય છે.',
    'assistant.apiRequired': 'આ tool ને live results માટે backend/API integration જોઈએ.',
    'assistant.requiredSetup': 'Required setup',
    'assistant.noFakeResult': 'Fake API/live result બતાવવામાં આવ્યું નથી.',
    'assistant.toolFound': 'Tool helper available',
    'assistant.toolFoundSummary': 'મેં {toolName} find કર્યું. Complete UI માટે full tool ખોલો.',
    'assistant.toolNotLocal': 'આ tool assistant થી locally executable નથી હજી.',
    'assistant.executionError': 'Tool execution error',
    'assistant.validInputs': 'કૃપા કરીને valid inputs આપો.',
    'assistant.requiredDetails': 'કૃપા કરીને required details આપો.',
    'assistant.empty': 'કૃપા કરીને તમારો question કે task type કરો.',
    'assistant.tooLong': 'Message ખૂબ long છે. Shorter request મોકલો.',
    'assistant.voiceMode': 'Voice Mode',
    'assistant.toolUsage': 'Tool Usage',
    'assistant.recentResults': 'Recent Results',
    'assistant.generatedAt': 'Generated',
    'assistant.currency': 'Currency',
    'assistant.locale': 'Locale',
    'result.monthlyEmi': 'માસિક EMI',
    'result.totalInterest': 'કુલ વ્યાજ',
    'result.totalPayment': 'કુલ ચુકવણી',
    'result.principal': 'Principal',
    'result.amount': 'Amount',
    'result.interestRate': 'Interest Rate',
    'result.tenure': 'Tenure',
    'result.currency': 'Currency',
    'result.date': 'Date',
    'result.status': 'Status',
    'result.warning': 'Warning',
    'result.inputs': 'Inputs',
  },
};

function langKey(language?: string) {
  const normalized = normalizeAssistantLanguage(language);
  if (normalized === 'gujarati-english') return 'gu';
  if (translations[normalized]) return normalized;
  return FALLBACK_LANGUAGE;
}

export function assistantText(key: string, language?: string, variables: Record<string, string | number> = {}) {
  const table = translations[langKey(language)] || translations.en;
  const value = table[key] || translations.en[key] || key;
  return Object.entries(variables).reduce((text, [name, replacement]) => text.split(`{${name}}`).join(String(replacement)), value);
}

export function assistantBackendMissingMessage(language = 'hinglish') {
  return assistantText('assistant.backendMissing', language);
}

export function assistantSafetyWarning(language = 'hinglish') {
  return assistantText('assistant.safetyWarning', language);
}

const suggestionMap: Record<string, string[]> = {
  en: [
    'Calculate EMI',
    'Validate IFSC code',
    'Create UPI payment link',
    'Create YouTube thumbnail prompt',
    'Create video script',
    'Create image generation prompt',
    'Generate wedding invitation text',
    'Calculate travel budget',
    'Generate product description',
    'Create SEO meta title',
    'Create daily planner',
    'Create business plan',
    'Write resume summary',
    'Suggest domain names',
  ],
  hinglish: [
    'EMI calculate karo',
    'IFSC code validate karo',
    'UPI payment link banao',
    'YouTube thumbnail prompt banao',
    'Video script banao',
    'Image generation prompt banao',
    'Wedding invitation text banao',
    'Travel budget calculate karo',
    'Product description banao',
    'SEO meta title banao',
    'Daily planner banao',
    'Business plan banao',
    'Resume summary banao',
    'Domain name suggest karo',
  ],
  hi: [
    'EMI की गणना करें',
    'IFSC code validate करें',
    'UPI payment link बनाएं',
    'YouTube thumbnail prompt बनाएं',
    'Video script बनाएं',
    'Image generation prompt बनाएं',
    'शादी का invitation text बनाएं',
    'Travel budget calculate करें',
    'Product description बनाएं',
    'SEO meta title बनाएं',
    'Daily planner बनाएं',
    'Business plan बनाएं',
    'Resume summary लिखें',
    'Domain names suggest करें',
  ],
  gu: [
    'EMI calculate કરો',
    'IFSC code validate કરો',
    'UPI payment link બનાવો',
    'YouTube thumbnail prompt બનાવો',
    'Video script બનાવો',
    'Image generation prompt બનાવો',
    'Wedding invitation text બનાવો',
    'Travel budget calculate કરો',
    'Product description બનાવો',
    'SEO meta title બનાવો',
    'Daily planner બનાવો',
    'Business plan બનાવો',
    'Resume summary લખો',
    'Domain name suggest કરો',
  ],
};

export function localizedSuggestions(language?: string) {
  return suggestionMap[langKey(language)] || suggestionMap.en;
}

export function localizedGreeting(profile: AssistantProfile, language?: string) {
  const name = profile.name;
  const key = langKey(language);
  if (profile.id === 'kartik') {
    if (key === 'en') return `Hi, I am ${name}. What would you like to build, calculate, or improve?`;
    if (key === 'hi') return `Hi, main ${name} hoon. Aap kya calculate ya generate karna chahte hain?`;
    if (key === 'gu') return `Hi, main ${name} છું. તમે શું calculate કે generate કરાવવા માંગો છો?`;
    return `Hi, main ${name} hoon. Aap kya banana, calculate karna ya improve karna chahte ho?`;
  }
  if (key === 'en') return `Namaste, I am ${name}. You can type or speak any task.`;
  if (key === 'hi') return `Namaste, main ${name} hoon. Aap mujhe type ya voice se koi bhi task de sakte hain.`;
  if (key === 'gu') return `Namaste, main ${name} છું. તમે મને type કે voice થી task આપી શકો છો.`;
  return `Namaste, main ${name} hoon. Aap mujhe bolkar ya type karke koi bhi task de sakte ho.`;
}

const labelKeys: Record<string, string> = {
  'monthly emi': 'result.monthlyEmi',
  'total interest': 'result.totalInterest',
  'total payment': 'result.totalPayment',
  principal: 'result.principal',
  amount: 'result.amount',
  'interest rate': 'result.interestRate',
  tenure: 'result.tenure',
  currency: 'result.currency',
  date: 'result.date',
  status: 'result.status',
  warning: 'result.warning',
  inputs: 'result.inputs',
  'bank code': 'result.bankCode',
  'branch code': 'result.branchCode',
  'normalized ifsc': 'result.normalizedIfsc',
  'normalized upi': 'result.normalizedUpi',
  username: 'result.username',
  handle: 'result.handle',
  'required setup': 'result.requiredSetup',
};

export function localizedResultLabel(label: string, language?: string) {
  const key = labelKeys[label.toLowerCase()] || labelKeys[label.toLowerCase().replace(/[:：]$/, '')];
  return key ? assistantText(key, language) : label;
}
