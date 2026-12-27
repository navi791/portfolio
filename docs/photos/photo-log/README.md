# navi.log / Photo Log

## まず見る

preview.html をブラウザで開くと、動作確認用のドット絵8枚で写真タブが開きます。「手元の写真で試す」で複数の画像を選択できます。選んだ画像は送信・保存されません。元の表示に戻すには「見本に戻す」を押します。プレビューはサイトに追加する必要がありません。

## 導入

ZIP をダウンロードフォルダに解凍し、次を実行します。

    cd ~/work/portfolio
    git apply --check ~/Downloads/photo-log/photo-log.patch && git apply ~/Downloads/photo-log/photo-log.patch
    python3 photo-kit/photos.py
    python3 -m http.server 8000 --bind 127.0.0.1

[写真タブ](http://127.0.0.1:8000/docs/#photos) を開きます。写真がなければ「写真はまだありません。」と表示されます。見本画像やファイル選択ボタンは公開サイトに入りません。停止は Control+C です。

パッチは portfolio(3).zip の docs/gallery.js、photo-kit/gallery.js、photo-kit/photos.py、photo-kit/README.md、README.md に対応します。適用時にエラーが出たら二重適用や変更の競合がないか git status で確認してください。

## 更新

写真のファイル名やタグは PHOTOS.md を参照してください。元画像はそのまま公開されるため、公開前に位置情報・写り込みを確認してください。写真加工やEXIF削除はこの版に含まれません。

    git add docs/gallery.js photo-kit/gallery.js photo-kit/photos.py photo-kit/README.md README.md
    git diff --cached --stat
    git commit -m "feat(photos): 写真を縦横比に合わせて配置し複数タグで絞り込めるようにする"

写真の追加は画像と docs/photos.js を別のコミットにまとめると管理しやすくなります。
