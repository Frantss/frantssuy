import type {} from "./server/request-context";
import handler, { createServerEntry } from "@tanstack/solid-start/server-entry";
import { paraglideMiddleware } from "@/paraglide/server";
import { cache_personalContent } from "@/shared/cache-control";

export default createServerEntry({
  async fetch(request, options) {
    const url = new URL(request.url);

    if (
      (request.method === "GET" || request.method === "HEAD") &&
      url.pathname.length > 1 &&
      url.pathname.endsWith("/") &&
      !url.pathname.startsWith("/api/")
    ) {
      const normalizedPath = url.pathname.replace(/\/+$/, "") || "/";

      return new Response(null, {
        status: 301,
        headers: { location: `${normalizedPath}${url.search}` },
      });
    }

    const response = await paraglideMiddleware(request, () => handler.fetch(request, options));

    if (
      response.headers.get("content-type")?.startsWith("text/html") &&
      !response.headers.has("cache-control")
    ) {
      response.headers.set("cache-control", cache_personalContent);
    }

    return response;
  },
});
