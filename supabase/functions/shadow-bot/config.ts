// الإعدادات الافتراضية. أي قيمة يمكن تغييرها لاحقاً بالأمر /set دون إعادة نشر.
export const DEF = {
  p_invite: 2, p_checkin: 1, p_comment: 1, comment_cap: 5, p_reaction: 1, reaction_cap: 10,
  p_star: 3, star_cap: 20, p_view: 1, view_cap: 20, view_days: 3,
  min_stay_hours: 24, winners_count: 3, board_interval_min: 180,
  captcha_seconds: 120, flood_msgs: 6, flood_seconds: 10, strikes_mute: 3, strikes_ban: 5,
  mute_minutes: 1440, nuke_limit: 5, nuke_window: 60, spike_joins: 150, report_hour: 21,
} as const;
export type NumKey = keyof typeof DEF;

export const DEF_STR = { draw_mode: "top", timezone: "Asia/Aden" } as const;
export type StrKey = keyof typeof DEF_STR;

export const TOGGLES: Record<string, [string, boolean]> = {
  links: ["حذف الروابط في المجموعة", true],
  forwards: ["حذف الرسائل المُعاد توجيهها", true],
  captcha: ["التحقق من الأعضاء الجدد", true],
  flood: ["منع التكرار والإغراق", true],
  words: ["حذف الكلمات المحظورة", true],
  service: ["حذف رسائل دخل/غادر", true],
  channel_ads: ["حذف الروابط من منشورات القناة", false],
  autodefense: ["الدفاع التلقائي ضد الانقلاب", true],
  protect_info: ["استرجاع اسم/وصف/صورة القناة", true],
  maintenance: ["وضع الصيانة (البوت يرد على الإدارة فقط)", false],
  notify_users: ["إشعاري بكل مستخدم جديد يدخل البوت", true],
  require_name: ["إلزام كل مستخدم بكتابة اسم حقيقي محترم", true],
  notify_names: ["إرسال اسم كل مسجّل جديد برقمه التسلسلي (جاهز للنشر)", true],
  kick_bad_names: ["طرد المنضمين بأسماء مسيئة من القناة والمجموعة", true],
  block_bots: ["حظر أي بوت آخر يدخل القناة أو المجموعة (إلا المسموح بها)", true],
  view_button: ["زر «👁 شاهدت» تحت منشورات القناة أثناء المسابقة (يحتسب المشاهدات)", true],
  boost_detect: ["كشف رشق التفاعلات وتنبيه الإدارة", true],
};

export const ALLOWED_UPDATES = [
  "message", "edited_channel_post", "channel_post", "callback_query", "chat_member",
  "my_chat_member", "message_reaction", "message_reaction_count",
];

export interface Env {
  BOT_TOKEN: string;
  WEBHOOK_SECRET: string;
  CRON_SECRET: string;
  CHANNEL_ID?: string;   // اختياري: إن تُرك فارغاً يرتبط البوت بأول قناة يرقّيه مالكها
  ADMIN_IDS?: string;    // اختياري: مشرفون إضافيون غير المالك
  SUPABASE_URL?: string;
  SUPABASE_DB_URL?: string;
}
