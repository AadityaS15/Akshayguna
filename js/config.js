/* ═══════════════════════════════════════════════════
   AKSHAYGUNA™  ·  config.js  ·  Single Source of Truth
═══════════════════════════════════════════════════ */
window.AKG = Object.freeze({
  brand: 'AKSHAYGUNA™',
  phoneDisplay: '+91 93124 38306',
  phoneTel: 'tel:+919312438306',
  waNumber: '919312438306',
  cataloguePath: 'assets/AKSHAYGUNA-Product-Catalogue-2026.pdf',
  mapsUrl: 'https://share.google/99h468gJAOGTVMyuF',
  instagramUrl: 'https://www.instagram.com/akshayguna.in/',
  address: '22A, East Azad Nagar, Krishna Nagar, Delhi – 110051',
  hours: 'Mon – Sat · 10am – 7pm',

  /**
   * Build a prefilled WhatsApp link with optional source attribution.
   * @param {string} message
   * @param {string} [source]
   */
  waLink(message, source) {
    const base = `https://wa.me/${this.waNumber}`;
    const full = source ? `${message} (via akshayguna.in · ${source})` : message;
    return `${base}?text=${encodeURIComponent(full)}`;
  }
});
