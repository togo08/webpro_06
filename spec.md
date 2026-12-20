# 期末レポート 開発者向け仕様書

## 共通仕様

### システムの概要

京葉線の例とは別に，ゲーム作品，プロ野球選手，作りたい料理を管理する3つのWebアプリケーションを開発した．3システムとも，Expressでリクエストを処理し，EJSでHTMLを生成する．画面間はリンクとHTMLフォームで移動し，SPAは採用しない．

| システム | 一覧のURL | 一覧に表示する項目 |
| --- | --- | --- |
| ゲーム作品の情報管理 | `/games` | タイトル，対応機種，ジャンル |
| プロ野球選手のプロフィール管理 | `/players` | 選手名，所属球団，背番号 |
| 作りたい料理の候補管理 | `/recipes` | 料理名，調理時間 |

サーバ側のプログラムは `app5.js` に記述し，画面表示に使用するEJSファイルは `views/` に置く．JavaScriptファイルの先頭には `"use strict";` を付けている．

### データの管理

3システムはそれぞれ別の配列にデータを保持する．サーバを起動すると初期データ3件が用意され，利用者による追加・更新・削除は動作中の配列に反映される．サーバの再起動時には初期データに戻る．

各データのIDはシステム内で一意の数値とし，サーバが自動で割り当てる．詳細・編集・削除ではパスパラメータ（`req.params.id`）で受け取ったIDから対象を探す．サーバの動作中は削除後もIDを再利用せず，配列内の位置が変わっても同じIDで対象を特定できるようにする．

### 統一した操作とリソース名

以下の表に3システム共通の操作を示す．`{resource}` には `games`，`players`，`recipes` のいずれかが入る．画面の表示はGET，データの登録・更新・削除はPOSTで処理する．

| HTTPメソッド | リソース名 | 機能 |
| --- | --- | --- |
| GET | `/{resource}` | 一覧を表示 |
| GET | `/{resource}/create` | 新規登録画面を表示 |
| POST | `/{resource}` | 新規登録 |
| GET | `/{resource}/:id` | 詳細を表示 |
| GET | `/{resource}/edit/:id` | 編集画面を表示 |
| POST | `/{resource}/update/:id` | 更新 |
| GET | `/{resource}/confirm-delete/:id` | 削除確認画面を表示 |
| POST | `/{resource}/delete/:id` | 削除 |

Expressでは `/create` と `/:id` のルートが重なるため，新規登録画面のルートを先に定義する．フォームからPOSTで送られた項目は `req.body` で受け取る．登録・更新・削除に成功した場合は `res.redirect()` で一覧のGETページへ移動する．新規登録のキャンセル先は一覧，編集と削除確認のキャンセル先は対象データの詳細画面である．

登録・更新時は入力された文字列の前後の空白を除去し，必須項目と数値の入力条件を確認する．入力に誤りがある場合はHTTPステータス400を返し，POST先のURLで入力フォームを再表示して，入力内容とエラーの理由を伝える．詳細・編集・更新・削除において指定されたIDが存在しない場合はHTTPステータス404を返す．

## 1. ゲーム作品の情報管理

### 概要

ゲーム作品と対応機種の組み合わせを1件として登録する．一覧のタイトルを選ぶと，発売年を含む作品情報を表示する．

### データ構造

データは `app5.js` の `games` 配列に保持する．IDの採番には `nextGameId` を使用し，登録のたびに1増やす．

| 項目名 | 型 | 入力 | 内容 |
| --- | --- | --- | --- |
| `id` | 数値 | 自動 | 作品のID |
| `title` | 文字列 | 必須 | タイトル |
| `platform` | 文字列 | 必須 | 対応機種 |
| `genre` | 文字列 | 必須 | ジャンル |
| `releaseYear` | 数値 | 必須 | 発売年（西暦）．1以上の整数 |

4項目を必須とする．発売年は `Number()` で数値に変換し，`Number.isSafeInteger()` で正確に扱える整数かを確認した上で，1以上か判定する．

