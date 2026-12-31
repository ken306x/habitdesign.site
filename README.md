# 習慣化デザインラボ Webサイト(habitdesign.site)

宮城大学 太田賢研究室の公開サイトです。GitHub Pages が `main` ブランチのファイルをそのまま配信します。
`main` に取り込むと、すぐに公開されます。

## 構成

| 場所 | 内容 |
|---|---|
| `index.html`、`access.html`、`ohtalab/` など | 日本語の25ページ(自動で作られるので、直接は編集しない) |
| `en/` | 英語の25ページ(同じく自動で作られる) |
| `css/`、`js/`、`fonts/`、`assets/w/`、`sitemap.xml` | ページが使うファイル(自動で作られる) |
| `news.html`、`publications.html`、`admissions.html`、`note/` | 古いアドレスから移動させるページ |
| `assets/` のほかのファイル | 前のサイトの写真と動画。いまのページでは使っていない |
| `_src/` | 元の文章、絵、プログラム。編集するのはここだけ |

## 直し方

1. `_src/pages/` のファイルで日本語の文を直します。トップページは `_src/top/top.html` です。
2. 直した日本語の文に合わせて、`_src/en_text.json` の英訳を直します。左が日本語、右が英語です。
3. `python3 _src/build.py` を実行します。英訳が足りないときは、足りない文が表示されて止まります。
4. サイトに出す前に、`_src/build.py` の `DATE`(sitemap の更新日)を直します。

最初の1回だけ `pip install fonttools brotli` が必要です。
アクセス解析のタグを外した確認用は `python3 _src/build.py --preview 書き出す場所` で作れます。

### ニュースを足すとき

- `_src/pages/news.html` に全文を足し、`id="n20261116"` の形で日付の目印を付けます。
- `_src/top/top.html` のニュース3件を新しいものに入れ替え、短い見出しと目印へのリンクを書きます。
- トップの英語の見出しは、`_src/build.py` の `R` にある対応表を直します。

## ファイルの名前と公開するアドレス

`_src/build.py` の `PATH` に対応表があります。前のサイトと同じアドレスを使っています。

- `collaborate.html` は `work-with-us.html`、`read.html` は `column.html` になります。
- `lab.html`、`members.html`、`join.html`、`news.html`、`publications.html` は `ohtalab/` の下に入ります。

## トップページの場面

- WebGL で描いています。動きと描画は `_src/top/p_*.js`、街と人の形のデータは `data.json`、`men.json`、`cat.json` です。
- サイトが読むのは、この3つを小さく詰めた `pack.json` です。3つのどれかを変えたときは `node _src/top/pack.js` を動かしてから `build.py` を動かします。詰めたあと元と同じ中身に戻るかも、このときに確かめます。
- 街(`js/town.js`)を先に読み、人とネコ(`js/people.js`)はそのあとに読みます。どちらも画面とは別の処理(Worker)で元に戻します。
- トップページの書体は、使う文字だけを入れた `fonts/top-*.woff2` です。`build.py` が作ります。
- 街の形は OpenStreetMap contributors と Overture Maps Foundation(ODbL)、標高は Mapzen、USGS、NOAA のデータです。出典の表示は消さないでください。
- 人の形は MakeHuman(CC0)から作りました。
- 書体は Zen Kaku Gothic Antique(SIL Open Font License)です。ページで使う文字だけを `fonts/` に入れています。
