export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

export type PasswordStrength = {
  score: number;
  label: 'Weak' | 'Medium' | 'Strong';
  hints: string[];
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export function isValidEmail(email: string) {
  return emailPattern.test(email.trim());
}

export function isValidPhotoUrl(url: string) {
  return !url.trim() || urlPattern.test(url.trim());
}

export function getPasswordStrength(password: string): PasswordStrength {
  const hints: string[] = [];
  let score = 0;

  if (password.length >= 8) score += 1;
  else hints.push('Password kam se kam 8 characters ka hona chahiye.');

  if (/[A-Z]/.test(password)) score += 1;
  else hints.push('Ek uppercase letter add karo.');

  if (/[a-z]/.test(password)) score += 1;
  else hints.push('Ek lowercase letter add karo.');

  if (/\d/.test(password)) score += 1;
  else hints.push('Ek number add karo.');

  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  else hints.push('Ek special character add karo.');

  return {
    score,
    label: score >= 5 ? 'Strong' : score >= 3 ? 'Medium' : 'Weak',
    hints,
  };
}

export function validateSignupForm(values: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}): ValidationResult {
  const errors: string[] = [];
  if (values.name.trim().length < 2) errors.push('Name kam se kam 2 characters ka hona chahiye.');
  if (!isValidEmail(values.email)) errors.push('Valid email address enter karo.');
  const strength = getPasswordStrength(values.password);
  if (strength.score < 5) errors.push('Strong password chahiye: uppercase, lowercase, number aur special character add karo.');
  if (values.password !== values.confirmPassword) errors.push('Password aur confirm password match nahi kar rahe.');
  if (!values.acceptedTerms) errors.push('Terms aur Privacy Policy accept karna zaruri hai.');
  return { valid: errors.length === 0, errors };
}

export function validateLoginForm(values: { email: string; password: string }): ValidationResult {
  const errors: string[] = [];
  if (!isValidEmail(values.email)) errors.push('Valid email address enter karo.');
  if (!values.password) errors.push('Password required hai.');
  return { valid: errors.length === 0, errors };
}

export function validateResetPasswordForm(email: string): ValidationResult {
  const errors = isValidEmail(email) ? [] : ['Reset link ke liye valid email address enter karo.'];
  return { valid: errors.length === 0, errors };
}

export function validateProfileForm(values: { name: string; photoURL?: string }): ValidationResult {
  const errors: string[] = [];
  if (values.name.trim().length < 2) errors.push('Name kam se kam 2 characters ka hona chahiye.');
  if (values.photoURL && !isValidPhotoUrl(values.photoURL)) errors.push('Photo URL valid https link hona chahiye.');
  return { valid: errors.length === 0, errors };
}
