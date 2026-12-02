/* ------------------------------------------------------------------
   Platform configuration
   To enable "Sign in with Google":
   1. Go to https://console.cloud.google.com/apis/credentials
   2. Create credentials → OAuth client ID → Web application
   3. Add your site origin to "Authorized JavaScript origins", e.g.
        https://bakeelaldumaini99-design.github.io
   4. Paste the Client ID below (it is public — not a secret).
   ------------------------------------------------------------------ */
window.MEEP_CONFIG = {
  googleClientId: '',          // e.g. '1234567890-abc123.apps.googleusercontent.com'
  allowPreviewWithoutGoogle: true, // shows a preview entry while the Client ID is empty
  founderPhone: '+967 716 621 214',
  founderWhatsApp: 'https://wa.me/967716621214',
  officialSite: 'https://www.csca.cn/',
  // Certificates registry: Google Apps Script web-app URL (see certificates/SETUP-AR.md)
  certEndpoint: ''
};
