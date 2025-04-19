import { fakerZH_CN as faker } from '@faker-js/faker';
import { CharacterType, Gender } from '@haivivi/pal-sdk-ts';
import { range } from 'lodash';

import { pal } from 'src/services';

import { getUsersWithToken } from '..';

const getMiTheoryScore = () =>
  faker.number.float({
    min: 0,
    max: 1,
    multipleOf: 0.01,
  });

const relationships = ['爸爸', '妈妈', '爷爷', '奶奶', '外公', '外婆', '叔叔', '阿姨'];

export const cookVirtualDevices = async (count: number = 30) => {
  const users = await getUsersWithToken();

  const charactersResp = await pal.listCharacters({ _limit: 1000 });
  const characters = charactersResp.data;

  const promptsResp = await pal.listPresetPrompts({ _limit: 1000 });
  const prompts = promptsResp.data;

  await Promise.all(
    range(count).map(async () => {
      const user = faker.helpers.arrayElement(users);
      const res = await pal.createVirtualDevice(
        {
          body: {
            avatar: faker.image.avatar(),
            name: faker.commerce.productName(),
            uid: user.id,
            child: {
              name: faker.person.fullName(),
              birthday: faker.date.past().toISOString(),
              gender: faker.helpers.arrayElement(Object.values(Gender)),
              calcGender: faker.helpers.arrayElement(Object.values(Gender)),
              calcAge: faker.number.int(10),
              relationship: faker.helpers.arrayElement(relationships),
            },
          },
        },
        {
          headers: {
            'x-service-run-as': user.id,
          },
        }
      );
      const vd = res.data;

      // change character
      const character = faker.helpers.arrayElement(characters);
      await pal.updateVirtualDevice({
        virtualDeviceId: vd.id,
        body: {
          characterId: character.id,
        },
      });
      await pal.updateVirtualDevice(
        {
          virtualDeviceId: vd.id,
          body: character.type === CharacterType.IP && {
            story: faker.lorem.sentence(),
            voiceId: character.voice.id,
            prompt: faker.lorem.sentence(),
            presetPromptIds: faker.helpers.arrayElements(prompts).map((prompt) => prompt.id),
          },
        },
        {
          headers: {
            'x-service-run-as': user.id,
          },
        }
      );

      // update virtual devices miTheory
      await pal.updateVirtualDeviceMiTheory(
        {
          virtualDeviceId: vd.id,
          body: {
            linguistic: getMiTheoryScore(),
            logical: getMiTheoryScore(),
            spatial: getMiTheoryScore(),
            kinesthetic: getMiTheoryScore(),
            musical: getMiTheoryScore(),
            interpersonal: getMiTheoryScore(),
            introspective: getMiTheoryScore(),
            naturalistic: getMiTheoryScore(),
            existential: getMiTheoryScore(),
            calculationState: 'completed',
          },
        },
        {
          headers: {
            'x-service-run-as': user.id,
          },
        }
      );

      // invite family member
      const invition = await pal.createInvitation({ body: { virtualDeviceId: vd.id } });
      // confirm to join family members
      const familyMemberResp = await pal.acceptInvitation(
        {
          invitationId: invition.data.id,
          body: {
            uid: faker.helpers.arrayElement(users).id,
            code: invition.data.code,
          },
        },
        {
          headers: {
            'x-service-run-as': user.id,
          },
        }
      );
      const familyMember = familyMemberResp.data;

      // delete family members
      await pal.deleteVdFamilyMember(
        {
          virtualDeviceId: vd.id,
          familyMemberId: familyMember.id,
        },
        {
          headers: {
            'x-service-run-as': user.id,
          },
        }
      );

      // delete virtual device
      if (Math.random() < 0.3) {
        await pal.deleteVirtualDevice(
          {
            virtualDeviceId: vd.id,
          },
          {
            headers: {
              'x-service-run-as': user.id,
            },
          }
        );
      }
    })
  );
};
