# AQUA QUEST v343｜屋上の水庭、足元の石
既存の3水盤の手前に、湿った石畳、夕方の灯りを拾う青灰色のスレートを描き、背面は切り石の継ぎ目や水染みに置換。元の空・町の明かり・ガラス・弁・水位・成功時の星明かりを維持。スマホ実画面を見て足元の暗い粒を弱め、中央の暖色を調整した。追加の建物・ステージ・判定、保存仕様はいずれも変更していない。
Chromium 390px / WPE WebKit 834px。以前の進行を模した独立QAで、初回は入口ロック。正しい事前状態で入り、確認を急ぐと通らず、左右の弁に実際に触れると水面が揃う。左2・中央4・右2で高さは同じ。成功後の再読込・リセットと、旧背景に戻しても弁の座標・セーブ・水位が完全に同じことを確認。v343の全編通し・iPad実機・児童初見は未確認。v342はこの回に未入力初回の全編WPEを別途再実行して完了。v343は保存のみ、本人限定試遊はv341のまま。
{"files": 581, "changes_as_authored": true, "scene_js_and_save_byte_identical": true, "arts": {"assets/rooftop-damp-ashlar-parapet-v343.webp": [10642, "aa176fbaabc07c90e1f246c5ce1ea4aec664469d9f4f40e0d7b35e52d56989e5"], "assets/rooftop-damp-slate-terrace-v343.webp": [8738, "db16358785f7b9e4b8d9da89f389a61b86c25d717728bc29291160883d872323"]}}
{
  "chromium-closed": {
    "width": 366,
    "height": 219,
    "pixel_delta_gt8": 14653,
    "sky_and_lamp_pixels_changed": 0
  },
  "chromium-solved": {
    "width": 366,
    "height": 218,
    "pixel_delta_gt8": 14741,
    "sky_and_lamp_pixels_changed": 0
  },
  "webkit-closed": {
    "width": 810,
    "height": 481,
    "pixel_delta_gt8": 72765,
    "sky_and_lamp_pixels_changed": 0
  },
  "webkit-solved": {
    "width": 810,
    "height": 481,
    "pixel_delta_gt8": 72765,
    "sky_and_lamp_pixels_changed": 0
  }
}
Archive input bytes: 11168141

## 追試・保全
- v342の未入力初回 full WebKit 834は合格、既に合格したChromium390と合わせて全7と既存追加10経路・6戻りを確認。v343は現時点で両エンジンの屋上の対象検証まで。全編は別の実行記録で確認する。
- v343 source 3bb7e39cdf747ac26c227d2474a234a473cce585, tree 16e6024608888a311e32a533e1429c1c7aaff7f9. v342親 d999fe0a。不変更：操作、ゲーム状態、ルート、既存試遊公開範囲。
- 入力 tar sha256 48249d6700fc7833231d153a81a0aaaf447f051865dcf0c15d59f562d688dbfb, 582 件を対象ソースに照合。保存 v343 appgprj_6b0e87b56b588191a280198af4a87e27~appgver_d1724a4044908191966891a59bb1d593、サービス側の正規化アーカイブ sha256:754590ab1eb48116d63c55110ff82dac15d30d0fbb4cbd4de0c44d96e5788c14、582件、未デプロイ。一般公開・mainマージなし。
