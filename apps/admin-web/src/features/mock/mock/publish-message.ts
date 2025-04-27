import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreatePublishMessageDto, MessageResourceType, MessageType } from '@haivivi/pal-sdk-ts';
import { range } from 'lodash';

import { pal, pms } from 'src/services';

export const cookPublishMessages = async (count: number = 30) => {
  const reportId = (await pal.listReports({ _limit: 1 })).data[0].id;
  const characterId = (await pal.listCharacters({ _limit: 1 })).data[0].id;
  const achievementId = (await pal.listAchievements({ _limit: 1 })).data[0].id;
  const deviceId = (await pms.listDevices({ _limit: 1 })).data[0].id;
  const voiceId = (await pal.listVoices({ _limit: 1 })).data[0].id;
  const contentMd = `### ${faker.lorem.lines(1)}
  **${faker.lorem.lines(1)}**
  *${faker.lorem.lines(1)}*
  ~~${faker.lorem.lines(1)}~~
  > ${faker.lorem.lines(1)}
  \`${faker.lorem.word()}\`
  1. ${faker.lorem.word()}
  - ${faker.lorem.word()}
  - [ ] ${faker.lorem.word()}
`;
  const resourceType = [
    { type: MessageResourceType.REPORT, id: reportId },
    { type: MessageResourceType.VOICE, id: voiceId },
    { type: MessageResourceType.CHARACTER, id: characterId },
    { type: MessageResourceType.DEVICE, id: deviceId },
    { type: MessageResourceType.ACHIEVEMENT, id: achievementId },
  ];
  const randomPublishMessages: CreatePublishMessageDto[] = range(count).map(() => ({
    title: faker.lorem.lines(1),
    subtitle: faker.lorem.lines(1),
    type: faker.helpers.arrayElement(Object.values(MessageType)),
    contentTxt: faker.lorem.paragraph(),
    contentMd: contentMd,
    url: faker.internet.url(),
    resources: faker.helpers.arrayElements(resourceType, faker.number.int({ min: 1, max: 5 })),
  }));

  await Promise.all(
    randomPublishMessages.map(async (item) =>
      pal.createPublishMessage({
        body: item,
      })
    )
  );
};
