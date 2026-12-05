猫の横スクロールゲーム（歩行・ジャンプ）

■ ファイル構成
index.html : ブラウザ画面
style.css  : 見た目
main.js    : 操作・物理・描画
assets/walk_01.png ～ walk_08.png : 歩行8コマ
assets/jump_01.png ～ jump_06.png : ジャンプ6コマ
assets/original_sprite_sheet.png : 文字なしの新しい元画像
assets/sprite_sheet_uniform.png : 240x240ピクセル×8列×2行の均等配置シート（下段末尾2セルは空白）

■ 起動方法（推奨）
展開したフォルダで PowerShell を開き、下記を実行：
python -m http.server 8000
ブラウザで http://localhost:8000 を開きます。
index.html をダブルクリックするだけでも多くのブラウザでは動作します。

■ 操作
左右矢印 / A,D : 左右移動
スペース / 上矢印 / W : ジャンプ
スマホ：画面下のボタン

■ 学習ポイント
main.js 冒頭の SPEED / JUMP_POWER / GRAVITY を変更すると動きを調整できます。
platforms 配列に {x:100,y:300,w:200,h:20} を追加すると足場が増えます。
歩行コマ数は8、ジャンプコマ数は6。
※ 全14コマは240×240pxの透明PNGに統一済みです。猫がセル境界で切れないように余白を確保しています。


【星集めゲーム】
星14個を取得するとクリアです。上の足場にはジャンプして乗れます。
星の配置：main.js の starPositions の [x,y] を変更してください。
当たり判定：starHit() で星と猫の重なりを確認しています。
取得済みの星は collected=true になり、描画されなくなります。
「最初から」を押すと星・時間・キャラ位置が初期化されます。
