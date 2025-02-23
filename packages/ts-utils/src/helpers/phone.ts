export function maskPhoneNumber(phone) {
  if (!phone) return null;
  const len = phone.length;
  if (len >= 7 && len <= 9) {
    return phone.replace(/(\d{2})\d+(\d{2})/, '$1***$2');
  }
  if (len >= 10 && len <= 12) {
    return phone.replace(/(\d{3})\d+(\d{4})/, '$1****$2');
  }
  if (len >= 13 && len <= 15) {
    return phone.replace(/(\d{3})\d+(\d{4})/, '$1****$2');
  }
  if (len >= 16) {
    return phone.replace(/(\d{4})\d+(\d{4})/, '$1****$2');
  }
  return phone;
}
