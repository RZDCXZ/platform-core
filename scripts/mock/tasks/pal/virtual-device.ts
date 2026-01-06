import { fakerZH_CN as faker } from "@faker-js/faker";

import {
  acceptInvitation,
  createInvitation,
  createVirtualDevice,
  deleteVdFamilyMember,
  deleteVirtualDevice,
  listCharacters,
  listPresetPrompts,
  updateVirtualDevice,
  updateVirtualDeviceMiTheory,
} from "@haivivi/pal-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

const getMiTheoryScore = () =>
  faker.number.float({
    min: 0,
    max: 1,
    multipleOf: 0.01,
  });

const relationships = [
  "爸爸",
  "妈妈",
  "爷爷",
  "奶奶",
  "外公",
  "外婆",
  "叔叔",
  "阿姨",
];

export const cookVirtualDevices = async (count: number = 100) => {
  const users = await getUsersWithToken();

  const charactersResp = await listCharacters({ query: { _limit: 1000 } });
  const characters = charactersResp.data;

  const promptsResp = await listPresetPrompts({ query: { _limit: 1000 } });
  const prompts = promptsResp.data;

  await Promise.all(
    range(count).map(() =>
      limit(async () => {
        const user = faker.helpers.arrayElement(users);
        const res = await safeCreate(() =>
          createVirtualDevice({
            body: {
              avatar: faker.image.personPortrait(),
              name: faker.commerce.productName(),
              uid: user.id,
              child: {
                name: faker.person.fullName(),
                birthday: faker.date.past(),
                gender: faker.helpers.arrayElement([
                  "MALE",
                  "FEMALE",
                  "UNKNOWN",
                ]),
                calcGender: faker.helpers.arrayElement([
                  "MALE",
                  "FEMALE",
                  "UNKNOWN",
                ]),
                calcAge: faker.number.int(10),
                relationship: faker.helpers.arrayElement(relationships),
              },
            },
          }),
        );
        if (!res) return;
        const vd = res.data;

        // change character
        const character = faker.helpers.arrayElement(characters);
        await updateVirtualDevice({
          path: { virtualDeviceId: vd.id },
          body: {
            characterId: character.id,
          },
        });
        character.type === "IP" &&
          (await updateVirtualDevice({
            path: { virtualDeviceId: vd.id },
            body: {
              story: faker.lorem.sentence(),
              voiceId: character?.voice?.id,
              prompt: faker.lorem.sentence(),
              presetPromptIds: faker.helpers
                .arrayElements(prompts)
                .map((prompt) => prompt.id),
            },
          }));

        // update virtual devices miTheory
        await updateVirtualDeviceMiTheory({
          path: { virtualDeviceId: vd.id },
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
            calculationState: "completed",
          },
        });

        // invite family member
        const invition = await safeCreate(() =>
          createInvitation({
            body: { virtualDeviceId: vd.id },
          }),
        );
        if (!invition) return;
        // confirm to join family members
        const familyMemberResp = await acceptInvitation({
          path: { invitationId: invition.data.id },
          body: {
            uid: faker.helpers.arrayElement(users).id,
            code: invition.data.code,
          },
        });
        const familyMember = familyMemberResp.data;

        // delete family members
        await deleteVdFamilyMember({
          path: { virtualDeviceId: vd.id, familyMemberId: familyMember.id },
        });

        // delete virtual device
        if (Math.random() < 0.3) {
          await deleteVirtualDevice({
            path: { virtualDeviceId: vd.id },
          });
        }
      }),
    ),
  );
};
