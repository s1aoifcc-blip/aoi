const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const envFile = path.join(root, '.env');
if (!fs.existsSync(envFile)) throw new Error('.env がありません。.env.example をコピーして設定してください。');
const env = require('node:util').parseEnv(fs.readFileSync(envFile, 'utf8'));
const fields = {apiKey:'API_KEY',authDomain:'AUTH_DOMAIN',projectId:'PROJECT_ID',storageBucket:'STORAGE_BUCKET',messagingSenderId:'MESSAGING_SENDER_ID',appId:'APP_ID',measurementId:'MEASUREMENT_ID'};
const config = {};
for (const [key, suffix] of Object.entries(fields)) {
  const name = 'FIREBASE_' + suffix;
  const value = env[name]?.trim();
  if (!value && key !== 'measurementId') throw new Error(`${name} が未設定です。`);
  if (value) config[key] = value;
}
if (/^https?:\/\//i.test(config.authDomain) || /[/:]/.test(config.authDomain)) throw new Error('FIREBASE_AUTH_DOMAIN は https:// やパスを含まないホスト名にしてください。');
const version = env.FIREBASE_SDK_VERSION?.trim();
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error('FIREBASE_SDK_VERSION を確認してください。');
fs.writeFileSync(path.join(root,'public/js/firebase-config.js'), `// Auto-generated from .env\nexport const firebaseConfig = ${JSON.stringify(config,null,2)};\nexport const sdkVersion = ${JSON.stringify(version)};\n`);
console.log('Firebase 設定ファイルを生成しました。');
