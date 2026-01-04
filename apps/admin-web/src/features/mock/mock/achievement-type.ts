import { CreateAchievementTypeDto } from "@haivivi/pal-sdk-ts";

import { pal } from "src/services";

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
      pal.createAchievementType({
        body: item,
      })
    )
  );
};
