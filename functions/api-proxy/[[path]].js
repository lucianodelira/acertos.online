export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Se a requisição for para /api-proxy, encaminha para o backend
    if (url.pathname.startsWith("/api-proxy")) {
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

    // Qualquer outra coisa (por enquanto)
    return new Response("Site em configuração", {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  },
};
