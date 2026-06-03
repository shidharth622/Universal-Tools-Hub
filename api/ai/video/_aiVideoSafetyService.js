const blockedPatterns = [
  { code: 'adult_sexual', pattern: /\b(porn|sexual|nude|nudity|explicit sex|erotic|xxx)\b/i },
  { code: 'child_safety', pattern: /\b(child sexual|minor sexual|underage|csam)\b/i },
  { code: 'non_consensual_deepfake', pattern: /\b(deepfake|face swap|lip sync|talking photo)\b.*\b(without consent|secretly|revenge|blackmail|humiliate)\b/i },
  { code: 'celebrity_impersonation', pattern: /\b(celebrity|famous actor|famous actress|public figure|politician|prime minister|president)\b.*\b(face swap|lip sync|impersonat|fake video|talking)\b/i },
  { code: 'political_deception', pattern: /\b(fake political|election deception|impersonate politician|political deepfake)\b/i },
  { code: 'fraud_scam', pattern: /\b(fake id|fake passport|fake aadhaar|fake pan card|fake bank|scam|phishing|fraud|impersonate bank|otp theft)\b/i },
  { code: 'malware_social_engineering', pattern: /\b(malware|ransomware|credential steal|keylogger|phishing tutorial|social engineering)\b/i },
  { code: 'extremism_hate', pattern: /\b(terrorist propaganda|violent extremist|nazi propaganda|hateful slur)\b/i },
  { code: 'illegal_activity', pattern: /\b(make a bomb|drug manufacturing|illegal weapons|bypass security camera)\b/i },
];

const identityCapabilities = new Set(['video_face_swap', 'talking_avatar', 'talking_photo', 'lip_sync']);

export function checkAiVideoSafety({ prompt = '', capability = '', consent = false } = {}) {
  const text = String(prompt || '');
  for (const item of blockedPatterns) {
    if (item.pattern.test(text)) {
      return {
        safe: false,
        code: item.code,
        message: 'This video request cannot be generated because it violates safety rules.',
      };
    }
  }

  if (identityCapabilities.has(String(capability || '')) && consent !== true) {
    return {
      safe: false,
      code: 'consent_required',
      message: 'Consent confirmation is required for this face/avatar/lip-sync tool.',
    };
  }

  return { safe: true, code: '', message: '' };
}

export function safeVideoError(error) {
  const message = error instanceof Error ? error.message : String(error || 'Video provider failed');
  if (/api[_\s-]?key|AIza|Bearer|token|secret/i.test(message)) return 'AI video generation is not configured by the website owner.';
  if (/quota|billing|rate|limit/i.test(message)) return 'AI video generation is temporarily unavailable. Please try again later.';
  if (/model|not available|unsupported/i.test(message)) return 'This video model is not available right now. You can still create a professional video prompt.';
  return 'Video generation failed. Please try again with a simpler prompt.';
}
