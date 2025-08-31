import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  AddBomDto,
  addMaterialBomItem,
  addMaterialResource,
  AddMaterialResourceDto,
  createMaterial,
  Material,
} from "@haivivi/pms-sdk-ts-fetch";
import { random, range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
const limit = pLimit(settings.concurrency);

enum MaterialType {
  FG = "FG",
  EC = "EC",
  FT = "FT",
  DA = "DA",
  BP = "BP",
  AP = "AP",
  PM = "PM",
  PD = "PD",
  AA = "AA",
}

enum MaterialColor {
  A = "A",
  B = "B",
  C = "C",
  D = "D",
  E = "E",
  F = "F",
  G = "G",
  H = "H",
  I = "I",
  J = "J",
  K = "K",
  L = "L",
  M = "M",
  N = "N",
  W = "W",
  X = "X",
}

enum MaterialTexture {
  AAA = "AAA",
  ABS = "ABS",
  PES = "PES",
  PPC = "PPC",
  LIB = "LIB",
  ALM = "ALM",
  SLC = "SLC",
  NLP = "NLP",
  NYL = "NYL",
  PVC = "PVC",
  PPR = "PPR",
  STK = "STK",
}

const cookResources = (count: number = 100): AddMaterialResourceDto[] => {
  return range(count).map(
    (): AddMaterialResourceDto => ({
      name: faker.person.firstName(),
      url: faker.image.url(),
    }),
  );
};

export const cookMaterials = async (count = 50) => {
  const materials: Material[] = [];
  await Promise.all(
    range(count).map(() =>
      limit(async () => {
        const archived = Boolean(Math.random() > 0.7);
        const materialResp = await createMaterial({
          body: {
            name: faker.commerce.productMaterial(),
            picture: faker.image.url(),
            type: faker.helpers.arrayElement(Object.values(MaterialType)),
            texture: faker.helpers.arrayElement(Object.values(MaterialTexture)),
            color: faker.helpers.arrayElement(Object.values(MaterialColor)),
            week: random(0, 999),
            description:
              "规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述",
            archived,
            archiveAt: archived ? faker.date.recent() : undefined,
          },
        });
        materials.push(materialResp.data);
      }),
    ),
  );

  for (const material of materials) {
    if (Math.random() > 0.5) {
      const bomItems: AddBomDto[] = faker.helpers
        .arrayElements(materials, random(1, 20))
        .filter((item) => item.id !== material.id)
        .map((item) => ({
          materialId: item.id,
          quantity: random(1, 30),
        }));

      await Promise.all(
        bomItems.map((doc) =>
          limit(async () =>
            addMaterialBomItem({
              path: { materialId: material.id },
              body: doc,
            }),
          ),
        ),
      );
    }

    if (Math.random() > 0.5) {
      await Promise.all(
        cookResources(random(1, 15)).map((doc) =>
          limit(async () =>
            addMaterialResource({
              path: { materialId: material.id },
              body: doc,
            }),
          ),
        ),
      );
    }
  }
};
