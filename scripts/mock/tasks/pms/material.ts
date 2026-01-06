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
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

enum MaterialType {
  PT_PRODUCT_WITH_PACKAGING = "1101",
  PT_PRODUCT_WITHOUT_PACKAGING = "1201",
  PT_COMPONENT = "1301",
  PT_DUMMY_SET = "1401",
  ST_HARD_PLASTIC = "2101",
  ST_SOFT_RUBBER = "2102",
  ST_TWO_SHOT = "2103",
  ST_INSERT = "2104",
  ST_STAMPED = "2201",
  ST_MACHINED = "2202",
  ST_DIE_CAST = "2203",
  ST_WOODEN = "2301",
  ST_GLASS_CERAMIC = "2302",
  ST_LEATHER_FABRIC = "2303",
  ST_PAPER = "2304",
  ST_AUXILIARY_MATERIALS = "2401",
  ST_FASTENERS = "2501",
  EC_PCBA = "3101",
  EC_PCB = "3102",
  EC_CHIP = "3103",
  EC_MODULE = "3104",
  EC_CAMERA = "3105",
  EC_RESISTOR = "3201",
  EC_CAPACITOR = "3202",
  EC_INDUCTOR = "3203",
  EC_DIODE = "3204",
  EC_TRANSISTOR = "3205",
  EC_CONNECTOR = "3301",
  EC_SENSOR = "3302",
  EC_SWITCH = "3303",
  EC_DISPLAY = "3304",
  EC_MOTOR = "3305",
  EC_SPEAKER = "3306",
  EC_ANTENNA = "3307",
  EC_BATTERY = "3401",
  EC_INTERNAL_WIRE = "3501",
  PA_PACKAGE = "4101",
  PA_MANUAL = "4102",
  PA_LABEL = "4103",
  PA_ACCESSORY = "4104",
  CO_CONSUMABLE = "5101",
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
        const materialResp = await safeCreate(() =>
          createMaterial({
            body: {
              name: faker.commerce.productMaterial(),
              picture: faker.image.url(),
              type: faker.helpers.arrayElement(Object.values(MaterialType)),
              texture: faker.helpers.arrayElement(Object.values(MaterialTexture)),
              color: faker.helpers.arrayElement(Object.values(MaterialColor)),
              week: faker.date.recent({ days: 365 }),
              description:
                "规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述",
              remark: faker.lorem.sentence(),
              archived,
              archiveAt: archived ? faker.date.recent() : undefined,
            },
          }),
        );
        if (materialResp) {
          materials.push(materialResp.data);
        }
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
