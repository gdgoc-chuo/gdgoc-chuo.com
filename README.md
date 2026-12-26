# gdgoc-chuo.com

GDGoC Chuo 公式サイト

## どこを直せばよいか

ページの文章は、すべて `public` の中のHTMLファイルに書いてあります。

| 直したいところ | ファイル |
| --- | --- |
| ホーム | `public/index.html` |
| サークル紹介・参加方法 | `public/about.html` |
| プロジェクト | `public/projects.html` |
| ブログの一覧 | `public/blog/index.html` |
| ブログの各記事 | `public/blog/番号/index.html`（画像も同じフォルダ） |
| ホームのタイプ文字 | `public/js/home.js` |

- ブログのタイトルや説明を変えるときは、記事と一覧の両方を直してください
- 上のメニューは各HTMLに書いてあるので、変えるときは全ページ（と `template`）を直してください

## フォルダの構成

```
public/            公開されるファイル
├ index.html       ホーム
├ about.html       サークル紹介
├ projects.html    プロジェクト
├ gdg.jpeg         タブのアイコンとSNS共有用の画像
├ blog/            ブログの一覧と記事
├ css/             見た目
├ js/              動き
└ images/          ロゴ、アイコン、各ページの画像
template           ブログ記事のひな形
```

CSSは、全ページ共通が `base.css`、記事の本文が `text-content.css` と `text-page.css`、おすすめ記事が `posts.css` です。ほかはページ名と同じ名前です（`list-page.css` はブログ一覧の土台、`select.css` はブログ一覧とプロジェクトの共通部分）。

## ブログを追加する流れ

1. リポジトリをフォーク
2. クローン
3. `git checkout -b docs/update-blog` でブランチを切り替え
4. `public/blog` 内に `NUMBER` ディレクトリを作成し、その中に `index.html` を追加 (詳細は[ブログファイルの書き方](#ブログファイルの書き方)に)
5. `public/blog/index.html` 内に追加したブログを記載 (詳細は[ブログ一覧への追加](#ブログ一覧への追加)に)
6. Pull Requestを送る

### ブログファイルの書き方

- `public/blog` 内に `NUMBER` フォルダを作成し `template` をコピペして `index.html` にリネーム
    - 例 (現在1-7のフォルダがあるとき): `public/blog/8/index.html` を追加


    ```html
    <!DOCTYPE html>
    <html lang="ja">
    <head>
    	<title>ここにタイトル</title>

    	<meta charset="utf-8" />
    	<meta name="viewport" content="width=device-width" />
    	<meta name="description" content="ここに記事の説明" />

    	<link rel="icon" type="image/jpeg" href="https://gdgoc-chuo.com/gdg.jpeg" />

    	<meta property="og:title" content="ここにタイトル" />
    	<meta property="og:description" content="ここに記事の説明" />
    	<meta property="og:type" content="website" />
    	<meta property="og:locale" content="ja_JP" />
    	<meta property="og:site_name" content="GDGoC Chuo University" />
    	<meta property="og:url" content="https://gdgoc-chuo.com/blog/NUMBER" />
    	<meta property="og:image" content="https://gdgoc-chuo.com/gdg.jpeg" />

    	<meta name="twitter:card" content="summary_large_image" />
    	<meta name="twitter:site" content="@gdgs_chuo" />

    	<link rel="stylesheet" href="/css/text-page.css" />
    </head>

    <body>
    	<header>
    		<div id="header-inner">
    			<a id="header-home-link" href="/">
    				<picture>
    					<source srcset="/images/logo/logo-dark.png" media="(prefers-color-scheme: dark)">
    					<img src="/images/logo/logo.png" alt="GDGoC Chuo University" width="1920" height="390">
    				</picture>
    			</a>
    			<button id="menu-button" type="button" popovertarget="header-nav" aria-label="メニュー"></button>
    			<nav id="header-nav" aria-label="メインメニュー" popover>
    				<a href="/about">サークル紹介</a>
    				<a href="/blog" aria-current="true">ブログ</a>
    				<a href="/projects">プロジェクト</a>
    				<a class="join-link" href="/about#join">参加する</a>
    				<a class="icon-link icon-x" href="https://x.com/gdgs_chuo" aria-label="X"></a>
    				<a class="icon-link icon-instagram" href="https://www.instagram.com/gdgs_chuo" aria-label="Instagram"></a>
    			</nav>
    		</div>
    	</header>
    	<main>
    		<div id="main-inner" class="text-content">
    			<h1>ここにタイトル</h1>
    			<p class="article-date">2026年8月</p>
    			<p>ここに本文を記述</p>
    		</div>
    		<section class="posts" data-posts="related">
    			<h2 class="posts-heading">おすすめ記事</h2>
    			<p class="posts-more"><a href="/blog">ブログ一覧へ</a></p>
    		</section>
    	</main>
    	<script src="/js/choose.js"></script>
    	<script src="/js/posts.js"></script>
    </body>
    </html>
    ```

- `og:image` はSNSで共有されたときの画像です。記事に横長の画像があれば `https://gdgoc-chuo.com/blog/NUMBER/画像ファイル名` に変更してください

### ブログ一覧への追加

`public/blog/index.html` の `<ul>` の先頭に以下を追加します。

```html
<li class="entry">
  <div>
    <p class="entry-meta">2026年8月 / イベント</p>
    <h2 class="entry-title"><a href="/blog/NUMBER">ここにタイトル</a></h2>
    <p class="entry-description">ここに記事の説明</p>
  </div>
  <div class="entry-image"><img src="/blog/NUMBER/画像ファイル名" alt="" width="幅" height="高さ" loading="lazy" /></div>
</li>
```

- 日付は年と月だけ（イベントの記事は開催した月）。一覧の `entry-meta` と記事の `article-date` を同じにしてください
- ジャンルは `イベント` か `開発`
- 画像がない場合は `<div class="entry-image"></div>` と空にすると、代わりに `< >` のマークが表示されます

## プロジェクトを追加する流れ

`public/projects.html` の `<div class="project">` を1つコピーして書き換えます。`checked` は最初に表示する1つだけに付けてください。`project-date` には公開した年と月を書きます。

## 入会フォームを変えるとき

`public/index.html` と `public/about.html` にある `forms.gle` のリンクを、2か所とも書き換えてください。

## 自動で更新される場所

ホームの新着記事、ブログ一覧のジャンル、各記事の下のおすすめ記事は、`public/blog/index.html` の一覧から自動で作られます。ホームのプロジェクト一覧は `public/projects.html` から自動で作られます。
