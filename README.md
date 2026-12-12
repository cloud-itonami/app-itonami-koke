# app-itonami-koke — Koke

苔 — 外からの信号（CO₂）を取り込み、構造化した vertex（glucose）として固定する一次固定の層です。炭素の登録・放出と相殺の記録を扱います。

Tauri **3.0.0-alpha.6** の独立 app（`tauri-runtime-wry`、OS の WebView）と、同じファイルの static Web ビルドです。記録はすべてこの端末の中（localStorage、key `itonami.koke.v1`）に保存し、外部へは通信しません。外部操作の宣言もありません（`dist/descriptor.json` の `operations: []`）。保存に失敗したときは画面に表示します。

## できること

| 操作 | 内容 |
| --- | --- |
| 炭素を登録 (registerCarbon) | — |
| 炭素を放出 (releaseCarbon) | — |
| 相殺を記録 (recordOffset) | — |
| 相殺の一覧 (listOffsets) | — |

記録（collection）: `cloud.itonami.koke.batch`、`cloud.itonami.koke.offset`、`cloud.itonami.koke.release`

## 補足

- koke（固定）→ hakkou（発酵）→ ki（吸収）の流れの最初の段です。各 app は独立していて、app 同士はデータを受け渡しません（それぞれの端末内の記録です）。
- domain の詳しい説明は [`docs/domain.md`](docs/domain.md)（旧 `kotoba/README.md`）にあります。

## 構成

| パス | 役割 |
| --- | --- |
| `src/domain/` | domain logic（TypeScript）。ビルド時に Node の type stripping で JS にします（bundler・依存なし） |
| `src/local-store.js` | この端末内の record store。domain が使う `read` / `write` を localStorage で実装 |
| `src/app-def.js` | 画面の操作と domain 関数・collection の対応 |
| `src/ui/` | 依存なしの UI。DOM はテキストノードだけで組み、HTML 文字列を使いません（CSP `style-src 'self'`） |
| `osdk/` | Palantir Foundry OSDK (`@osdk/maker@0.94.0`, `@osdk/generator@2.95.0`, `@osdk/client@2.95.0`)。`ri.ontology.main.ontology.cloud-itonami-koke-v1`（1 Interface / 6 ObjectTypes / 5 LinkTypes / 5 ActionTypes / Charter Gates `KK1`–`KK7`、Green-Cross `ADR-2608130100`・Credential Cards `ADR-0093` 準拠） |
| `scripts/` | Typed Node 24 `.mts` スクリプト（`build.mts`, `hygiene.mts`, `android-apk.mts`） |
| `vendor/` | kotoba-lang/kotoba の `kotoba-client-runtime.js` / consent CSS と `PINS.json`。`scripts/build.mts` および `scripts/hygiene.mts` が digest のずれで失敗します |
| `src-tauri/` | Tauri v3 host。read-only command は `awai_host_info` の 1 つだけ。filesystem・network・shell・installer 権限なし |
| `cljs/` | 旧 ClojureScript UI（amu でビルド）。この app のビルド・テストでは使いません |

## コマンド（Node 24 + `pnpm@10.17.1`）

```text
pnpm install --frozen-lockfile
pnpm run check          # hygiene → build → osdk:verify-sdk → typecheck → osdk:validate → osdk:test → test
pnpm test               # build してから domain・host-info・local-only のテスト（koke.test.ts, host-info.test.mts, local-only.test.mts）
pnpm run build          # dist/ と SHA-256 の release.json
pnpm run osdk:validate  # OSDK ontology + KK1–KK7 charter gate validation
pnpm run osdk:test      # OSDK runtime, two-phase action, & domain parity tests
pnpm run build:desktop  # native desktop 実行ファイル（bundle・署名なし）
pnpm run build:android  # Android debug APK（scripts/android-apk.mts）
```

## 状態と制限（AWAI-3079, AWAI-4352）

- 旧構成（Cloudflare Worker の XRPC dispatcher / adapter、`wrangler.jsonc`、`@etzhayyim/sdk`）は削除しました。履歴は git にあります。
- 検証済み: `pnpm run check`（hygiene・static build・OSDK deterministic SDK verify・typecheck・OSDK validate/test・domain/host-info/local-only test）、`cargo check`（Tauri 3.0.0-alpha.6）。
- 未検証: native window の起動、`tauri build`、Android、署名、配布。アイコンは app-soshiki の仮アイコンです。

## Android（Itonami Store）

AWAI-3502 で Android 版を加えました。Store の ID は `network.itonami.koke` です。

- `pnpm run build:android`（`scripts/android-apk.mts`）が、`tauri android build --debug --apk --target aarch64` で APK を作り、SHA-256 を表示します。Android SDK・NDK 27・JDK 21・Rust の `aarch64-linux-android` が要ります。
- 出力は `src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`（約 20 MB、手元の Android debug 鍵で署名）です。
- manifest に `INTERNET` 権限はありません。OS が app の通信をすべて止めます。
- ネイティブライブラリは 16 KB 境界にそろえ（Android 15 以降の 16 KB ページ）、debug 情報を除いています。画面はシステムバーと切り欠きを避け、明暗の配色に合わせます。
- Store への掲載は network-awai/awai-os の `android/local-apps.json` と `build.py --local-apps-dir` で行います。
- 確認済み: APK の作成、パッケージ名・権限・署名・16 KB 境界の確認。エミュレータでの起動は awai-os 側の記録を見てください。実機・署名済みの配布は未確認です。
