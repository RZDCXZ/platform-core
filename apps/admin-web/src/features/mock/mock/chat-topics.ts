import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreateChatTopicDto } from '@haivivi/pal-sdk-ts';
import { times } from 'lodash';

import { pal } from 'src/services';

export const cookChatTopics = async (count: number = 30) => {
  const tunedLLMsResp = await pal.listTunedLLM({ _limit: 10 });
  const tunedLLMs = tunedLLMsResp.data.map((d) => d.id);
  await Promise.all(
    times(count).map(async () => {
      const dto: CreateChatTopicDto = {
        title: faker.word.noun(),
        subtitle: faker.lorem.sentence(),
        avatarUrl: faker.image.avatar(),
        coverImageUrl: faker.image.url(),
        description: faker.lorem.paragraph(),
        prompt: faker.word.noun(),
        tunedLLMId: faker.helpers.arrayElement(tunedLLMs),
      };
      await pal.createChatTopic({ body: dto });
    })
  );
};
