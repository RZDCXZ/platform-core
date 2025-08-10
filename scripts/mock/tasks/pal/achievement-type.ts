import {
  createAchievementType,
  CreateAchievementTypeDto,
} from "@haivivi/pal-sdk-ts-fetch";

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
      createAchievementType({
        body: item,
      }),
    ),
  );
};
