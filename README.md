# Firebase 静的サイト

既存の .env と .firebaserc を維持してください。Node.js 22以上。npm install、npm run dev で確認。npm run deploy:rules の後 npm run deploy。

Google認証済み（確認済みメール）の全ユーザーがトップと Cat/ を利用できます。admin/ は allowed_users/{メールアドレス} の enabled:true, role:admin のみ。既存の role:user は管理権限なし。最初の管理者は Console で登録。管理画面から追加するユーザーは管理者になります。無効化・削除は Console で実施。hosting_test は本人のみアクセス可。静的ファイル自体は公開されます。

Google認証後、user/{Firebase UID} に uid, email, lastLoginAt を保存します。各認証ページへのアクセス時にも更新します。管理権限は allowed_users のみで判定します。管理者メールのドキュメントIDは認証トークンのメールと完全一致させてください。ルールを先に公開してください。キャッシュ由来の管理権限判定は保留し、サーバー応答で確定します。
