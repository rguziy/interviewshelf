export type Reply = {
  ok: boolean;
  status: number;
  data: {
    error?: string;
    problems?: string[];
    changes?: { added: number; changed: number; removed: number };
    mustChange?: boolean;
    title?: string;
    replaced?: boolean;
  };
};

export async function call(url: string, method: string, body?: object | Blob): Promise<Reply> {
  try {
    const response = await fetch(url, {
      method,
      body: body instanceof Blob ? body : body && JSON.stringify(body),
      headers: { "Content-Type": body instanceof Blob ? "application/zip" : "application/json" },
    });
    return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
  } catch {
    return { ok: false, status: 0, data: { error: "The server cannot be reached." } };
  }
}
