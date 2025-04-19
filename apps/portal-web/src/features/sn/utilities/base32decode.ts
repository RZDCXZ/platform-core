/* eslint-disable no-bitwise -- allow this file to use bitwise operations*/
export function base32Decode(input: string, variant: string) {
  let alphabet: string;

  const RFC4648 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const RFC4648_HEX = "0123456789ABCDEFGHIJKLMNOPQRSTUV";
  const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

  switch (variant) {
    case "RFC3548":
    case "RFC4648":
      alphabet = RFC4648;
      break;
    case "RFC4648-HEX":
      alphabet = RFC4648_HEX;
      break;
    case "Crockford":
      alphabet = CROCKFORD;
      break;
    default:
      throw new Error(`Unknown base32 variant: ${variant}`);
  }

  // Remove any padding characters ('=')
  const formatted = input.replace(/=+$/, "");

  let bits = 0;
  let value = 0;
  const output = [];

  // eslint-disable-next-line @typescript-eslint/prefer-for-of -- enable this
  for (let i = 0; i < formatted.length; i++) {
    const idx = alphabet.indexOf(formatted[i].toUpperCase());
    if (idx === -1) {
      throw new Error(`Invalid character found: ${formatted[i]}`);
    }

    value = (value << 5) | idx;
    bits += 5;

    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return new Uint8Array(output);
}
