# AQUA QUEST
小学4年「空気と水」を題材にした、古代神殿と発明工房の探索ゲーム。既存ゲームとは独立した開発用ディレクトリです。
    
## 第1ステージ
さかさのコップをドラッグし、内部の空気が水の入る場所を占める様子を観察します。コップを傾けて空気が逃げたときと比べ、古文書をぬらさずに障害物の下を通します。発明工房で栓を動かし、同じ深さ・向きで穴を閉めた場合と開けた場合を比べられます。金色の目印でまっすぐしずめて観察した結果は、工房の観察帳に保存されます（クリアに必要ではありません）。視覚効果を減らす端末設定にも対応します。空気の出入りや水深で空気が少し縮む現象を表した簡略モデルで、実物の水位を精密に再現する計算ではありません。
    
ローカル配信で `games/aqua/index.html` を開くと試せます。保存はこのゲーム専用です。「やり直す」で同じ保存だけが消えます。
    
```sh
node --test games/aqua/motion.test.cjs
node scripts/check-game.mjs
node games/aqua/browser-test.cjs   # Playwright と Chromium/WebKit が必要
```
    
## 第2ステージ
クリア後は第2の神殿へ進めます。逆さのコップの下へホースを動かし、ポンプを引いてから押します。口の外に出した泡との違い、水が押し出される様子、満杯になったあとの余分な泡を観察できます。第1・第2の保存は別々です。

## 第3ステージ
止め金を使って台を止め、同じ装置で空気と水を押しくらべます。止め金を外すと、この装置では空気でも台が少し動き、水の方が台を上の足場まで持ち上げます。力と動きの関係を観察する定性的な模型です。

## 第4ステージ
空気室を押しこみ、空気が広がる動きで光のしるしを送ります。押しこむ量と向きを工夫し、近く・遠くのスイッチを点灯させます。表現上の距離・向きはゲーム内の目盛りです。

## 第5ステージ
水の出口を開けるにはホースをつなぎます。ふたをした場合、水面の下の横の穴を開けた場合、水面より上の穴を開けた場合を比べ、水車に水を送ります。

## 第6ステージ
スポイトのゴムを押して空気を出し、先を色水につけて手をはなすと吸い上げられます。容器に移したら、はじめからの動作を繰り返して2種類の目盛りをそろえます。

開発中。第7ステージと、iPad実機・授業での検証はこれからです。公開・mainへのマージはしません。

### Stage 7: 水の文明を復活させろ
Close the archive lid, admit air at the top of the reservoir, route the junction to the wheel and open the gate. The dry manuscript is a constraint, not a score bonus. Wrong branches consume water and are reversible. The city and bridge light up at the endpoint, with a link-back folio of six discoveries. All seven now have playable paths; current browser and touch evidence is in the isolated PR Actions run. No iPad hardware is implied.
