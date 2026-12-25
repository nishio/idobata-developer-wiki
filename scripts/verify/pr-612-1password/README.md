# PR 612: 1Password から渡した値で起動できるかを確かめる

本番用の compose を別のプロジェクト名（`op-trial`）とポート（`127.0.0.1:18080`・`18081`）で起動し、2 つの秘密の値が正しい形でコンテナに届くかを見る。値は表示しない。

1. idobata を clone し、このフォルダの `trial.sh`・`compose.trial.yml`・`op.env` を root に、`env.example` を `.env` という名前で置く
2. 1Password の保管庫 `idobata` に項目 `dev` を作り、`JWT_SECRET` と `SYSTEM_CONFIG_ENCRYPTION_KEY` の欄を足す
3. `op` にログインするか、`OP_SERVICE_ACCOUNT_TOKEN` を渡して `./trial.sh`。片付けは `./trial.sh down`（試し用のデータも消える）

2026-12-25 の結果: `ded02fe`、1Password CLI 2.44.0、読み取りだけのサービスアカウントで、すべて OK。
