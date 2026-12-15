// Acertos Club — Worker para acertosclub.net.
// Publique o conteúdo deste pacote no repositório informado abaixo.
const SITE = "https://acertosclub.net";
const HOME = "/pr/sbrqjugZ";
const GITHUB_BASE = "https://raw.githubusercontent.com/lucianodelira/acertosclub.net/main";
const APP = "https://app.acertos.online";
const APP_HOST = "app.acertos.online";
const OLD_HOST = "app.acertos.club"; // somente regra de bloqueio/substituição
const API = "https://api.multitech-a.com/api";
const BUNDLE = "/assets2/index.7e4c8d5f.js";
const VERSION = "20261214-fix1";

// Acrescente somente origens CONFIRMADAS e autorizadas se algum recurso legítimo
// for bloqueado. Não acrescente o domínio antigo nem um curinga geral.
const EXTERNAL_ORIGINS = [
  APP, "https://api.multitech-a.com", "https://files.trivo.bet",
  "https://assets.trivo.bet", "https://trivo-assets.pages.dev",
  "https://payments.dashapp.app", "https://trivo-push.azurewebsites.net",
  "wss://trivo-push.azurewebsites.net", "https://us.i.posthog.com",
  "https://challenges.cloudflare.com", "https://api.trivvoai.com",
  "https://www.googletagmanager.com", "https://www.google-analytics.com",
  "https://*.google-analytics.com", "https://connect.facebook.net",
  "https://www.facebook.com", "https://api.whatsapp.com",
];
const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' " + EXTERNAL_ORIGINS.join(" "),
  "style-src 'self' 'unsafe-inline' " + EXTERNAL_ORIGINS.join(" "),
  "connect-src 'self' " + EXTERNAL_ORIGINS.join(" "),
  "img-src 'self' data: blob: " + EXTERNAL_ORIGINS.join(" "),
  "font-src 'self' data: " + EXTERNAL_ORIGINS.join(" "),
  "media-src 'self' blob: " + EXTERNAL_ORIGINS.join(" "),
  "frame-src 'self' " + EXTERNAL_ORIGINS.join(" "),
  "form-action 'self' " + EXTERNAL_ORIGINS.join(" "),
  "worker-src 'self' blob:",
  "manifest-src 'self' data:",
].join("; ");

function reply(message, status = 502) {
  return new Response(message, {
    status, headers: {"content-type":"text/plain; charset=utf-8", "cache-control":"no-store"}
  });
}
function replaceOld(value) {
  return value.replace(/app\.acertos\.club\.?(?![a-z0-9.-])/gi, APP_HOST);
}
function isForbidden(url) {
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  return host === OLD_HOST || host.endsWith("." + OLD_HOST);
}
function ensureAllowed(url, origins) {
  if (url.protocol !== "https:" || url.username || url.password ||
      isForbidden(url) || !origins.has(url.origin)) {
    throw new Error("Origem não autorizada.");
  }
}

// Nenhum fetch do Worker segue Location automaticamente.
async function fetchAssetSafe(input, origins, method = "GET") {
  let url = new URL(input);
  for (let n = 0; n < 5; n++) {
    ensureAllowed(url, origins);
    const response = await fetch(url.toString(), { method, redirect:"manual" });
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    const location = response.headers.get("location");
    if (!location) throw new Error("Redirecionamento sem destino.");
    url = new URL(location, url);
    ensureAllowed(url, origins);
  }
  throw new Error("Limite de redirecionamentos.");
}

function apiHeaders(request) {
  const headers = new Headers(request.headers);
  // Não encaminha cookies do seu domínio, dados de roteamento ou host original.
  for (const key of [...headers.keys()]) {
    if (["host","cookie","content-length","connection","referer","origin"].includes(key)
      || key.startsWith("cf-") || key.startsWith("x-forwarded-")) headers.delete(key);
  }
  return headers;
}

