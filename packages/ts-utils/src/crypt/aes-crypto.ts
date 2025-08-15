import CryptoJS from "crypto-js";

export function aesEncrypt(value: string, secret: string, salt: string) {
  const key = CryptoJS.enc.Utf8.parse(secret);
  const iv = CryptoJS.enc.Utf8.parse(secret.substring(0, 16));
  const paddedKey = value + salt;
  const ciphertext = CryptoJS.AES.encrypt(paddedKey, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return ciphertext.toString();
}

export function aesDecrypt(ciphertext: string, secret: string, salt: string) {
  try {
    const key = CryptoJS.enc.Utf8.parse(secret);
    const iv = CryptoJS.enc.Utf8.parse(secret.substring(0, 16));
    const encryptData = CryptoJS.enc.Base64.parse(ciphertext);
    const encryptDataStr = CryptoJS.format.Hex.parse(encryptData.toString());
    const decryptedBytes = CryptoJS.AES.decrypt(encryptDataStr, key, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    const decryptedText = decryptedBytes.toString(CryptoJS.enc.Utf8);
    const decryptedValue = decryptedText.substring(
      0,
      decryptedText.length - salt.length,
    );
    return decryptedValue;
  } catch (err) {
    // eslint-disable-next-line no-console -- debug
    console.error("解密失败:", err);
    return null;
  }
}
