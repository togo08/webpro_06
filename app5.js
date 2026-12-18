"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

app.get("/janken2", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';

  if( hand==cpu ) judgement = 'あいこ';
  else if( (hand=='グー' && cpu=='チョキ') ||
           (hand=='チョキ' && cpu=='パー') ||
           (hand=='パー' && cpu=='グー') ) {
    judgement = '勝ち';
    win += 1;
  }
  else judgement = '負け';
  total += 1;

  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  };
  res.render( 'janken2', display );
});

// 京葉線の駅データ（講義の例ではデータベースの代わりに配列を使用）
let station = [
  { id: 1, code: "JE01", name: "東京駅" },
  { id: 2, code: "JE07", name: "舞浜駅" },
  { id: 3, code: "JE12", name: "新習志野駅" },
  { id: 4, code: "JE13", name: "幕張豊砂駅" },
  { id: 5, code: "JE14", name: "海浜幕張駅" },
  { id: 6, code: "JE05", name: "新浦安駅" }
];

let station2 = [
  { id: 1, code: "JE01", name: "東京駅", change: "総武本線，中央線，etc", passengers: 403831, distance: 0 },
  { id: 2, code: "JE02", name: "八丁堀駅", change: "日比谷線", passengers: 31071, distance: 1.2 },
  { id: 3, code: "JE05", name: "新木場駅", change: "有楽町線，りんかい線", passengers: 67206, distance: 7.4 },
  { id: 4, code: "JE07", name: "舞浜駅", change: "舞浜リゾートライン", passengers: 76156, distance: 12.7 },
  { id: 5, code: "JE12", name: "新習志野駅", change: "", passengers: 11655, distance: 28.3 },
  { id: 6, code: "JE17", name: "千葉みなと駅", change: "千葉都市モノレール", passengers: 16602, distance: 39.0 },
  { id: 7, code: "JE18", name: "蘇我駅", change: "内房線，外房線", passengers: 31328, distance: 43.0 }
];


app.get("/keiyo2", (req, res) => {
  res.render('keiyo2', { data: station2 });
});

app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});


app.get("/keiyo2_add", (req, res) => {
  let id = Number(req.query.id);
  let code = req.query.code;
  let name = req.query.name;
  let change = req.query.change;
  let passengers = Number(req.query.passengers);
  let distance = Number(req.query.distance);
  let newdata = { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance };
  station2.push(newdata);
  res.render('keiyo2', { data: station2 });
});

app.get("/keiyo2/:number", (req, res) => {
  const number = req.params.number;
  const detail = station2[number];
  res.render('keiyo2_detail', { id: number, data: detail });
});

app.get("/keiyo2/confirm-delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!Number.isInteger(number) || String(number) !== req.params.number ||
      number < 0 || number >= station2.length) {
    return res.sendStatus(404);
  }
  const detail = station2[number];
  res.render('keiyo2_delete', { id: number, data: detail });
});

app.get("/keiyo2/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!Number.isInteger(number) || String(number) !== req.params.number ||
      number < 0 || number >= station2.length) {
    return res.sendStatus(404);
  }
  if (req.query.id !== undefined && req.query.id !== String(station2[number].id)) {
    return res.status(409).send('駅一覧を開き直して、削除する駅を確認してください。');
  }
  station2.splice(number, 1);
  res.redirect('/keiyo2');
});

app.post("/keiyo2", (req, res) => {
  let id = 1;
  for (const row of station2) {
    if (row.id >= id) {
      id = row.id + 1;
    }
  }
  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change || '';
  const passengers = Number(req.body.passengers);
  const distance = Number(req.body.distance);
  const newdata = { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance };
  station2.push(newdata);
  res.render('keiyo2', { data: station2 });
});

app.get("/keiyo2/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!Number.isInteger(number) || String(number) !== req.params.number ||
      number < 0 || number >= station2.length) {
    return res.sendStatus(404);
  }
  const detail = station2[number];
  res.render('keiyo2_edit', { id: number, data: detail });
});

app.post("/keiyo2/update/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!Number.isInteger(number) || String(number) !== req.params.number ||
      number < 0 || number >= station2.length) {
    return res.sendStatus(404);
  }
  const detail = station2[number];
  detail.code = req.body.code;
  detail.name = req.body.name;
  detail.change = req.body.change || '';
  detail.passengers = Number(req.body.passengers);
  detail.distance = Number(req.body.distance);
  res.redirect('/keiyo2');
});