function cleanJson(value) {
  if (typeof value === "string") return replaceOld(value);
  if (Array.isArray(value)) return value.map(cleanJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, cleanJson(child)]));
  }
  return value;
}

export async function handleApiProxy(request) {
  try {
    const url = new URL(request.url);
    if (url.pathname !== "/api-proxy" && !url.pathname.startsWith("/api-proxy/")) return reply("Rota inválida.", 404);
    const suffix = url.pathname.slice("/api-proxy".length);
    const target = new URL(API + suffix + url.search);
    ensureAllowed(target, new Set([new URL(API).origin]));
    if (!(target.pathname === "/api" || target.pathname.startsWith("/api/"))) return reply("API inválida.", 400);
    if (target.searchParams.has("domain") || target.pathname.endsWith("/getBancaParams")) {
      target.searchParams.set("domain", APP_HOST);
    }
    const method = request.method.toUpperCase();
    const response = await fetch(target.toString(), {
      method, headers:apiHeaders(request),
      body:method === "GET" || method === "HEAD" ? undefined : request.body,
      redirect:"manual"
    });
    // Não repete POST/Pix/login em outro endereço nem expõe Location de terceiros.
    if ([301,302,303,307,308].includes(response.status)) {
      return reply("A API retornou um redirecionamento não autorizado.");
    }
    const out = new Headers(response.headers);
    for (const key of ["location","set-cookie","access-control-allow-origin","access-control-allow-credentials","content-length","etag","last-modified"]) out.delete(key);
    out.set("cache-control","no-store");
    if (method === "HEAD" || [204,205,304].includes(response.status)) {
      return new Response(null,{status:response.status,headers:out});
    }
    const type = (out.get("content-type") || "").toLowerCase();
    if (type.includes("json") || type.startsWith("text/")) {
      const original = await response.text();
      let body = replaceOld(original);
      if (type.includes("json") && /app(?:\.|\\u002e)/i.test(original)) {
        try { body = JSON.stringify(cleanJson(JSON.parse(original))); } catch (_) {}
      }
      out.delete("content-encoding");
      return new Response(body,{status:response.status,headers:out});
    }
    return new Response(response.body,{status:response.status,headers:out});
  } catch (_) {
    return reply("Não foi possível consultar a API autorizada.");
  }
}

const MIME = {
  js:"application/javascript; charset=utf-8", mjs:"application/javascript; charset=utf-8",
  css:"text/css; charset=utf-8", json:"application/json; charset=utf-8",
  png:"image/png", jpg:"image/jpeg", jpeg:"image/jpeg", svg:"image/svg+xml",
  avif:"image/avif", webp:"image/webp", gif:"image/gif", ico:"image/x-icon",
  woff2:"font/woff2", woff:"font/woff", ttf:"font/ttf", wasm:"application/wasm",
  mp3:"audio/mpeg", mp4:"video/mp4", webm:"video/webm", map:"application/json"
};
const GITHUB_ORIGIN = new URL(GITHUB_BASE).origin;
const APP_ORIGIN = new URL(APP).origin;

