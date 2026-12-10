// سياق كل طلب: قاعدة البيانات، تيليجرام، الإعدادات، وربط القناة.
import { DEF, DEF_STR, Env, NumKey, StrKey, TOGGLES } from "./config.ts";
import { Store } from "./db.ts";
import { Tg, TgError } from "./tg.ts";
import { esc } from "./util.ts";

export class Ctx {
  constructor(public st: Store, public tg: Tg, public env: Env, public s: Map<string, string>) {}

  static async load(st: Store, tg: Tg, env: Env) {
    return new Ctx(st, tg, env, await st.loadSettings());
  }

  // ---------- الإعدادات ----------
  num(k: NumKey): number {
    const v = this.s.get("cfg_" + k);
    return v != null && v !== "" && !isNaN(Number(v)) ? Number(v) : DEF[k];
  }
  str(k: StrKey): string {
    return this.s.get("cfg_" + k) || DEF_STR[k];
  }
  get tz() {
    return this.str("timezone");
  }
  on(t: string): boolean {
    const v = this.s.get("tg_" + t);
    return v == null ? (TOGGLES[t]?.[1] ?? false) : v === "1";
  }
  async set(k: string, v: unknown) {
    this.s.set(k, String(v));
    await this.st.set(k, v);
  }
  get(k: string, d = ""): string {
    return this.s.get(k) ?? d;
  }

  // ---------- القناة والهوية ----------
  private n(k: string): number | null {
    const v = this.s.get(k);
    return v ? Number(v) : null;
  }
  get channelId() {
    return this.n("channel_id");
  }
  get channelUsername() {
    return this.s.get("channel_username") || null;
  }
  get discussionId() {
    return this.n("discussion_id");
  }
  get ownerId() {
    return this.n("owner_id");
  }
  get botId() {
    return this.n("bot_id");
  }
  get admins(): Set<number> {
    const ids = [this.env.ADMIN_IDS ?? "", this.s.get("extra_admins") ?? ""].join(",");
    const a = new Set(ids.split(",").map((x) => Number(x.trim())).filter((x) => x));
    if (this.ownerId) a.add(this.ownerId);
    return a;
  }

  /**
   * مشرفون محددون باليوزر (admin_usernames). عند أول رسالة من صاحب اليوزر يُثبَّت رقمه الدائم
   * ويُحذف اليوزر من القائمة، فلا يستطيع أحد أخذ اليوزر لاحقاً والتحول إلى مشرف.
   */
  async claimAdmin(u: { id: number; username?: string }): Promise<boolean> {
    const pending = (this.s.get("admin_usernames") ?? "").split(",").map((x) => x.trim().toLowerCase().replace(/^@/, "")).filter(Boolean);
    const un = (u.username ?? "").toLowerCase();
    if (!un || !pending.includes(un)) return false;
    if (this.admins.has(u.id)) {
      // مشرف أصلاً (مثل المالك): نحذف اليوزر من القائمة فقط حتى لا يستغله غيره لاحقاً
      await this.set("admin_usernames", pending.filter((x) => x !== un).join(","));
      return false;
    }
    const extra = (this.s.get("extra_admins") ?? "").split(",").filter(Boolean);
    await this.set("extra_admins", [...extra, String(u.id)].join(","));
    await this.set("admin_usernames", pending.filter((x) => x !== un).join(","));
    await this.st.logSecurity("admin_claimed", u.id, u.id, "@" + un);
    return true;
  }
  isAdmin(uid: number) {
    return this.admins.has(uid);
  }
  trusted(uid: number) {
    return this.isAdmin(uid) || uid === this.botId;
  }
  // deno-lint-ignore no-explicit-any
  isChannel(chat: any) {
    return !!chat && chat.id === this.channelId;
  }
  // deno-lint-ignore no-explicit-any
  isDiscussion(chat: any) {
    return !!chat && this.discussionId !== null && chat.id === this.discussionId;
  }

  // ---------- تيليجرام ----------
  // deno-lint-ignore no-explicit-any
  async call(method: string, params: Record<string, unknown> = {}): Promise<any> {
    return await this.tg.call(method, params);
  }
  /** نفس call لكن يبتلع أخطاء تيليجرام ويرجع null. */
  // deno-lint-ignore no-explicit-any
  async try(method: string, params: Record<string, unknown> = {}): Promise<any> {
    try {
      return await this.tg.call(method, params);
    } catch (e) {
      if (e instanceof TgError) {
        console.warn(method, e.description);
        return null;
      }
      throw e;
    }
  }
  // deno-lint-ignore no-explicit-any
  send(chatId: number, text: string, extra: Record<string, unknown> = {}): Promise<any> {
    return this.call("sendMessage", {
      chat_id: chatId, text, parse_mode: "HTML", link_preview_options: { is_disabled: true }, ...extra,
    });
  }
  async alert(text: string) {
    for (const a of this.admins) {
      try {
        await this.send(a, text);
      } catch (_) { /* المشرف لم يبدأ المحادثة مع البوت */ }
    }
  }

  // ---------- ربط القناة ----------
  /** يقرأ معلومات القناة من تيليجرام ويحفظها: المعرّف، اليوزر، مجموعة النقاش، والمالك. */
  async refreshChannel(chatRef?: number | string): Promise<string> {
    const ref = chatRef ?? this.channelId ?? this.env.CHANNEL_ID;
    if (!ref) return "لم يُربط البوت بقناة بعد. أضفه مشرفاً في قناتك.";
    const chat = await this.call("getChat", { chat_id: ref });
    if (chat.type !== "channel") return "هذه ليست قناة.";
    await this.set("channel_id", chat.id);
    await this.set("channel_username", chat.username ?? "");
    await this.set("discussion_id", chat.linked_chat_id ?? "");
    const admins = await this.call("getChatAdministrators", { chat_id: chat.id });
    // deno-lint-ignore no-explicit-any
    const owner = admins.find((a: any) => a.status === "creator");
    if (owner) await this.set("owner_id", owner.user.id);
    return `📢 القناة: <b>${esc(chat.title)}</b>${chat.username ? " (@" + esc(chat.username) + ")" : ""}\n` +
      `💬 مجموعة النقاش: ${chat.linked_chat_id ? "مرتبطة ✅" : "غير موجودة"}`;
  }
}