app.get("/keiyo", (req, res) => {
  res.render('db2', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push(newdata);
  res.render('db2', { data: station });
});

// 自分の題材：読みたい本の一覧
let books = [
  { id: 1, title: "星の王子さま", author: "サン＝テグジュペリ" },
  { id: 2, title: "銀河鉄道の夜", author: "宮沢賢治" },
  { id: 3, title: "吾輩は猫である", author: "夏目漱石" }
];

app.get("/books", (req, res) => {
  res.render('books', { data: books });
});

app.get("/books_add", (req, res) => {
  let id = req.query.id;
  let title = req.query.title;
  let author = req.query.author;
  let newdata = { id: id, title: title, author: author };
  books.push(newdata);
  res.render('books', { data: books });
});

// ゲーム作品の情報管理
const games = [
  { id: 1, title: "スーパーマリオブラザーズ", platform: "ファミリーコンピュータ", genre: "アクション", releaseYear: 1985 },
  { id: 2, title: "マリオカート8 デラックス", platform: "Nintendo Switch", genre: "レース", releaseYear: 2017 },
  { id: 3, title: "あつまれ どうぶつの森", platform: "Nintendo Switch", genre: "シミュレーション", releaseYear: 2020 }
];

// 削除後もIDを使い回さない
let nextGameId = 1;
for (const game of games) {
  if (game.id >= nextGameId) {
    nextGameId = game.id + 1;
  }
}

app.get("/games", (req, res) => {
  res.render('games', { data: games });
});

// URLで指定された作品IDから配列内の位置を調べる
function findGameIndex(id) {
  for (let i = 0; i < games.length; i++) {
    if (String(games[i].id) === id) {
      return i;
    }
  }
  return -1;
}

function readGameForm(body = {}) {
  const data = {};
  for (const field of ["title", "platform", "genre", "releaseYear"]) {
    data[field] = typeof body[field] === "string" ? body[field].trim() : "";
  }
  return data;
}

function gameFormError(data) {
  if (!data.title || !data.platform || !data.genre || !data.releaseYear) {
    return 'タイトル，対応機種，ジャンル，発売年はすべて必須です．';
  }
  const year = Number(data.releaseYear);
  if (!Number.isSafeInteger(year) || year < 1) {
    return '発売年は1以上の整数を入力してください．';
  }
  return '';
}

// /games/:id より先に新規登録画面のルートを登録する
app.get("/games/create", (req, res) => {
  res.render('games_form', {
    heading: 'ゲーム作品の新規登録',
    action: '/games',
    data: { title: '', platform: '', genre: '', releaseYear: '' },
    error: '',
    submitLabel: '登録',
    cancelUrl: '/games'
  });
});

app.post("/games", (req, res) => {
  const data = readGameForm(req.body);
  const error = gameFormError(data);
  if (error) {
    return res.status(400).render('games_form', {
      heading: 'ゲーム作品の新規登録',
      action: '/games',
      data: data,
      error: error,
      submitLabel: '登録',
      cancelUrl: '/games'
    });
  }

  const newdata = {
    id: nextGameId,
    title: data.title,
    platform: data.platform,
    genre: data.genre,
    releaseYear: Number(data.releaseYear)
  };
  games.push(newdata);
  nextGameId += 1;
  res.redirect('/games');
});

app.get("/games/:id", (req, res) => {
  const index = findGameIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('ゲーム作品が見つかりません．');
  }
  res.render('games_detail', { data: games[index] });
});

app.get("/games/edit/:id", (req, res) => {
  const index = findGameIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('ゲーム作品が見つかりません．');
  }
  const game = games[index];
  res.render('games_form', {
    heading: 'ゲーム作品の編集',
    action: '/games/update/' + game.id,
    data: game,
    error: '',
    submitLabel: '更新',
    cancelUrl: '/games/' + game.id
  });
});

app.post("/games/update/:id", (req, res) => {
  const index = findGameIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('ゲーム作品が見つかりません．');
  }
  const game = games[index];
  const data = readGameForm(req.body);
  const error = gameFormError(data);
  if (error) {
    return res.status(400).render('games_form', {
      heading: 'ゲーム作品の編集',
      action: '/games/update/' + game.id,
      data: data,
      error: error,
      submitLabel: '更新',
      cancelUrl: '/games/' + game.id
    });
  }

  game.title = data.title;
  game.platform = data.platform;
  game.genre = data.genre;
  game.releaseYear = Number(data.releaseYear);
  res.redirect('/games');
});