### ページ遷移

タイトルのリンクから詳細に移動する．一覧から「作品を追加する」，詳細から「編集」または「削除」を選べる．登録・更新・削除の成功時には一覧を表示する．

```mermaid
stateDiagram-v2
    state "一覧 GET /games" as List
    state "詳細 GET /games/:id" as Detail
    state "新規登録 GET /games/create" as CreateForm
    state "登録処理 POST /games" as Create
    state "編集 GET /games/edit/:id" as EditForm
    state "更新処理 POST /games/update/:id" as Update
    state "削除確認 GET /games/confirm-delete/:id" as DeleteConfirm
    state "削除処理 POST /games/delete/:id" as Delete

    [*] --> List
    List --> Detail: タイトルをクリック
    Detail --> List: 一覧へ戻る
    List --> CreateForm: 作品を追加する
    CreateForm --> Create: 登録
    Create --> List: リダイレクト
    CreateForm --> List: キャンセル
    Detail --> EditForm: 編集
    EditForm --> Update: 更新
    Update --> List: リダイレクト
    EditForm --> Detail: キャンセル
    Detail --> DeleteConfirm: 削除
    DeleteConfirm --> Delete: 削除する
    Delete --> List: リダイレクト
    DeleteConfirm --> Detail: キャンセル
```

### リソースごとの機能

| HTTPメソッド | リソース名 | 受け取る値 | 機能と処理後の表示 |
| --- | --- | --- | --- |
| GET | `/games` | なし | `views/games.ejs` でタイトル，対応機種，ジャンルを一覧表示する．タイトルのリンクから詳細に移動する． |
| GET | `/games/create` | なし | `views/games_form.ejs` で空の新規登録フォームを表示する． |
| POST | `/games` | `title`，`platform`，`genre`，`releaseYear` | 入力を確認し，新しいIDを割り当てて `push()` で配列に追加する．成功時は一覧に戻る．入力エラー時は新規登録フォームを再表示する． |
| GET | `/games/:id` | `id` | `views/games_detail.ejs` で指定作品のIDを含む全項目を表示する．「ゲーム作品の一覧へ戻る」のリンクで一覧へ戻る． |
| GET | `/games/edit/:id` | `id` | `views/games_form.ejs` で現在の値を入力した状態の編集フォームを表示する． |
| POST | `/games/update/:id` | `id` と `title`，`platform`，`genre`，`releaseYear` | 入力を確認し，IDを保ったまま対象作品の値を変更する．成功時は一覧に戻る．入力エラー時は編集フォームを再表示する． |
| GET | `/games/confirm-delete/:id` | `id` | `views/games_delete.ejs` で作品のタイトルと対応機種を表示し，削除するか確認する． |
| POST | `/games/delete/:id` | `id` | 指定作品を `splice()` で配列から1件削除する．成功時は一覧に戻る． |

IDの検索には `findGameIndex()` を使用する．フォーム入力は `readGameForm()` で受け取り，`gameFormError()` で入力値の確認を行う．

## 2. プロ野球選手のプロフィール管理

### 概要

選手1人を1件として登録する．一覧の選手名を選ぶと詳細情報を表示する．球団や背番号が変わった場合は，詳細画面から編集できる．

### データ構造

データは `app5.js` の `players` 配列に保持する．IDの採番には `nextPlayerId` を使用し，登録のたびに1増やす．

| 項目名 | 型 | 入力 | 内容 |
| --- | --- | --- | --- |
| `id` | 数値 | 自動 | 選手のID |
| `name` | 文字列 | 必須 | 選手名 |
| `team` | 文字列 | 必須 | 所属球団 |
| `uniformNumber` | 文字列 | 必須 | 背番号．`00` のような表記を保持する |
| `position` | 文字列 | 必須 | 主なポジション |

4項目を必須とする．背番号は数値に変換せず文字列のまま保持するため，`00` などの表記も保存できる．

