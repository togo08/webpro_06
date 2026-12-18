# 期末レポート 開発者向け仕様書（仮）

## 概要

京葉線の例とは別に，ゲーム作品，プロ野球選手，作りたい料理を管理する3つのWebアプリを作る．

3システムとも，京葉線の実習と同様に，Expressでリクエストを処理し，データを表示する画面はEJSでHTMLを生成する．画面間はリンクとHTMLフォームで移動する．SPAは採用しない．

| システム | 一覧のURL | 一覧に表示する項目 |
| --- | --- | --- |
| ゲーム作品の情報管理 | `/games` | タイトル，対応機種，ジャンル |
| プロ野球選手のプロフィール管理 | `/players` | 選手名，所属球団，背番号 |
| 作りたい料理の候補管理 | `/recipes` | 料理名，調理時間 |

3システムのデータはそれぞれサーバ側の配列に保持する．サーバを再起動すると初期データに戻る．JavaScriptファイルの先頭には `"use strict";` を付ける．

## データ構造

各データの `id` はサーバで割り当てる数値とする．詳細・編集・削除では `id` で対象を特定する．並び順が変わっても，同じ `id` は同じデータを指す．

### ゲーム作品の情報管理

作品と対応機種の組み合わせを1件として登録する．一覧のタイトルを選ぶと，発売年を含む作品情報を表示する．

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| `id` | 数値 | ゲーム作品のID |
| `title` | 文字列 | タイトル |
| `platform` | 文字列 | 対応機種 |
| `genre` | 文字列 | ジャンル |
| `releaseYear` | 数値 | 発売年（西暦） |

### プロ野球選手のプロフィール管理

選手1人を1件として登録する．球団や背番号が変わった場合は，詳細画面から編集する．

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| `id` | 数値 | 選手のID |
| `name` | 文字列 | 選手名 |
| `team` | 文字列 | 所属球団 |
| `uniformNumber` | 文字列 | 背番号．`00` のような表記を保持する |
| `position` | 文字列 | 主なポジション |

### 作りたい料理の候補管理

作りたい料理を1件ずつ登録する．一覧で調理時間を見比べ，料理名を選ぶと材料とメモを確認できる．

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| `id` | 数値 | 料理のID |
| `name` | 文字列 | 料理名 |
| `ingredients` | 文字列 | 主な材料 |
| `minutes` | 数値 | 調理時間の目安（分） |
| `note` | 文字列 | 調理や下準備のメモ（任意） |

## 共通のページ遷移

一覧のタイトルや名前を押すと詳細へ進む．新規登録は一覧の「追加」，編集と削除は詳細のボタンから開く．登録・更新・削除が成功したら一覧に戻る．

```mermaid
stateDiagram-v2
    state "一覧" as List
    state "詳細" as Detail
    state "新規登録" as CreateForm
    state "編集" as EditForm
    state "削除確認" as DeleteConfirm

    [*] --> List
    List --> Detail: タイトルまたは名前を選ぶ
    Detail --> List: 一覧へ戻る
    List --> CreateForm: 追加
    CreateForm --> List: 登録またはキャンセル
    Detail --> EditForm: 編集
    EditForm --> List: 更新
    EditForm --> Detail: キャンセル
    Detail --> DeleteConfirm: 削除
    DeleteConfirm --> List: 削除を実行
    DeleteConfirm --> Detail: キャンセル
```

## HTTPメソッドとリソース名

`{resource}` に `games`，`players`，`recipes` のいずれかを入れる．3システムとも，画面を開くときはGET，フォームから登録・変更・削除を実行するときはPOSTを使う．

| HTTPメソッド | リソース名 | 処理と表示 |
| --- | --- | --- |
| GET | `/{resource}` | 登録済みデータを一覧に表示する |
| GET | `/{resource}/create` | 空の新規登録フォームを表示する |
| POST | `/{resource}` | 入力を確認し，IDを付けて配列に追加して一覧へ戻る |
| GET | `/{resource}/:id` | 指定された1件の全項目を表示する |
| GET | `/{resource}/edit/:id` | 現在の値を入れた編集フォームを表示する |
| POST | `/{resource}/update/:id` | 入力を確認して対象のデータを更新し，一覧へ戻る |
| GET | `/{resource}/confirm-delete/:id` | 削除対象のタイトルや名前を表示し，実行するか確認する |
| POST | `/{resource}/delete/:id` | 確認画面で指定された1件を削除し，一覧へ戻る |

追加・更新フォームでは，メモ以外の入力項目を必須とする．発売年は正の整数，調理時間は0以上の整数とする．入力に誤りがあればフォームに理由を表示する．指定されたIDが見つからないときは404を返す．

### ゲーム作品の情報管理の実装

データは `app5.js` の `games` 配列に保持する．登録時に `nextGameId` の値をIDとして割り当て，登録のたびに1増やす．サーバが動作している間は，削除したIDを新しい作品に再利用しない．詳細・編集・削除では，URLで指定されたIDと配列内の各作品のIDを比較し，対象の作品を探す．

