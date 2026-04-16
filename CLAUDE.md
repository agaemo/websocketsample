# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Cloudflare Workers + Durable Objects を使った WebSocket サンプル。ルーム単位で接続を管理し、同じルームの全クライアントにブロードキャストする。

## Commands

```bash
# 依存関係インストール
npm install

# ローカル開発サーバー起動 (http://localhost:8787)
npm run dev

# 型チェック
npm run type-check

# Cloudflare へデプロイ
npm run deploy
```

## Architecture

### エントリーポイント ([src/index.ts](src/index.ts))

- `GET /` — テスト用 HTML クライアントを返す
- `GET /ws?room=<roomId>` — WebSocket にアップグレードし、ルーム名に対応する `ChatRoom` Durable Object へリクエストを転送する
- `Env` インターフェースを定義し、`ChatRoom` の DO バインディングを公開している

### Durable Object ([src/chat-room.ts](src/chat-room.ts))

- `ChatRoom` クラスが 1 ルーム = 1 インスタンスとして動作する
- `state.acceptWebSocket(ws)` で Hibernation API を使い、接続がアイドル中は Worker を休眠させてコストを抑える
- `webSocketMessage` / `webSocketClose` / `webSocketError` はランタイムから直接呼び出されるコールバック
- ブロードキャスト: `state.getWebSockets()` で全接続を取得し、送信者以外へ送る（休眠後も正確に動作する）

### 接続フロー

```
Client --[HTTP Upgrade]--> Worker (src/index.ts)
    --> ChatRoom DO (src/chat-room.ts)
        --> WebSocketPair で client/server に分割
        --> server 側を DO が保持、client 側をレスポンスで返す
```

### 型 ([src/globals.d.ts](src/globals.d.ts))

- `HtmlString` — HTML ファイルのインポートに付くブランド型。`string` のサブタイプ
- `declare module "*.html"` — `.html` ファイルを `import` すると自動的に `HtmlString` 型になる

## Environment

- ランタイムバージョン管理: mise ([.mise.toml](.mise.toml)) — `node = "lts"`
- Cloudflare 設定: [wrangler.jsonc](wrangler.jsonc)
  - `compatibility_flags: ["nodejs_compat"]` を有効化
  - Durable Object のマイグレーション (`migrations`) が定義済み
  - `rules` で `.html` ファイルをテキストとして読み込む設定済み