### ページ遷移

選手名のリンクから詳細に移動する．一覧から「選手を追加する」，詳細から「編集」または「削除」を選べる．登録・更新・削除の成功時には一覧を表示する．

```mermaid
stateDiagram-v2
    state "一覧 GET /players" as List
    state "詳細 GET /players/:id" as Detail
    state "新規登録 GET /players/create" as CreateForm
    state "登録処理 POST /players" as Create
    state "編集 GET /players/edit/:id" as EditForm
    state "更新処理 POST /players/update/:id" as Update
    state "削除確認 GET /players/confirm-delete/:id" as DeleteConfirm
    state "削除処理 POST /players/delete/:id" as Delete

    [*] --> List
    List --> Detail: 選手名をクリック
    Detail --> List: 一覧へ戻る
    List --> CreateForm: 選手を追加する
    CreateForm --> Create: 登録
    Create --> List: リダイレクト
    CreateForm --> List: キャンセル
    Detail --> EditForm: 編集
    EditForm --> Update: 更新
    Update --> List: リダイレクト
    EditForm --> Detail: キャンセル
    Detail --> DeleteConfirm: 削除
    DeleteConfirm --> Delete: 削除する
    Delete --> List: リダイレクト
    DeleteConfirm --> Detail: キャンセル
```

### リソースごとの機能

| HTTPメソッド | リソース名 | 受け取る値 | 機能と処理後の表示 |
| --- | --- | --- | --- |
| GET | `/players` | なし | `views/players.ejs` で選手名，所属球団，背番号を一覧表示する．選手名のリンクから詳細に移動する． |
| GET | `/players/create` | なし | `views/players_form.ejs` で空の新規登録フォームを表示する． |
| POST | `/players` | `name`，`team`，`uniformNumber`，`position` | 入力を確認し，新しいIDを割り当てて `push()` で配列に追加する．成功時は一覧に戻る．入力エラー時は新規登録フォームを再表示する． |
| GET | `/players/:id` | `id` | `views/players_detail.ejs` で指定選手のIDを含む全項目を表示する．「選手の一覧へ戻る」のリンクで一覧へ戻る． |
| GET | `/players/edit/:id` | `id` | `views/players_form.ejs` で現在の値を入力した状態の編集フォームを表示する． |
| POST | `/players/update/:id` | `id` と `name`，`team`，`uniformNumber`，`position` | 入力を確認し，IDを保ったまま対象選手の値を変更する．成功時は一覧に戻る．入力エラー時は編集フォームを再表示する． |
| GET | `/players/confirm-delete/:id` | `id` | `views/players_delete.ejs` で選手名と所属球団を表示し，削除するか確認する． |
| POST | `/players/delete/:id` | `id` | 指定選手を `splice()` で配列から1件削除する．成功時は一覧に戻る． |

IDの検索には `findPlayerIndex()` を使用する．フォーム入力は `readPlayerForm()` で受け取り，`playerFormError()` で入力値の確認を行う．

初期データはNPB公式サイトに掲載されている2026年シーズン終了時の選手情報を参照した．