| リソース | テンプレートまたは処理の詳細 |
| --- | --- |
| GET `/games` | `views/games.ejs` でタイトル，対応機種，ジャンルを表示する．タイトルのリンクから詳細へ移動する． |
| GET `/games/create` | `views/games_form.ejs` で空の登録フォームを表示する． |
| POST `/games` | `title`，`platform`，`genre`，`releaseYear` を受け取り，入力を確認して配列に新しい作品を追加する． |
| GET `/games/:id` | `views/games_detail.ejs` で指定作品のIDを含む全項目を表示する． |
| GET `/games/edit/:id` | `views/games_form.ejs` で対象作品の編集前の値を表示する． |
| POST `/games/update/:id` | 登録と同じ4項目を受け取り，IDを保ったまま対象作品の値を変更する． |
| GET `/games/confirm-delete/:id` | `views/games_delete.ejs` で対象のタイトルと対応機種を表示し，削除の実行またはキャンセルを選べるようにする． |
| POST `/games/delete/:id` | `splice()` で指定作品を配列から1件削除する． |

登録・更新時は文字列の前後の空白を取り除き，空欄がないか確認する．発売年は `Number()` で数値に変換し，`Number.isSafeInteger()` で正確に扱える整数かを確認した上で，1以上か判定する．誤った入力の場合はHTTPステータス400を返してフォームに入力値と理由を表示する．対象のIDが存在しない場合は404を返す．

### プロ野球選手のプロフィール管理の実装

データは `app5.js` の `players` 配列に保持する．登録時に `nextPlayerId` の値をIDとして割り当て，登録のたびに1増やす．サーバが動作している間は，削除したIDを新しい選手に再利用しない．詳細・編集・削除では，URLで指定された選手IDから配列内の対象データを探す．

| リソース | テンプレートまたは処理の詳細 |
| --- | --- |
| GET `/players` | `views/players.ejs` で選手名，所属球団，背番号を表示する．選手名のリンクから詳細へ移動する． |
| GET `/players/create` | `views/players_form.ejs` で空の登録フォームを表示する． |
| POST `/players` | `name`，`team`，`uniformNumber`，`position` を受け取り，入力を確認して配列に新しい選手を追加する． |
| GET `/players/:id` | `views/players_detail.ejs` で指定選手のIDを含む全項目を表示する． |
| GET `/players/edit/:id` | `views/players_form.ejs` で対象選手の編集前の値を表示する． |
| POST `/players/update/:id` | 登録と同じ4項目を受け取り，IDを保ったまま対象選手の値を変更する． |
| GET `/players/confirm-delete/:id` | `views/players_delete.ejs` で対象の選手名と所属球団を表示し，削除の実行またはキャンセルを選べるようにする． |
| POST `/players/delete/:id` | `splice()` で指定選手を配列から1件削除する． |

登録・更新時は4項目とも前後の空白を取り除き，空欄がないか確認する．背番号は文字列のまま保持するため，`00` などの表記も保存できる．誤った入力の場合はHTTPステータス400を返してフォームに入力値と理由を表示する．対象のIDが存在しない場合は404を返す．

初期データはNPB公式サイトに掲載されている2026年シーズン終了時の選手情報を参照した．

- [坂本勇人](https://npb.jp/bis/players/51955114.html)
- [近本光司](https://npb.jp/bis/players/71075138.html)
- [山田哲人](https://npb.jp/bis/players/91895133.html)

### 作りたい料理の候補管理の実装

データは `app5.js` の `recipes` 配列に保持する．登録時に `nextRecipeId` の値をIDとして割り当て，登録のたびに1増やす．サーバが動作している間は，削除したIDを新しい料理に再利用しない．詳細・編集・削除では，URLで指定された料理IDから配列内の対象データを探す．

| リソース | テンプレートまたは処理の詳細 |
| --- | --- |
| GET `/recipes` | `views/recipes.ejs` で料理名と調理時間を分単位で表示する．料理名のリンクから詳細へ移動する． |
| GET `/recipes/create` | `views/recipes_form.ejs` で空の登録フォームを表示する． |
| POST `/recipes` | `name`，`ingredients`，`minutes`，`note` を受け取り，入力を確認して配列に新しい料理候補を追加する． |
| GET `/recipes/:id` | `views/recipes_detail.ejs` で指定料理のIDを含む全項目を表示する． |
| GET `/recipes/edit/:id` | `views/recipes_form.ejs` で対象料理の編集前の値を表示する． |
| POST `/recipes/update/:id` | 登録と同じ4項目を受け取り，IDを保ったまま対象料理の値を変更する． |
| GET `/recipes/confirm-delete/:id` | `views/recipes_delete.ejs` で対象の料理名と調理時間を表示し，削除の実行またはキャンセルを選べるようにする． |
| POST `/recipes/delete/:id` | `splice()` で指定料理を配列から1件削除する． |

登録・更新時は各文字列の前後の空白を取り除き，料理名，主な材料，調理時間が入力されているか確認する．調理時間は `Number()` で数値に変換し，`Number.isSafeInteger()` で正確に扱える整数かを確認した上で，0以上か判定する．メモは任意で，詳細画面ではメモが空欄の場合に「なし」と表示する．誤った入力の場合はHTTPステータス400を返してフォームに入力値と理由を表示する．対象のIDが存在しない場合は404を返す．

## ソースコードの管理

授業用リポジトリ [togo08/webpro_06](https://github.com/togo08/webpro_06) で管理する．
