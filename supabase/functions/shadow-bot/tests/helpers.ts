import { PGlite } from "@electric-sql/pglite";
import { Ctx } from "../ctx.ts";
import { Store } from "../db.ts";
import { Tg, TgError } from "../tg.ts";

export const CH = { id: -100123, type: "channel", username: "chan", title: "قناة" };
export const GROUP = { id: -100777, type: "supergroup", title: "نقاش" };
export const OWNER = 1, BOT = 99;

const schema = (await Deno.readTextFile(new URL("../../../shadow_bot.sql", import.meta.url)))
  .replace(/^revoke .*$/m, ""); // أدوار anon/authenticated غير موجودة في PGlite

// deno-lint-ignore no-explicit-any
type Any = any;

export class FakeTg implements Tg {
  calls: { method: string; params: Any }[] = [];
  responses: Record<string, Any> = {};
  call(method: string, params: Any = {}) {
    this.calls.push({ method, params });
    const r = this.responses[method];
    if (r instanceof TgError) return Promise.reject(r);
    if (typeof r === "function") return Promise.resolve(r(params));
    if (r !== undefined) return Promise.resolve(r);
    if (method === "sendMessage") return Promise.resolve({ message_id: 1000 + this.calls.length });
    return Promise.resolve(true);
  }
  sendDocument(chatId: number, filename: string, data: Uint8Array) {
    this.calls.push({ method: "sendDocument", params: { chatId, filename, size: data.length } });
    return Promise.resolve(true);
  }
  downloadFile() {
    return Promise.resolve(new Uint8Array([1, 2, 3]));
  }
  setChatPhoto(chatId: number) {
    this.calls.push({ method: "setChatPhoto", params: { chatId } });
    return Promise.resolve(true);
  }
  sent() {
    return this.calls.filter((c) => c.method === "sendMessage").map((c) => c.params);
  }
  named(m: string) {
    return this.calls.filter((c) => c.method === m).map((c) => c.params);
  }
}

export async function mk(opts: { bound?: boolean; settings?: Record<string, unknown>; env?: Record<string, string> } = {}) {
  const pg = new PGlite();
  await pg.exec(schema);
  const st = new Store({ q: async (t, p = []) => (await pg.query(t, p as Any[])).rows as Any[] });
  if (opts.bound !== false) {
    for (const [k, v] of Object.entries({ channel_id: CH.id, channel_username: "chan", owner_id: OWNER, bot_id: BOT, discussion_id: GROUP.id })) {
      await st.set(k, v);
    }
  }
  for (const [k, v] of Object.entries(opts.settings ?? {})) await st.set(k, v);
  const tg = new FakeTg();
  const env = { BOT_TOKEN: "x", WEBHOOK_SECRET: "s", CRON_SECRET: "c", ...opts.env };
  const reload = async () => await Ctx.load(st, tg, env);
  return { ctx: await reload(), tg, st, pg, reload };
}

export const user = (id: number, extra: Any = {}) => ({ id, is_bot: false, first_name: `U${id}`, ...extra });
export const member = (id: number, status = "member", extra: Any = {}) => ({ status, user: user(id), ...extra });
export const admin = (id: number, extra: Any = {}) => member(id, "administrator", { can_be_edited: true, ...extra });

export function cm(chat: Any, actor: number, oldM: Any, newM: Any, invite_link?: Any) {
  return { chat, from: user(actor), date: 0, old_chat_member: oldM, new_chat_member: newM, invite_link };
}
export const link = (name: string) => ({ invite_link: "https://t.me/+abc", name, creator: user(BOT), is_primary: false, is_revoked: false });

let uid = 1;
export const msg = (chat: Any, from: number, text: string, extra: Any = {}) =>
  ({ message_id: uid++, date: 0, chat, from: user(from), text, ...extra });
export const upd = (body: Any) => ({ update_id: uid++, ...body });
