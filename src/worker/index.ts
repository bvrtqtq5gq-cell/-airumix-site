/**
 * /api/contact だけをこの Worker が受け、Google Apps Script の Web App へ
 * サーバー間で中継する。ブラウザからは同一オリジンへの POST になるので
 * CORS 制約を受けず、Apps Script の実際のレスポンス（成功/失敗）を
 * そのままクライアントに返せる。
 *
 * それ以外のパスは静的アセット（env.ASSETS）にそのまま渡す。
 */

declare global {
  interface Env {
    APPS_SCRIPT_URL: string;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // www と平文の http は正規URL（https://airumix.com）へ301で寄せる。
    // ローカル開発（localhost）は http のまま使えるよう、本番ホストに限る。
    const isWww = url.hostname === "www.airumix.com";
    if (isWww || (url.hostname === "airumix.com" && url.protocol === "http:")) {
      url.protocol = "https:";
      url.hostname = "airumix.com";
      return Response.redirect(url.href, 301);
    }

    if (url.pathname === "/api/contact" && request.method === "POST") {
      return handleContact(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request: Request, env: Env): Promise<Response> {
  if (!env.APPS_SCRIPT_URL) {
    return Response.json({ ok: false, error: "not_configured" }, { status: 500 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  let upstream: Response;
  try {
    // Apps Script Web App は POST の結果を googleusercontent.com への
    // 302 リダイレクトとして返す。自動フォロー（redirect: "follow"）だと
    // 元の POST の情報（multipart の Content-Type 等）を引き継いだまま
    // リダイレクト先に届いてしまい、GET 専用のそのエンドポイントから
    // Google 側のブロックページが返ってくる。redirect: "manual" で
    // リダイレクトを止め、リダイレクト先には改めて素の GET を投げる。
    const first = await fetch(env.APPS_SCRIPT_URL, {
      method: "POST",
      body: formData,
      redirect: "manual",
    });

    const location = first.headers.get("location");
    if ((first.status === 302 || first.status === 301) && location) {
      upstream = await fetch(location, { method: "GET" });
    } else {
      upstream = first;
    }
  } catch {
    return Response.json({ ok: false, error: "upstream_unreachable" }, { status: 502 });
  }

  let data: unknown;
  try {
    data = await upstream.json();
  } catch {
    return Response.json({ ok: false, error: "upstream_invalid_response" }, { status: 502 });
  }

  const succeeded =
    upstream.ok && typeof data === "object" && data !== null && (data as { ok?: unknown }).ok === true;

  if (!succeeded) {
    return Response.json({ ok: false, error: "upstream_error" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
