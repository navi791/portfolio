# navi.log

ネットワークに関する技術記事と活動記録をまとめたポートフォリオです。HTML、CSS、JavaScriptだけで動きます。

## GitHub Pages の初期設定

1. 公開前に表示名、大学・団体名、資格、サンプル記事の本文と日付を確認します。公開リポジトリでは docs 以外のソースも閲覧できます。
2. GitHub で空のリポジトリを作成します。例は portfolio です。
3. このフォルダーの中身を main にアップロードします。リポジトリ直下に docs があり、その中に index.html があれば正しい配置です。ブラウザでアップロードするときは docs フォルダーごとドラッグします。
4. Settings → Pages → Build and deployment で Deploy from a branch を選び、main と /docs を指定して Save を押します。
5. 反映後に Settings → Pages の Visit site から確認します。通常のプロジェクトサイトは https://ユーザー名.github.io/portfolio/ です。

[GitHub公式ガイド](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 記事の追加と編集

最新版を手元に用意し、このフォルダーでターミナルを開いて次を実行します。

    python3 -m http.server 8000 --bind 127.0.0.1

- 公開画面の確認は http://127.0.0.1:8000/docs/ を開きます。
- 執筆は http://127.0.0.1:8000/editor.html#write を開きます。見出しは「## 」で始め、コードは各行に半角スペースを4つ付けます。段落の間には空行を入れます。
- 「下書きを保存」でプレビューし、閉じてから「記事を書く」→「全記事を出力」を選びます。保存前の入力は出力されません。
- **全下書きが含まれる**ので、非公開の内容がないことを確認して docs/posts.js を置き換えます。公開画面を再読み込みして確認し、変更した docs/posts.js を main にコミットすると更新されます。
- 下書きは同じブラウザ・同じ接続先にのみ残り、同じIDの記事より優先されます。別サイトや別端末には同期されません。古い下書きで新しい記事を上書きしないよう、変更差分を確認してください。サーバーは Control+C で終了できます。

## プロフィールの変更

冒頭の自己紹介は docs/index.html、活動記録・自己紹介タブと記事の署名は docs/app.js で変更できます。編集画面にも反映するときは editor.html と editor.js の同じ箇所を変更します。イラストは docs/art.js で描画します。
