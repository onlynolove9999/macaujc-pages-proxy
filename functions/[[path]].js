// Cloudflare Pages Functions 反代
// 源站: https://onlyno999.github.io/macaujc-onlyno999/
// 部署后访问 xxx.pages.dev/ 即显示源站内容，地址栏不跳转、不变到 github.io

const ORIGIN = "https://onlyno999.github.io/macaujc-onlyno999";

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  // 1. 路径映射：根路径 / 对应源站 /macaujc-onlyno999/
  //    兼容有人直接访问 /macaujc-onlyno999/xxx 的情况
  let pathname = url.pathname;
  if (pathname === "/macaujc-onlyno999" || pathname === "/macaujc-onlyno999/") {
    pathname = "/";
  } else if (pathname.startsWith("/macaujc-onlyno999/")) {
    pathname = pathname.slice("/macaujc-onlyno999".length);
  }
  // 目录缺斜杠时 GitHub Pages 会 301，加上斜杠再取，避免跳转
  if (!pathname.endsWith("/") && !pathname.split("/").pop().includes(".")) {
    pathname += "/";
  }

  const target = ORIGIN + pathname + url.search;

  // 2. 转发请求（不带浏览器 Cookie，不透传 cf-* 头）
  const headers = new Headers();
  for (const [k, v] of request.headers) {
    const key = k.toLowerCase();
    if (["host", "cf-connecting-ip", "cf-ipcountry", "cf-ray", "cf-visitor", "cookie"].includes(key)) continue;
    headers.set(k, v);
  }
  headers.set("Host", "onlyno999.github.io");
  headers.set("User-Agent", request.headers.get("User-Agent") || "Mozilla/5.0");

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  let res = await fetch(target, init);

  // 3. 源站 301/302 也改写成站内路径，绝不跳到 github.io
  if ([301, 302, 303, 307, 308].includes(res.status)) {
    const loc = res.headers.get("Location");
    if (loc) {
      const locUrl = new URL(loc, target);
      if (locUrl.hostname === "onlyno999.github.io") {
        let p = locUrl.pathname.replace(/^\/macaujc-onlyno999/, "") || "/";
        res = await fetch(ORIGIN + p + locUrl.search, { ...init, redirect: "follow" });
      }
    }
  }

  // 4. 复制响应头，去掉会阻止内嵌/代理的头
  const outHeaders = new Headers(res.headers);
  outHeaders.delete("content-security-policy");
  outHeaders.delete("content-security-policy-report-only");
  outHeaders.delete("x-frame-options");
  outHeaders.delete("content-encoding"); // 让 fetch 已解码的 body 不再谎报编码
  outHeaders.set("Cache-Control", "public, max-age=60");

  // 5. HTML 里把源站绝对路径改回站内相对路径，否则 CSS/链接会跳回 github.io
  const ctype = (res.headers.get("content-type") || "").toLowerCase();
  if (ctype.includes("text/html")) {
    let html = await res.text();
    html = html
      .replaceAll("https://onlyno999.github.io/macaujc-onlyno999", "")
      .replaceAll("http://onlyno999.github.io/macaujc-onlyno999", "")
      .replaceAll("/macaujc-onlyno999/", "/")
      .replaceAll("/macaujc-onlyno999", "");
    return new Response(html, { status: res.status, headers: outHeaders });
  }

  return new Response(res.body, { status: res.status, headers: outHeaders });
}
