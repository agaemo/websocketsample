import HTML_CLIENT from "./templates/client.html";

function htmlResponse(body: HtmlString): Response {
  return new Response(body, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export { ChatRoom } from "./chat-room";

export interface Env {
  CHAT_ROOM: DurableObjectNamespace;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // WebSocket upgrade: /ws?room=<roomId>
    if (url.pathname === "/ws") {
      const roomId = url.searchParams.get("room") ?? "default";
      const id = env.CHAT_ROOM.idFromName(roomId);
      const room = env.CHAT_ROOM.get(id);
      return room.fetch(request);
    }

    // HTML client
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return htmlResponse(HTML_CLIENT);
    }

    return new Response("Not Found", { status: 404 });
  },
};
