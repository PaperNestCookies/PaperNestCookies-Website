/* Paper Nest Cookies — public-page traffic measurement only. */
(() => {
  'use strict';
  const id = 'G-GE6HLEXVFC';
  const preferenceKey = 'pnc-analytics-consent-v1';
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  const publicPaths = new Set(['/', '/cookies', '/order', '/gifts', '/events', '/faq', '/contact', '/gallery/']);
  if (location.protocol !== 'https:' || !['papernestcookies.com', 'www.papernestcookies.com'].includes(location.hostname)) return;
  let page;
  try { page = new URL(canonical); } catch { return; }
  if (page.origin !== 'https://papernestcookies.com') return;
  const isPublic = publicPaths.has(page.pathname);
  const isPrivacy = page.pathname === '/privacy';
  if (!isPublic && !isPrivacy) return;

  function readPreference() {
    try { return localStorage.getItem(preferenceKey); } catch { return 'declined'; }
  }
  function savePreference(value) {
    try { localStorage.setItem(preferenceKey, value); return true; } catch { return false; }
  }
  function clearAnalyticsCookies() {
    for (const entry of document.cookie.split(';')) {
      const name = entry.split('=')[0].trim();
      if (name === '_ga' || name.startsWith('_ga_')) {
        for (const domain of ['', '; domain=papernestcookies.com', '; domain=www.papernestcookies.com']) {
          document.cookie = name + '=; Max-Age=0; path=/; Secure; SameSite=Lax' + domain;
        }
      }
    }
  }
  function externalReferrer() {
    try {
      const ref = new URL(document.referrer);
      if (!['https:', 'http:'].includes(ref.protocol)) return '';
      if (['papernestcookies.com', 'www.papernestcookies.com'].includes(ref.hostname)) return '';
      return ref.origin + '/';
    } catch { return ''; }
  }
  let started = false;
  function analyticsAllowed() {
    return navigator.globalPrivacyControl !== true && readPreference() !== 'declined';
  }
  function startAnalytics() {
    if (!isPublic || started || !analyticsAllowed()) return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    gtag('js', new Date());
    gtag('config', id, {
      page_location: page.origin + page.pathname,
      page_referrer: externalReferrer(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: true
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }
  function choose(value) {
    if (!savePreference(value)) return false;
    if (value === 'declined') {
      window['ga-disable-' + id] = true;
      clearAnalyticsCookies();
    }
    return true;
  }
  const status = document.getElementById('analytics-preference-status');
  function updateStatus() {
    if (!status) return;
    status.textContent = navigator.globalPrivacyControl === true ? 'Analytics off — your browser privacy signal is enabled.' : analyticsAllowed() ? 'Analytics enabled.' : 'Analytics declined.';
  }
  for (const button of document.querySelectorAll('[data-analytics-choice]')) {
    button.addEventListener('click', () => {
      const value = button.dataset.analyticsChoice;
      if (!choose(value)) {
        if (status) status.textContent = 'Your browser could not save your preference. Please check your browser settings.';
        return;
      }
      updateStatus();
      if (value === 'allowed') startAnalytics();
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey && !analyticsAllowed()) {
      window['ga-disable-' + id] = true;
      clearAnalyticsCookies();
    }
    updateStatus();
  });
  updateStatus();
  if (isPublic && analyticsAllowed()) startAnalytics();
  else if (navigator.globalPrivacyControl === true) clearAnalyticsCookies();
})();
