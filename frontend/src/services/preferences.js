export const essential = { necessary: true, analytics: false, functional: false, marketing: false };
export const optional = { necessary: true, analytics: true, functional: true, marketing: true };

export function readPreferences() {
  try {
    if (localStorage.getItem('careerpilot_privacy_consent') === 'essential') return essential;
    const saved = JSON.parse(localStorage.getItem('careerpilot_privacy_prefs') ||
      localStorage.getItem('careerpilot_cookie_prefs') || 'null');
    return { necessary: true, analytics: saved?.analytics === true,
      functional: saved?.functional === true, marketing: saved?.marketing === true };
  } catch { return essential; }
}

export function savePreferences(value) {
  try {
    localStorage.setItem('careerpilot_privacy_prefs', JSON.stringify(value));
    localStorage.setItem('careerpilot_privacy_consent',
      value.analytics || value.functional || value.marketing ? 'custom' : 'essential');
    localStorage.removeItem('careerpilot_cookie_prefs');
    return true;
  } catch { return false; }
}
