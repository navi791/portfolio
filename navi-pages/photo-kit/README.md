# 写真タブを追加する

前の GitHub Pages 版の docs と同じ階層に photo-kit フォルダを置きます。Mac のターミナルでプロジェクト直下に移動し、次の2行を実行します。

    python3 photo-kit/photos.py
    python3 -m http.server 8000 --bind 127.0.0.1

http://127.0.0.1:8000/docs/#photos で確認します。停止は Control + C です。記事用 editor.html は変更しません。

## 写真の追加・削除

docs/photos に公開用の JPEG、PNG、WebP を置きます。HEIC は先に JPEG などに書き出します。長辺 1600〜2000px 程度を目安に、位置情報や顔、名札、機器のラベルが入っていないか確認してください。画像は加工されず、そのまま公開されます。非公開の原本はリポジトリ外で保管してください。

例として 2026-12-26_夕暮れの駅.jpg は「夕暮れの駅」と表示されます。ファイル名の降順なので先頭に日付を付けると新しい順になります。日付を省いても構いません。

画像を追加、削除、改名するたびに python3 photo-kit/photos.py を実行します。docs/photos.js は自動生成なので直接書き換えないでください。初回は docs/index.html の末尾にスクリプトを追加し、docs/gallery.js を配置します。何度実行してもタブは増えません。

## GitHub Pages への反映

既存の編集は先に別のコミットに分けると見返しやすくなります。git status と git diff --cached で内容を確認してください。初回は docs/index.html、docs/gallery.js、docs/photos.js をコミットします。photo-kit も保存する場合は一緒に追加できます。次回からは公開対象の写真と docs/photos.js を一緒にコミットし、git push します。公開元は引き続き main の /docs です。
