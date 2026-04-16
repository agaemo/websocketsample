/**
 * ブランド型のキー。unique symbol により他の型と混同されない印を付ける。
 * コンパイラ上にのみ存在し、ランタイムコストはゼロ。
 */
declare const htmlBrand: unique symbol;

/**
 * HTML 文字列を表すブランド型。
 * string のサブタイプなので Response などの string を受け取る API にそのまま渡せる。
 * .html ファイルの import を通した文字列だけがこの型になり、生の string との混同をコンパイル時に防ぐ。
 */
type HtmlString = string & { readonly [htmlBrand]: true };

/**
 * .html ファイルを import すると HtmlString 型として扱う。
 * wrangler.jsonc の rules で Text ローダーが処理する。
 */
declare module "*.html" {
  const content: HtmlString;
  export default content;
}
