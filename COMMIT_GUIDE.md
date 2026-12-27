# コミットメッセージのルール

navi.log の変更履歴を分かりやすく管理するためのガイドです。Conventional Commits を参考にしています。

## 基本形式

```text
type(scope): 変更内容
```

例：`feat(portfolio): 簡易表示モードを追加`

- type：変更の目的（必須）
- scope：変更対象（省略可能）
- 変更内容：何を変更したかを日本語で簡潔に記述

## 変更の種類

| type | 判断基準 | 例 |
| --- | --- | --- |
| feat | 新しい機能・動作を追加した | 写真ギャラリー機能を追加 |
| fix | 意図しない動作を直した | スマホでの表示崩れを修正 |
| content | 掲載情報を追加・更新した | 技術記事や活動実績を追加 |
| ui | 見た目を意図的に変更した | 背景色やLEDの色を変更 |
| docs | 開発・運用の説明文書を更新した | READMEに公開手順を追記 |
| refactor | 動作を変えず内部構造を整理した | CSSを別ファイルに分離 |
| style | コードの書式だけを整えた | インデントや空白を統一 |
| perf | 処理性能を改善した | 画像の読み込みを高速化 |
| test | テストを追加・修正した | リンクのテストを追加 |
| chore | その他の管理作業を行った | .gitignoreを追加 |
| build | ビルドや依存関係を変更した | ビルド設定を更新 |
| ci | CI/CDの設定を変更した | GitHub Actionsを追加 |
| revert | 過去の変更を取り消した | LED点滅の変更を取り消す |

`content` と `ui` は navi.log 独自の分類です。`style` はサイトの見た目ではなく、コードの書式を指します。

## 迷ったときの判断方法

ファイルの種類ではなく、変更した目的で判断します。

1. 不具合を直した？ → `fix`
2. 新しい機能や動作を追加した？ → `feat`
3. 掲載する情報や記事を変えた？ → `content`
4. READMEなどの説明文書を変えた？ → `docs`
5. 見た目を意図的に変えた？ → `ui`
6. 動作を変えず内部構造を整理した？ → `refactor`
7. コードの書式だけを変えた？ → `style`
8. 性能・テスト・管理作業など？ → `perf` / `test` / `chore` など

### 同じ写真ギャラリーでも目的によって変わる

| 変更内容 | type |
| --- | --- |
| 写真を掲載できる仕組みを作った | feat |
| 写真を10枚追加した | content |
| 写真が表示されない問題を直した | fix |
| 写真の角を丸くした | ui |
| 表示処理の重複を整理した | refactor |
| インデントを揃えた | style |
| 読み込みを高速化した | perf |

## scope の例

| scope | 対象 |
| --- | --- |
| portfolio | 企業向け簡易ポートフォリオ |
| social | SNSモード |
| blog | 技術ブログ |
| photos | 写真ギャラリー |
| research | 研究紹介 |
| animation | アニメーション |
| mobile | スマートフォン表示 |

## navi.log での記述例

```text
feat(portfolio): 簡易表示モードを追加
feat(animation): パケットアニメーションを追加
content(portfolio): IWSC2026の登壇資料と公式リンクを追加
content(research): 所属研究室の情報を追加
content(blog): OSPFの技術記事を追加
ui(animation): スイッチのLEDの発光色を変更
fix(mobile): ナビゲーションの表示崩れを修正
refactor: ディレクトリ構成を整理
docs: READMEの運用手順を更新
chore: .gitignoreを追加
```

## コミット前の確認

- 1コミットにつき1つの目的を意識する。
- 「修正」「更新」だけで終わらせず、対象を明確にする。
- 機能追加とコンテンツ更新は、可能なら別のコミットにする。
- 接頭辞とscopeは英語、変更内容は日本語で統一する。

```bash
git status
git diff
git add <変更したファイル>
git diff --staged
git commit -m "type(scope): 変更内容"
git push
```

分類には必ずしも唯一の正解があるわけではありません。迷った場合は、変更の主な目的に合う種類を選び、一貫性を保ちます。

## 参考

- [Conventional Commits 公式仕様（日本語）](https://www.conventionalcommits.org/ja/v1.0.0/)