- [坂本勇人](https://npb.jp/bis/players/51955114.html)
- [近本光司](https://npb.jp/bis/players/71075138.html)
- [山田哲人](https://npb.jp/bis/players/91895133.html)

## 3. 作りたい料理の候補管理

### 概要

作りたい料理を1件ずつ登録する．一覧で調理時間を見比べ，料理名を選ぶと材料とメモを確認できる．

### データ構造

データは `app5.js` の `recipes` 配列に保持する．IDの採番には `nextRecipeId` を使用し，登録のたびに1増やす．

| 項目名 | 型 | 入力 | 内容 |
| --- | --- | --- | --- |
| `id` | 数値 | 自動 | 料理のID |
| `name` | 文字列 | 必須 | 料理名 |
| `ingredients` | 文字列 | 必須 | 主な材料 |
| `minutes` | 数値 | 必須 | 調理時間の目安（分）．0以上の整数 |
| `note` | 文字列 | 任意 | 調理や下準備のメモ |

料理名，主な材料，調理時間を必須とする．調理時間は `Number()` で数値に変換し，`Number.isSafeInteger()` で正確に扱える整数かを確認した上で，0以上か判定する．メモの入力は任意であり，空欄の場合は詳細画面に「なし」と表示する．

### ページ遷移

料理名のリンクから詳細に移動する．一覧から「料理を追加する」，詳細から「編集」または「削除」を選べる．登録・更新・削除の成功時には一覧を表示する．

```mermaid
stateDiagram-v2
    state "一覧 GET /recipes" as List
    state "詳細 GET /recipes/:id" as Detail
    state "新規登録 GET /recipes/create" as CreateForm
    state "登録処理 POST /recipes" as Create
    state "編集 GET /recipes/edit/:id" as EditForm
    state "更新処理 POST /recipes/update/:id" as Update
    state "削除確認 GET /recipes/confirm-delete/:id" as DeleteConfirm
    state "削除処理 POST /recipes/delete/:id" as Delete

    [*] --> List
    List --> Detail: 料理名をクリック
    Detail --> List: 一覧へ戻る
    List --> CreateForm: 料理を追加する
    CreateForm --> Create: 登録
    Create --> List: リダイレクト
    CreateForm --> List: キャンセル
    Detail --> EditForm: 編集
    EditForm --> Update: 更新
    Update --> List: リダイレクト
    EditForm --> Detail: キャンセル
    Detail --> DeleteConfirm: 削除
    DeleteConfirm --> Delete: 削除する
    Delete --> List: リダイレクト
    DeleteConfirm --> Detail: キャンセル
```

### リソースごとの機能

| HTTPメソッド | リソース名 | 受け取る値 | 機能と処理後の表示 |
| --- | --- | --- | --- |
| GET | `/recipes` | なし | `views/recipes.ejs` で料理名，調理時間（分）を一覧表示する．料理名のリンクから詳細に移動する． |
| GET | `/recipes/create` | なし | `views/recipes_form.ejs` で空の新規登録フォームを表示する． |
| POST | `/recipes` | `name`，`ingredients`，`minutes`，`note` | 入力を確認し，新しいIDを割り当てて `push()` で配列に追加する．成功時は一覧に戻る．入力エラー時は新規登録フォームを再表示する． |
| GET | `/recipes/:id` | `id` | `views/recipes_detail.ejs` で指定料理のIDを含む全項目を表示する．「料理の一覧へ戻る」のリンクで一覧へ戻る． |
| GET | `/recipes/edit/:id` | `id` | `views/recipes_form.ejs` で現在の値を入力した状態の編集フォームを表示する． |
| POST | `/recipes/update/:id` | `id` と `name`，`ingredients`，`minutes`，`note` | 入力を確認し，IDを保ったまま対象料理の値を変更する．成功時は一覧に戻る．入力エラー時は編集フォームを再表示する． |
| GET | `/recipes/confirm-delete/:id` | `id` | `views/recipes_delete.ejs` で料理名と調理時間を表示し，削除するか確認する． |
| POST | `/recipes/delete/:id` | `id` | 指定料理を `splice()` で配列から1件削除する．成功時は一覧に戻る． |

IDの検索には `findRecipeIndex()` を使用する．フォーム入力は `readRecipeForm()` で受け取り，`recipeFormError()` で入力値の確認を行う．

## 講義の雛形から追加した処理と採用理由

第8〜10回講義の京葉線システムを基に，以下の処理を追加した．使用している機能と採用理由を整理する．

| 処理・機能 | 概要と採用理由 |
| --- | --- |
| `const` による配列の宣言 | 3システムの配列を `const` で宣言する．配列を参照する変数の再代入を防ぎながら，要素の追加・変更・削除は行えるためである． |
| IDによる検索 | URLから受け取るIDは文字列なので，配列内の数値IDを `String()` で文字列に変換し，`for` 文と厳密等価演算子 `===` で一致するデータを探す．一致した要素の位置を返し，見つからない場合は `-1` を返す．削除によって配列内の位置が変わっても，正しいデータを指定できるようにするためである． |
| IDの採番 | 登録時に次のIDを割り当て，その値を1増やす．削除されたIDをサーバの動作中に再利用せず，古いURLから別のデータを操作してしまうことを防ぐためである． |
| HTTPステータス404 | IDの検索結果が `-1` の場合，`res.status(404).send(...)` で対象が見つからないことを伝える．`return` でその後の処理を終了し，存在しないデータの表示・更新・削除を防ぐためである． |
| POSTによる削除 | GETで削除確認画面を表示し，確認画面のフォームからPOSTで削除を実行する．URLを開いただけでデータが削除されることを防ぐためである． |
| フォームの共用 | 新規登録と編集で同じEJSファイルを使用し，見出し，送信先URL，入力値などをサーバから渡す．共通の入力項目を管理しやすくし，入力エラー時にも同じフォームを表示できるようにするためである． |
| 入力項目ごとの共通処理 | 登録と更新で共通の入力取得関数を使用する．入力項目名の配列を `for...of` で順に調べ，`body[field]` と `data[field]` で項目名に対応する値を参照・設定する．同じ処理を項目ごとに繰り返し記述する必要がないためである． |
| デフォルト引数 `body = {}` | 入力取得関数に引数が渡されない場合や `undefined` が渡された場合は，空のオブジェクトを使用する．フォームのデータを受け取れなかった場合にも，入力項目の確認を行えるようにするためである． |
| `typeof` と条件演算子 `? :` | フォームから受け取った値が文字列かどうかを確認し，条件演算子で文字列なら前後の空白を除去した値，そうでなければ空文字列を設定する．文字列として扱えない値に文字列の処理を行ってエラーが発生することを防ぐためである． |
| `trim()` | 文字列の前後の空白を取り除く．必須項目に空白だけを入力して登録することを防ぐためである． |
| 必須項目の確認関数 | 登録・更新時に共通の関数で必須項目を確認し，入力に誤りがある場合はエラーメッセージを返す．HTMLフォームの入力条件に加えて，サーバ側でも入力を確認するためである． |
| `Number.isSafeInteger()` | 数値がJavaScriptで正確に扱える整数かを確認する．発売年や調理時間に小数や正確に扱えない数値を登録することを防ぐためである．発売年は1以上，調理時間は0以上という条件も確認する． |
| HTMLの `min`・`step` 属性 | 数値入力欄の最小値を指定し，1ずつの整数入力に制限する．入力時点で不正な数値に気付けるようにするためである．サーバ側でも入力値を確認する． |
| HTTPステータス400・`role="alert"` | 入力が不正な場合はステータス400を返し，フォームにエラーメッセージを表示する．`role="alert"` は支援技術にもエラーを伝えるための属性である．利用者が何を修正すべきか分かるようにするためである． |
| 一覧が0件の場合の表示 | EJSの `if` 文で `data.length === 0` を確認し，登録されたデータがないことを伝えるメッセージを表示する．すべてのデータを削除した場合にも一覧の状態を分かりやすくするためである． |
| 任意項目の表示 | 料理候補の詳細画面では，論理和演算子を使用し，メモが空欄の場合に「なし」と表示する．メモが登録されていないことを分かりやすくするためである． |
| 登録・更新・削除後のリダイレクト | `res.redirect()` で一覧のGETページに移動する．一覧を再読み込みした際に，同じ登録や更新のPOSTが繰り返されることを防ぐためである． |

## ソースコードの管理

授業用リポジトリ [togo08/webpro_06](https://github.com/togo08/webpro_06) で管理する．

## 関連仕様書

- [管理者向け仕様書](admin.md)（3システム共通）
- [利用者向け仕様書](user.md)（ゲーム作品の情報管理）
