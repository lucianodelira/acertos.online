export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  // Encaminha /api-proxy para o backend
  const targetBase = "https://api.multitech-a.com/api";
  const target = targetBase + url.pathname.replace("/api-proxy", "") + url.search;

  const newRequest = new Request(target, {
    method: request.method,
    headers: request.headers,
    body: request.body,
    redirect: "manual",
  });

  const response = await fetch(newRequest);
  return new Response(response.body, response);
}
