// js/config.js
// ─────────────────────────────────────────────────────────
// Central configuration for riyanbdance.com
// Update these values without touching the main HTML files
// ─────────────────────────────────────────────────────────

const SITE_CONFIG = {
  // ── Athlete Info ──────────────────────────────────────
  athleteName: 'Riyan Bryant',
  classYear: '2027',
  school: 'Pattonville High School',
  location: 'St. Louis, MO',
  studio: 'Dance Plus',
  team: 'Pattonville VDT',

  // ── Webhook URLs (replace with your Make.com scenario webhook URLs) ──
  contactWebhookUrl: 'https://hook.us1.make.com/YOUR_CONTACT_WEBHOOK_HERE',
  subscribeWebhookUrl: 'https://hook.us1.make.com/YOUR_SUBSCRIBE_WEBHOOK_HERE',

  // ── Portal Auth (lightweight — not production security) ──
  portalPassword: 'RiyanD1-2027',

  // ── Feature Toggles (can also be changed in portal Settings) ──
  showPageViewCounter: true,
  showCountdownTimer: true,
  showCoachSidebar: true,

  // ── NLI Signing Day ──
  nliSigningDate: '2026-11-13',

  // ── Social ──
  instagramTeam: 'pattonville_vdt',
  instagramStudio: 'theofficialdanceplus',

  // ── Site URL ──
  siteUrl: 'www.riyanbdance.com',
};

// ── Helper: merge with localStorage overrides from portal ──
function getConfig() {
  const stored = localStorage.getItem('site_config');
  if (stored) {
    try {
      return Object.assign({}, SITE_CONFIG, JSON.parse(stored));
    } catch (e) {
      return SITE_CONFIG;
    }
  }
  return SITE_CONFIG;
}
