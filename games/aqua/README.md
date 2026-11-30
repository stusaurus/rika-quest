# AQUA QUEST
小学4年「空気と水」を題材にした、古代神殿と発明工房の探索ゲーム。既存ゲームとは独立した開発用ディレクトリです。
    
## 第1ステージ
さかさのコップをドラッグし、内部の空気が水の入る場所を占める様子を観察します。コップを傾けて空気が逃げたときと比べ、古文書をぬらさずに障害物の下を通します。水深で空気が少し縮む簡略モデルで、実物の水位を精密に再現する計算ではありません。
    
ローカル配信で `games/aqua/index.html` を開くと試せます。保存はこのゲーム専用です。「やり直す」で同じ保存だけが消えます。
    
```sh
node --test games/aqua/motion.test.cjs
node scripts/check-game.mjs
node games/aqua/browser-test.cjs   # Playwright と Chromium/WebKit が必要
```
    
開発中。第1ステージ全体の完成判定、他の6ステージ、iPad実機と授業での検証はこれからです。公開・mainへのマージはしません。
