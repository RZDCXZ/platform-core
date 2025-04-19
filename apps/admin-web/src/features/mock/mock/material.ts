import { fakerZH_CN as faker } from '@faker-js/faker';
import {
  AddBomDto,
  AddMaterialResourceDto,
  Material,
  MaterialColor,
  MaterialTexture,
  MaterialType,
} from '@haivivi/pms-sdk-ts';
import { random, range } from 'lodash';

import { pms } from 'src/services';

const cookResources = (count: number = 30): AddMaterialResourceDto[] => {
  return range(count).map(
    (): AddMaterialResourceDto => ({
      name: faker.person.firstName(),
      url: faker.image.url(),
    })
  );
};

export const cookMaterials = async (count = 50) => {
  const materials: Material[] = [];
  await Promise.all(
    range(count).map(async () => {
      const archived = Boolean(Math.random() > 0.7);
      const materialResp = await pms.createMaterial({
        body: {
          name: faker.commerce.productMaterial(),
          picture: faker.image.url(),
          type: faker.helpers.arrayElement(Object.values(MaterialType)),
          texture: faker.helpers.arrayElement(Object.values(MaterialTexture)),
          color: faker.helpers.arrayElement(Object.values(MaterialColor)),
          week: random(0, 999),
          description: '规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述规格描述',
          archived,
          archiveAt: archived ? faker.date.recent().toISOString() : null,
        },
      });
      materials.push(materialResp.data);
    })
  );

  for (const material of materials) {
    if (Math.random() > 0.5) {
      const bomItems: AddBomDto[] = faker.helpers
        .arrayElements(materials, random(1, 20))
        .filter((item) => item.id !== material.id)
        .map((item) => ({ materialId: item.id, quantity: random(1, 30) }));

      await Promise.all(bomItems.map(async (doc) => pms.addMaterialBomItem({ materialId: material.id, body: doc })));
    }

    if (Math.random() > 0.5) {
      await Promise.all(
        cookResources(random(1, 15)).map(async (doc) => pms.addMaterialResource({ materialId: material.id, body: doc }))
      );
    }
  }
};
