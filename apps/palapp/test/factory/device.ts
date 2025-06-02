import { faker } from "@faker-js/faker";

export function generateSn(): string {
  const charset = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  let result = "";

  for (let i = 0; i < 16; i++) {
    result += faker.helpers.arrayElement(Array.from(charset));
  }

  return result;
}
