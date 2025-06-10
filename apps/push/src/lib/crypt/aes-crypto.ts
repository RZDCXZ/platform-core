import CryptoJS from "crypto-js";

import { settings } from "src/config";

const secret = CryptoJS.enc.Utf8.parse(settings.crypto.secret);
const iv = CryptoJS.enc.Utf8.parse(settings.crypto.secret.substring(0, 16));
const salt = settings.crypto.salt;

export function aesEncrypt(value: string) {
  // 加盐
  const paddedKey = value + salt;
  // 使用AES加密
  const ciphertext = CryptoJS.AES.encrypt(paddedKey, secret, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  // 返回加密后的Base64字符串
  return ciphertext.toString();
}

export function aesDecrypt(ciphertext: string) {
  try {
    // Base64解码
    const encryptData = CryptoJS.enc.Base64.parse(ciphertext);
    const encryptDataStr = CryptoJS.format.Hex.parse(encryptData.toString());
    // 解密
    const decryptedBytes = CryptoJS.AES.decrypt(encryptDataStr, secret, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    const decryptedText = decryptedBytes.toString(CryptoJS.enc.Utf8);
    // 去盐
    const decryptedValue = decryptedText.substring(
      0,
      decryptedText.length - salt.length,
    );
    return decryptedValue;
  } catch (err) {
    console.error("解密失败:", err);
    return null;
  }
}
