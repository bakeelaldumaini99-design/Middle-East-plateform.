// عميل Bot API بسيط بدون مكتبات خارجية، مع إعادة المحاولة عند تجاوز حد الطلبات (429).
export class TgError extends Error {
  constructor(public description: string, public code: number) {
    super(description);
  }
}

export interface Tg {
  // deno-lint-ignore no-explicit-any
  call(method: string, params?: Record<string, unknown>): Promise<any>;
  sendDocument(chatId: number, filename: string, data: Uint8Array, caption?: string): Promise<unknown>;
  downloadFile(fileId: string): Promise<Uint8Array>;
  setChatPhoto(chatId: number, data: Uint8Array): Promise<unknown>;
}

export class TgApi implements Tg {
  private base: string;
  constructor(private token: string) {
    this.base = `https://api.telegram.org/bot${token}`;
  }

  // deno-lint-ignore no-explicit-any
  private async parse(r: Response): Promise<any> {
    const j = await r.json();
    if (!j.ok) throw new TgError(j.description ?? "error", j.error_code ?? r.status);
    return j.result;
  }

  async call(method: string, params: Record<string, unknown> = {}, retry = 2): Promise<unknown> {
    const r = await fetch(`${this.base}/${method}`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(params),
    });
    if (r.status === 429 && retry > 0) {
      const j = await r.json().catch(() => ({}));
      const wait = Math.min(Number(j?.parameters?.retry_after ?? 1), 10);
      await new Promise((res) => setTimeout(res, wait * 1000));
      return this.call(method, params, retry - 1);
    }
    return this.parse(r);
  }

  private async multipart(method: string, fields: Record<string, string>, file: [string, string, Uint8Array]) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) fd.append(k, v);
    fd.append(file[0], new Blob([new Uint8Array(file[2])]), file[1]);
    return this.parse(await fetch(`${this.base}/${method}`, { method: "POST", body: fd }));
  }

  sendDocument(chatId: number, filename: string, data: Uint8Array, caption = "") {
    return this.multipart("sendDocument", { chat_id: String(chatId), caption }, ["document", filename, data]);
  }

  setChatPhoto(chatId: number, data: Uint8Array) {
    return this.multipart("setChatPhoto", { chat_id: String(chatId) }, ["photo", "p.jpg", data]);
  }

  async downloadFile(fileId: string): Promise<Uint8Array> {
    // deno-lint-ignore no-explicit-any
    const f: any = await this.call("getFile", { file_id: fileId });
    const r = await fetch(`https://api.telegram.org/file/bot${this.token}/${f.file_path}`);
    return new Uint8Array(await r.arrayBuffer());
  }
}
