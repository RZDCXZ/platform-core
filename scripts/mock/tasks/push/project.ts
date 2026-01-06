import { fakerZH_CN as faker } from "@faker-js/faker";
import { createProject, CreateProjectDto } from "@haivivi/push-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";

const limit = pLimit(settings.concurrency);

/**
 * 为 MPM 模块保留的示例项目 key
 * 用于在 Portal 菜单中直达某个 demo 项目
 */
export const MPM_DEMO_PROJECT_KEY = "mpm-demo-project";

export const cookPushProjects = async (count: number = 100) => {
  // 先确保存在一个固定 key 的项目，方便前端通过 ?key=mpm-demo-project 直接访问
  try {
    const demoDto: CreateProjectDto = {
      status: "ENABLED",
      key: MPM_DEMO_PROJECT_KEY,
      name: "MPM Demo Project",
      description: "Demo project for Message & Push Management",
      icon: faker.image.personPortrait(),
      bundleId: faker.string.uuid(),
    };
    await safeCreate(() => createProject({ body: demoDto }));
  } catch {
    // 如果已存在同名项目，忽略错误
  }

  // 再补充随机项目数据
  await Promise.all(
    Array.from({ length: count }).map(() =>
      limit(async () => {
        const dto: CreateProjectDto = {
          status: faker.helpers.arrayElement(["ENABLED", "DISABLED"]),
          key: faker.string.uuid(),
          name: faker.company.name(),
          description: faker.lorem.sentence(),
          icon: faker.image.personPortrait(),
          bundleId: faker.string.uuid(),
        };
        await safeCreate(() => createProject({ body: dto }));
      }),
    ),
  );
};
