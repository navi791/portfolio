# navi.log の記事を書く

## ブラウザで書く

リポジトリのルートで次を実行。終了は Control + C。

    python3 -m http.server 8000 --bind 127.0.0.1

[記事を書く](http://127.0.0.1:8000/editor.html#write) で新規作成。「記事を選ぶ」で既存記事を編集。「.md を開く」で原稿を読み込む。入力中に隣のプレビューが更新される。狭い画面では下側に表示される。

- 「下書きを保存」は同じブラウザ・同じ接続先のローカル保存。自動保存はないので閉じる前に保存。保存後は「この記事を編集」で戻れる。同じ ID の下書きは編集画面で公開記事より優先。公開版は必ず [公開画面](http://127.0.0.1:8000/docs/#blog) で確認する。
- 「.md を保存」は現在のフォームをダウンロードする。元ファイルへの上書きや同期はしない。ID は記事 URL に使うため改稿時は変更しない。別記事にするときは変更する。
- 「この1本を反映した posts.js を出力」は画面を開いた時点の公開記事に、今の入力だけを追加・更新する。出力したファイルで docs/posts.js を置き換える。次の1本を出力する前に、置き換えた状態でエディタを強制再読み込みする。複数の原稿をまとめるときは下の Python 版がおすすめ。
- 「従来の一括出力」には保存済みの全下書きが入る。非公開の原稿があるときは使わない。

## VS Code や Obsidian で書く

blog-kit/example.md をリポジトリ外にコピーして書く。ブラウザから保存した原稿も使える。GitHub の公開リポジトリには下書きを置かないこと。

    mkdir -p ~/Documents/navi-blog
    cp -n blog-kit/example.md ~/Documents/navi-blog/ospf-lab.md

原稿を編集し、確認してから反映する。Python 3.9 以上、追加パッケージ不要。

    python3 blog-kit/posts.py --check ~/Documents/navi-blog/ospf-lab.md
    python3 blog-kit/posts.py ~/Documents/navi-blog/ospf-lab.md

同じ ID を更新するときだけ --update を付ける。複数のパスを空白区切りで指定できる。指定しなかった記事は残る。初回は旧形式の3記事も JSON 形式に整形するので差分が大きくなる。変換できない形式の場合は処理を止める。

    python3 blog-kit/posts.py --update ~/Documents/navi-blog/ospf-lab.md

## 対応する書式

example.md の冒頭が設定の例。各項目は1行で指定。一般の YAML 全体には非対応。title は通常の文字列か JSON の二重引用符、tags はカンマ区切りか JSON 配列。art は下記のサムネイル ID。id は半角英数字と - と _。date は YYYY-MM-DD。

設定なしの .md も対応。先頭の「# タイトル」かファイル名をタイトル、取り込み日を日付に使う。英数字と - と _ で付けたファイル名は ID に使う。日本語ファイル名の場合は id を明示すること（ブラウザでは自動採番、Python では指定必須）。更新時に日付を維持するには date も明示する。

- 最初の行は一覧表示用に普通の文章にする。段落間は空行。
- # / ## / ### の見出しが2つ以上あると目次を表示。
- **強調**、インラインコード、行頭の - や 1. で簡単なリスト。
- 行頭に半角スペース4つ、またはバッククォート3つで囲むコードブロック。言語名の表示とコピーに対応。
- [リンク](https://example.org) の形式で HTTP / HTTPS を指定。
- 画像は docs/images/ に置き、本文は ![説明](images/lab.png) と書く。半角英数字と - _ を使った名前で PNG / JPEG / WebP / GIF に対応。画像も別途 git add する。
- HTML は文字として表示。表、入れ子、Obsidian 固有記法には非対応。

## 反映を確認する

[公開画面](http://127.0.0.1:8000/docs/#blog) を Command + Shift + R で再読み込み。記事を開き、確認してからコミットする。公開リポジトリに含める画像や設定例に個人情報や機密がないかも確認する。

    git diff -- docs/posts.js
    git add docs/posts.js
    git commit -m "docs: OSPFの隣接関係についての記事を追加"
    git push

## サムネイル

「記事を書く」→「サムネイル」を開いて絵を選ぶ。選択したら同じ欄を押して閉じられる。下書き・Markdown・公開用データのすべてに選んだ絵の ID が保存される。本文の画像とは別に記事一覧で使用する。

.md から指定する場合は先頭の設定に `art: cat` のように1行書く。省略時は cli。

| ID | 絵 | ID | 絵 |
| --- | --- | --- | --- |
| cli | ターミナル | switch | スイッチ |
| wifi | Wi-Fi | rack | サーバー |
| network | 構成図 | cable | LANケーブル |
| cloud | クラウド | lock | セキュリティ |
| code | プログラム | notes | 学習ノート |
| night | 夜の街 | cat | おやすみ猫 |
