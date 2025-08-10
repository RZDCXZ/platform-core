"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import type {
  CharacterWithResourcePolicy,
  ListCharacterWithResourcePolicyQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
} from "@/features/character";
import { listCharactersWithResourcePolicy, listTags, listTunedLlm } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { getPartner } from "@/features/partner";
import {
  createResourcePolicy,
  deleteResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllCharactersWithPolicy = makeAction(
  async (query: ListCharacterWithResourcePolicyQuery) => {
    return await listCharactersWithResourcePolicy(query);
  },
  { permission: { requiredPermissions: [permissions.dcpam.view] } },
);

export const listAllTags = makeAction(
  async (query: ListTagsQuery) => {
    const res = await listTags({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dcpam.view] } },
);

export const listAllTunedLlm = makeAction(
  async (query: ListTunedLlmQuery) => {
    const res = await listTunedLlm({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dcpam.view] } },
);

export const setResourcePolicy = makeAction(
  async (
    character: CharacterWithResourcePolicy,
    partnerId: string,
    index?: number,
  ) => {
    if (character.resourcePolicy) {
      await deleteResourcePolicy(character.resourcePolicy.id);
    } else {
      await createResourcePolicy({
        scopeLevel: PolicyScopeLevelEnum.PARTNER,
        resourceType: PolicyResourceTypeEnum.CHARACTER,
        scope: partnerId,
        resource: character.id,
        displayOrder: dayjs().unix() + (index || 0),
      });
    }
    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
);

export const setAllResourcePolicies = makeAction(
  async (
    {
      characters: input,
      partnerId,
    }: {
      characters: CharacterWithResourcePolicy[];
      partnerId: string;
    },
    operation: ShelfStatus,
  ) => {
    if (operation === ShelfStatus.LIST) {
      const characters = input.filter((character) => !character.resourcePolicy);
      await Promise.all(
        characters.map(async (character, index) =>
          createResourcePolicy({
            scopeLevel: PolicyScopeLevelEnum.PARTNER,
            resourceType: PolicyResourceTypeEnum.CHARACTER,
            scope: partnerId,
            resource: character.id,
            displayOrder: dayjs().unix() + index, // 确保 displayOrder 在本次操作中不重复
          }),
        ),
      );
    } else {
      const characters = input.filter((character) => character.resourcePolicy);
      await Promise.all(
        characters.map(
          async (character) =>
            character.resourcePolicy &&
            deleteResourcePolicy(character.resourcePolicy.id),
        ),
      );
    }
    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
);

export const createResourcePolicyAction = makeAction(
  async (
    character: CharacterWithResourcePolicy,
    partnerId: string,
    index?: number,
  ) => {
    await createResourcePolicy({
      scopeLevel: PolicyScopeLevelEnum.PARTNER,
      resourceType: PolicyResourceTypeEnum.CHARACTER,
      scope: partnerId,
      resource: character.id,
      displayOrder: dayjs().unix() + (index || 0),
    });
    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const deleteResourcePolicyAction = makeAction(
  async (character: CharacterWithResourcePolicy, partnerId: string) => {
    if (!character.resourcePolicy) {
      throw new Error("角色未上架，无法下架");
    }
    await deleteResourcePolicy(character.resourcePolicy.id);
    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const batchCreateResourcePolicyAction = makeAction(
  async (charactersList: CharacterWithResourcePolicy[], partnerId: string) => {
    const unlistedCharacters = charactersList.filter(
      (character) => !character.resourcePolicy,
    );

    await Promise.all(
      unlistedCharacters.map(async (character, index) =>
        createResourcePolicy({
          scopeLevel: PolicyScopeLevelEnum.PARTNER,
          resourceType: PolicyResourceTypeEnum.CHARACTER,
          scope: partnerId,
          resource: character.id,
          displayOrder: dayjs().unix() + index,
        }),
      ),
    );

    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const batchDeleteResourcePolicyAction = makeAction(
  async (charactersList: CharacterWithResourcePolicy[], partnerId: string) => {
    const listedCharacters = charactersList.filter(
      (character) => character.resourcePolicy,
    );

    await Promise.all(
      listedCharacters.map(async (character) =>
        character.resourcePolicy &&
        deleteResourcePolicy(character.resourcePolicy.id),
      ),
    );

    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
  { permission: { requiredPermissions: [permissions.dcpam.edit] } },
);

export const getPartnerScope = makeAction(async (partnerId: string) => {
  const partner = await getPartner(partnerId);
  return partner?.loginNsKey ?? "";
});
