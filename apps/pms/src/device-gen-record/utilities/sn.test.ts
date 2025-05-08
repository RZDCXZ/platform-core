import { faker } from "@faker-js/faker";

import { SerialNumber } from "./sn";

const checkSnStr = (str: string): boolean => {
  if (str.length !== 16) {
    return false;
  }

  const regex = /[^0-9A-Za-z]/g;
  if (regex.test(str)) {
    return false;
  }

  for (let i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) >= 97 && str.charCodeAt(i) <= 122) {
      return false;
    }
  }

  if (str.includes("=")) {
    return false;
  }

  return true;
};
describe("sn", () => {
  it("should generate crypto serial number", () => {
    for (let index = 0; index < 1000; index++) {
      const testCase = {
        manufacturer: faker.number.int({
          min: 1,
          max: 1023,
        }),
        week: faker.number.int({
          min: 1,
          max: 52,
        }),
        year: faker.number.int({
          min: 2024,
          max: 2039,
        }),
        model: faker.number.int({
          min: 1,
          max: 262143,
        }),
        salesChannel: faker.number.int({
          min: 1,
          max: 1023,
        }),
      };
      const sn = SerialNumber.generate(testCase, 1)[0];
      // 校验SN的格式
      expect(checkSnStr(sn.crockfordString)).toBeTruthy();

      // 校验解析后的结果
      const decodeSn = SerialNumber.decodeSn(sn.crockfordString);
      expect(decodeSn.version).toBe(1);
      expect(decodeSn.model).toBe(testCase.model);
      expect(decodeSn.manufacturer).toBe(testCase.manufacturer);
      expect(decodeSn.salesChannel).toBe(testCase.salesChannel);
      expect(decodeSn.week).toBe(testCase.week);
      expect(decodeSn.year).toBe(testCase.year);

      // 校验可读字符串
      const arr = sn.readableString.split("-");
      expect(arr[0]).toBe("YS1");
      expect(arr[1]).toBe(
        testCase.model.toString(16).padStart(5, "0").toUpperCase(),
      );
      expect(arr[2]).toBe(
        testCase.manufacturer.toString(16).padStart(3, "0").toUpperCase(),
      );
      expect(arr[3]).toBe(
        testCase.salesChannel.toString(16).padStart(3, "0").toUpperCase(),
      );
      expect(arr[4]).toBe(
        `${testCase.year.toString().substring(2)}${testCase.week.toString().padStart(2, "0")}`,
      );
      expect(arr[5].length).toBe(8);
    }
  });
});
