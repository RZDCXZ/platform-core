import {
  createAchievementType,
  CreateAchievementTypeDto,
} from "@haivivi/pal-sdk-ts-fetch";
import { safeCreate } from "../../utils/safe-create";

export const cookAchievementTypes = async () => {
  const achievementTypes: CreateAchievementTypeDto[] = [
    {
      name: "BubblePal Journey",
    },
    {
      name: "Food Kingdom",
    },
    {
      name: "Career Imagination",
    },
  ];
  await Promise.all(
    achievementTypes.map(async (item) =>
      safeCreate(() =>
        createAchievementType({
          body: item,
        }),
      ),
    ),
  );
};
