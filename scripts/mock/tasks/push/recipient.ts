import { fakerZH_CN as faker } from "@faker-js/faker";

import { createRecipient, listProviders } from "@haivivi/push-sdk-ts-fetch";
import { uniq } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookRecipients = async (count: number = 100) => {
  const { data: providers } = await listProviders({
    query: { limit: 1000 },
  });
  const projectIds = uniq(providers.map((provider) => provider.project.id));

  const users = await getUsersWithToken();

  await Promise.all(
    projectIds.map((projectId) =>
      limit(async () => {
        const pickedUsers = faker.helpers.arrayElements(users, {
          min: 1,
          max: count,
        });
        for (const user of pickedUsers) {
          await safeCreate(() =>
            createRecipient({
              body: {
                userId: user.id,
                projectId,
                email: user.email,
                phone: `${user.dialingPrefix} ${user.phone}`,
              },
            }),
          );
        }
      }),
    ),
  );
};
