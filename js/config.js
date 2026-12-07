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
  certEndpoint: '',
  // Paid courses backend (Supabase) — see supabase/SETUP-AR.md. Leave empty to preview the courses section with local demo data.
  supabaseUrl: 'https://pzpybzjuheksnguysnwp.supabase.co',             // e.g. 'https://xxxx.supabase.co'
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB6cHliemp1aGVrc25ndXlzbndwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMwODE4MjEsImV4cCI6MjEwODY1NzgyMX0._rXduf25q_eI-bQe4Sf1-UejJ-VUFXyP6zJp0wlNzdo',         // the public "anon" key (safe to publish; access is enforced by the database rules)
  // Bank-transfer instructions shown to the student when subscribing (edit freely)
  paymentInstructions: 'للاشتراك:\n١) حوّل المبلغ إلى حساب المنصة في بنك الكريمي الإسلامي:\n   اسم صاحب الحساب: بكيل شاجع الدميني\n   • ريال يمني: 3084133735\n   • ريال سعودي: 3084162549\n   • دولار: 3120470708\n٢) أرسل سند التحويل على واتساب المنصة: +967 716 621 214\n٣) سيرسل لك المدير كود التفعيل، أدخله في الخانة أدناه فيُفتح اشتراكك.'
};