app.get("/games/confirm-delete/:id", (req, res) => {
  const index = findGameIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('ゲーム作品が見つかりません．');
  }
  res.render('games_delete', { data: games[index] });
});

app.post("/games/delete/:id", (req, res) => {
  const index = findGameIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('ゲーム作品が見つかりません．');
  }
  games.splice(index, 1);
  res.redirect('/games');
});

// プロ野球選手のプロフィール管理
// NPBの2026年シーズン終了時の選手情報を初期データとして使用する
const players = [
  { id: 1, name: "坂本 勇人", team: "読売ジャイアンツ", uniformNumber: "6", position: "内野手" },
  { id: 2, name: "近本 光司", team: "阪神タイガース", uniformNumber: "5", position: "外野手" },
  { id: 3, name: "山田 哲人", team: "東京ヤクルトスワローズ", uniformNumber: "1", position: "内野手" }
];

// 削除後もIDを使い回さない
let nextPlayerId = 1;
for (const player of players) {
  if (player.id >= nextPlayerId) {
    nextPlayerId = player.id + 1;
  }
}

app.get("/players", (req, res) => {
  res.render('players', { data: players });
});

// URLで指定された選手IDから配列内の位置を調べる
function findPlayerIndex(id) {
  for (let i = 0; i < players.length; i++) {
    if (String(players[i].id) === id) {
      return i;
    }
  }
  return -1;
}

function readPlayerForm(body = {}) {
  const data = {};
  for (const field of ["name", "team", "uniformNumber", "position"]) {
    data[field] = typeof body[field] === "string" ? body[field].trim() : "";
  }
  return data;
}

function playerFormError(data) {
  if (!data.name || !data.team || !data.uniformNumber || !data.position) {
    return '選手名，所属球団，背番号，主なポジションはすべて必須です．';
  }
  return '';
}

// /players/:id より先に新規登録画面のルートを登録する
app.get("/players/create", (req, res) => {
  res.render('players_form', {
    heading: 'プロ野球選手の新規登録',
    action: '/players',
    data: { name: '', team: '', uniformNumber: '', position: '' },
    error: '',
    submitLabel: '登録',
    cancelUrl: '/players'
  });
});

app.post("/players", (req, res) => {
  const data = readPlayerForm(req.body);
  const error = playerFormError(data);
  if (error) {
    return res.status(400).render('players_form', {
      heading: 'プロ野球選手の新規登録',
      action: '/players',
      data: data,
      error: error,
      submitLabel: '登録',
      cancelUrl: '/players'
    });
  }

  const newdata = {
    id: nextPlayerId,
    name: data.name,
    team: data.team,
    uniformNumber: data.uniformNumber,
    position: data.position
  };
  players.push(newdata);
  nextPlayerId += 1;
  res.redirect('/players');
});

app.get("/players/:id", (req, res) => {
  const index = findPlayerIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('選手が見つかりません．');
  }
  res.render('players_detail', { data: players[index] });
});

app.get("/players/edit/:id", (req, res) => {
  const index = findPlayerIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('選手が見つかりません．');
  }
  const player = players[index];
  res.render('players_form', {
    heading: 'プロ野球選手の編集',
    action: '/players/update/' + player.id,
    data: player,
    error: '',
    submitLabel: '更新',
    cancelUrl: '/players/' + player.id
  });
});

app.post("/players/update/:id", (req, res) => {
  const index = findPlayerIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('選手が見つかりません．');
  }
  const player = players[index];
  const data = readPlayerForm(req.body);
  const error = playerFormError(data);
  if (error) {
    return res.status(400).render('players_form', {
      heading: 'プロ野球選手の編集',
      action: '/players/update/' + player.id,
      data: data,
      error: error,
      submitLabel: '更新',
      cancelUrl: '/players/' + player.id
    });
  }

  player.name = data.name;
  player.team = data.team;
  player.uniformNumber = data.uniformNumber;
  player.position = data.position;
  res.redirect('/players');
});

app.get("/players/confirm-delete/:id", (req, res) => {
  const index = findPlayerIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('選手が見つかりません．');
  }
  res.render('players_delete', { data: players[index] });
});

app.post("/players/delete/:id", (req, res) => {
  const index = findPlayerIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('選手が見つかりません．');
  }
  players.splice(index, 1);
  res.redirect('/players');
});

