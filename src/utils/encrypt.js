import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';

const publicKey = `-----BEGIN PUBLIC KEY-----
MFwwDQYJKoZIhvcNAQEBBQADSwAwSAJBAKoR8mX0rGKLqzcWmOzbfj64K8ZIgOdHnzkX
SOVOZbFu/TJhZ7rFAN+eaGkl3C4buccQd/EjEsj9ir7ijT7h96MCAwEAAQ==
-----END PUBLIC KEY-----`;

function kvt() {
  const e = [..."0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"];
  const t = Array.from({ length: 36 });
  let n = 0, r;
  for (let o = 0; o < 36; o++) {
    if (o === 8 || o === 13 || o === 18 || o === 23) {
      t[o] = "-";
    } else if (o === 14) {
      t[o] = "4";
    } else {
      if (n <= 2) n = Math.trunc(33554432 + Math.random() * 16777216);
      r = n & 16;
      n = n >> 4;
      t[o] = e[o === 19 ? (r & 3) | 8 : r];
    }
  }
  return t.join("").replaceAll("-", "").toLowerCase();
}

export function encryptPayload(payload) {
  // 1. Generate AES key string
  const kvtStr = kvt();

  // 2. Parse into WordArray
  const d = CryptoJS.enc.Utf8.parse(kvtStr);

  // 3. Obtain baseStr for RSA encryption
  const baseStr = CryptoJS.enc.Base64.stringify(d);

  // 4. Encrypt baseStr using RSA Public Key
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey);
  const encryptKey = encryptor.encrypt(baseStr);

  // 5. Encrypt payload data using AES ECB
  const dataString = JSON.stringify(payload);
  const data = CryptoJS.AES.encrypt(dataString, d, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  }).toString();

  return { encryptKey, data };
}
