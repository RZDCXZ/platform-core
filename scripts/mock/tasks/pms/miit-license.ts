import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createMiitLicense,
  CreateMIITLicenseDto,
} from "@haivivi/pms-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

const generateIMEI = (): string => {
  // 生成15位IMEI号码
  return faker.string.numeric(15);
};

const generateLicenseNumber = (): string => {
  // 生成形如 "02-A123-201234" 的工信部入网许可证号
  const prefix = faker.helpers.arrayElement(["02", "03", "04", "05"]);
  const middle = faker.string.alphanumeric(4).toUpperCase();
  const suffix = faker.string.numeric(6);
  return `${prefix}-${middle}-${suffix}`;
};

const generateModel = (): string => {
  // 生成设备型号
  const brand = faker.helpers.arrayElement(["HAI", "HVV", "AIoT", "SMART"]);
  const number = faker.string.numeric(3);
  return `${brand}-${number}`;
};

export const cookMIITLicenses = async (count: number = 100) => {
  const licenses: CreateMIITLicenseDto[] = range(count).map(() => ({
    imei: generateIMEI(),
    licenseNumber: generateLicenseNumber(),
    model: generateModel(),
  }));

  await Promise.all(
    licenses.map((item) =>
      limit(async () =>
        safeCreate(() =>
          createMiitLicense({
            body: item,
          }),
        ),
      ),
    ),
  );
};