// 作りたい料理の候補管理
const recipes = [
  { id: 1, name: "親子丼", ingredients: "鶏肉，卵，玉ねぎ，ご飯", minutes: 20, note: "先に玉ねぎと鶏肉を切っておく．" },
  { id: 2, name: "カレーライス", ingredients: "豚肉，じゃがいも，にんじん，玉ねぎ，カレールー，ご飯", minutes: 45, note: "野菜を下準備しておく．" },
  { id: 3, name: "野菜炒め", ingredients: "キャベツ，もやし，にんじん，豚肉", minutes: 15, note: "" }
];

// 削除後もIDを使い回さない
let nextRecipeId = 1;
for (const recipe of recipes) {
  if (recipe.id >= nextRecipeId) {
    nextRecipeId = recipe.id + 1;
  }
}

app.get("/recipes", (req, res) => {
  res.render('recipes', { data: recipes });
});

// URLで指定された料理IDから配列内の位置を調べる
function findRecipeIndex(id) {
  for (let i = 0; i < recipes.length; i++) {
    if (String(recipes[i].id) === id) {
      return i;
    }
  }
  return -1;
}

function readRecipeForm(body = {}) {
  const data = {};
  for (const field of ["name", "ingredients", "minutes", "note"]) {
    data[field] = typeof body[field] === "string" ? body[field].trim() : "";
  }
  return data;
}

function recipeFormError(data) {
  if (!data.name || !data.ingredients || !data.minutes) {
    return '料理名，主な材料，調理時間は必須です．';
  }
  const minutes = Number(data.minutes);
  if (!Number.isSafeInteger(minutes) || minutes < 0) {
    return '調理時間は0以上の整数を入力してください．';
  }
  return '';
}

// /recipes/:id より先に新規登録画面のルートを登録する
app.get("/recipes/create", (req, res) => {
  res.render('recipes_form', {
    heading: '料理候補の新規登録',
    action: '/recipes',
    data: { name: '', ingredients: '', minutes: '', note: '' },
    error: '',
    submitLabel: '登録',
    cancelUrl: '/recipes'
  });
});

app.post("/recipes", (req, res) => {
  const data = readRecipeForm(req.body);
  const error = recipeFormError(data);
  if (error) {
    return res.status(400).render('recipes_form', {
      heading: '料理候補の新規登録',
      action: '/recipes',
      data: data,
      error: error,
      submitLabel: '登録',
      cancelUrl: '/recipes'
    });
  }

  const newdata = {
    id: nextRecipeId,
    name: data.name,
    ingredients: data.ingredients,
    minutes: Number(data.minutes),
    note: data.note
  };
  recipes.push(newdata);
  nextRecipeId += 1;
  res.redirect('/recipes');
});

app.get("/recipes/:id", (req, res) => {
  const index = findRecipeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('料理が見つかりません．');
  }
  res.render('recipes_detail', { data: recipes[index] });
});

app.get("/recipes/edit/:id", (req, res) => {
  const index = findRecipeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('料理が見つかりません．');
  }
  const recipe = recipes[index];
  res.render('recipes_form', {
    heading: '料理候補の編集',
    action: '/recipes/update/' + recipe.id,
    data: recipe,
    error: '',
    submitLabel: '更新',
    cancelUrl: '/recipes/' + recipe.id
  });
});

app.post("/recipes/update/:id", (req, res) => {
  const index = findRecipeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('料理が見つかりません．');
  }
  const recipe = recipes[index];
  const data = readRecipeForm(req.body);
  const error = recipeFormError(data);
  if (error) {
    return res.status(400).render('recipes_form', {
      heading: '料理候補の編集',
      action: '/recipes/update/' + recipe.id,
      data: data,
      error: error,
      submitLabel: '更新',
      cancelUrl: '/recipes/' + recipe.id
    });
  }

  recipe.name = data.name;
  recipe.ingredients = data.ingredients;
  recipe.minutes = Number(data.minutes);
  recipe.note = data.note;
  res.redirect('/recipes');
});

app.get("/recipes/confirm-delete/:id", (req, res) => {
  const index = findRecipeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('料理が見つかりません．');
  }
  res.render('recipes_delete', { data: recipes[index] });
});

app.post("/recipes/delete/:id", (req, res) => {
  const index = findRecipeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).send('料理が見つかりません．');
  }
  recipes.splice(index, 1);
  res.redirect('/recipes');
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
