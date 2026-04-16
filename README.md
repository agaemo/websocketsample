# websocketsample

Cloudflare Workers + Durable Objects を使った WebSocket サンプル。

ルーム単位で接続を管理し、同じルームに接続した全クライアントへメッセージをブロードキャストします。

## 技術スタック

- [Cloudflare Workers](https://workers.cloudflare.com/) — エッジランタイム
- [Durable Objects](https://developers.cloudflare.com/durable-objects/) — WebSocket セッションの状態管理
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/) — デプロイ CLI
- [mise](https://mise.jdx.dev/) — Node.js バージョン管理

## セットアップ

mise が未インストールの場合は先にインストールしてください。

```bash
# macOS
brew install mise
```

その他の環境は [mise 公式ドキュメント](https://mise.jdx.dev/getting-started.html) を参照してください。

```bash
# mise で Node.js をインストール
mise install

# 依存関係をインストール
npm install

# Cloudflare にログイン（初回のみ）
npx wrangler login
```

## 開発

```bash
npm run dev
```

`http://localhost:8787` でローカルサーバーが起動します。

## デプロイ

```bash
npm run deploy
```

## 仕組み

```
Client --[HTTP Upgrade /ws?room=xxx]--> Worker
    --> ChatRoom Durable Object (1ルーム = 1インスタンス)
        --> 接続中の全クライアントへブロードキャスト
```

Worker はルーティングのみを担当し、WebSocket の状態は `ChatRoom` Durable Object が保持します。Hibernation API を使用しているため、接続がアイドル状態の間は Worker が休眠しコストを抑えられます。
