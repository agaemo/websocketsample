export class ChatRoom implements DurableObject {
  constructor(
    private readonly state: DurableObjectState,
    _env: unknown
  ) {}

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }

    const { 0: client, 1: server } = new WebSocketPair();
    this.state.acceptWebSocket(server);

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): void {
    const text = typeof message === "string" ? message : new TextDecoder().decode(message);
    // state.getWebSockets() returns all active connections managed by the Hibernation API
    for (const session of this.state.getWebSockets()) {
      if (session !== ws) {
        session.send(text);
      }
    }
  }

  webSocketClose(): void {}

  webSocketError(): void {}
}
