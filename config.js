/* Site settings. Edit the values in quotes, save, push.
   Booking: every "Book / Schedule / walkthrough" button opens the site's booking sheet with a Calendly scheduler inside it.
   v3.0 routes each button to one of three Calendly events, by what the visitor is booking:
     calendlyVaultUrl   → Vault walkthroughs, custom dashboards, general calls (home page, footer)
     calendlyTeamsUrl   → AI training for teams and sales teams (Academy "For Teams" and "AI in Sales")
     calendlyAcademyUrl → Academy 1-on-1 / micro-cohorts, Young Founders, and the Hackathon interest form
   All three start on the walkthrough event; paste each new event's link when it exists (keep ?hide_gdpr_banner=1 on the end).
   bookingUrl is the fallback for any of the three left empty. Empty everywhere: the buttons open WhatsApp with a ready-written message. */
window.SITE_CONFIG = {
  clarityId: "yvlsivy4sy",
  bookingUrl: "https://calendly.com/alishaker12555/walkthrough?hide_gdpr_banner=1",
  calendlyVaultUrl: "https://calendly.com/alishaker12555/walkthrough?hide_gdpr_banner=1",
  calendlyTeamsUrl: "https://calendly.com/alishaker12555/walkthrough?hide_gdpr_banner=1",
  calendlyAcademyUrl: "https://calendly.com/alishaker12555/walkthrough?hide_gdpr_banner=1"
};