export async function handleAsset(request) {
  try {
    const url = new URL(request.url);
    const path = url.pathname;
    const parts = path.split("/").slice(2);
    if (!path.startsWith("/assets2/") || !parts.length ||
        parts.some(p=>!p || p==="." || p===".." || !/^[a-z0-9._-]+$/i.test(p))) {
      return reply("Arquivo inválido.", 400);
    }
    if (!["GET","HEAD"].includes(request.method)) return reply("Método inválido.",405);
    // GET para validar o conteúdo do arquivo antes de servir inclusive no HEAD.
    let response = await fetchAssetSafe(GITHUB_BASE + path + url.search, new Set([GITHUB_ORIGIN]));
    if (response.status === 404) {
      // Os 93 módulos ausentes do ZIP precisam da origem autorizada.
      // O bundle principal CORRIGIDO nunca pode ser substituído pelo original.
      if (path === BUNDLE) return reply("Envie o JavaScript principal corrigido ao GitHub.", 503);
      response = await fetchAssetSafe(APP + path + url.search,new Set([APP_ORIGIN]));
    }
    if (!response.ok) return reply("Arquivo indisponível.", response.status === 404 ? 404 : 502);
    const ext = path.split(".").pop().toLowerCase();
    const type = MIME[ext] || response.headers.get("content-type") || "application/octet-stream";
    if ((response.headers.get("content-type") || "").includes("text/html")) {
      return reply("O servidor retornou HTML em vez de um arquivo.", 502);
    }
    const headers = new Headers({
      "content-type":type,
      "x-content-type-options":"nosniff",
      "cache-control":["js","mjs","css","json"].includes(ext) ? "no-store" : "public, max-age=3600"
    });
    if (["js","mjs","css","json","svg","map"].includes(ext)) {
      let text = await response.text();
      if (path === BUNDLE && (!text.includes('domain:"app.acertos.online"') || !text.includes('"/api-proxy"'))) {
        return reply("Versão antiga do JavaScript no GitHub. Publique o pacote corrigido.", 503);
      }
      // Não altera o bundle principal já corrigido: as referências antigas
      // que ele contém são expressões de bloqueio, não chamadas.
      if (path !== BUNDLE) text = replaceOld(text);
      if (/^\s*<!doctype html|^\s*<html/i.test(text)) return reply("Arquivo inválido.",502);
      return new Response(request.method === "HEAD" ? null : text,{headers});
    }
    return new Response(request.method === "HEAD" ? null : response.body,{headers});
  } catch (_) {
    return reply("Arquivo bloqueado: origem ou redirecionamento não autorizado.");
  }
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (isForbidden(url)) return reply("Domínio desativado.", 403);
    if (url.hostname === "www.acertosclub.net") {
      return Response.redirect(SITE + url.pathname + url.search, 301);
    }
    if (url.pathname === "/") {
      return Response.redirect(SITE + HOME + url.search, 302);
    }
    if (url.pathname === "/robots.txt") return new Response("User-agent: *\nAllow: /\n\nSitemap: "+SITE+"/sitemap.xml\n", {headers:{"content-type":"text/plain; charset=utf-8"}});
    if (url.pathname === "/sitemap.xml") return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+SITE+HOME+'</loc></url></urlset>', {headers:{"content-type":"application/xml; charset=utf-8"}});
    if (url.pathname === "/api-proxy" || url.pathname.startsWith("/api-proxy/")) return handleApiProxy(request);
    if (url.pathname.startsWith("/assets2/")) return handleAsset(request);
    if (url.pathname === "/api/boot-log") return new Response(null,{status:204,headers:{"cache-control":"no-store"}});
    if (url.pathname === "/api/clear-cache") return new Response(null,{status:204,headers:{"clear-site-data":'"cache"',"cache-control":"no-store"}});
    if (!["GET","HEAD"].includes(request.method)) return reply("Método inválido.",405);
    try {
      const response = await fetchAssetSafe(GITHUB_BASE + "/index.html?v="+VERSION, new Set([GITHUB_ORIGIN]));
      if (!response.ok) return reply("HTML corrigido não encontrado no GitHub.",502);
      const html = await response.text();
      if (!html.includes(VERSION) || !html.includes('"/api-proxy"')) {
        return reply("Envie o index.html corrigido ao GitHub antes de ativar o Worker.",503);
      }
      return new Response(request.method === "HEAD" ? null : html, {
        headers:{
          "content-type":"text/html; charset=utf-8",
          "cache-control":"no-store",
          "content-security-policy":CSP,
          "x-content-type-options":"nosniff",
          "referrer-policy":"strict-origin-when-cross-origin"
        }
      });
    } catch (_) {
      return reply("Não foi possível carregar o HTML autorizado.");
    }
  }
};
