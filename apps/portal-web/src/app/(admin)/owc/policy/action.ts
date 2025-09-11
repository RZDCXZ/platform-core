"use server";

import { revalidatePath } from "next/cache";

import {
  listMarkdownContents,
  ListMarkdownContentsQuery,
} from "@/features/document";
import {
  listPrivacyPolicyContents,
  listUserAgreementContents,
  upsertPrivacyPolicyContent,
  upsertUserAgreementContent,
} from "@/features/website-content";
import {
  UpsertPrivacyPolicyPageDto,
  UpsertUserAgreementPageDto,
} from "@/features/website-content/types";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertPrivacyPolicyAction = makeAction(
  async (langCode: string, dto: UpsertPrivacyPolicyPageDto) => {
    const result = await upsertPrivacyPolicyContent(langCode, dto);
    revalidatePath(routes.apps.owc.policy.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.policy.edit],
    },
  },
);

export const upsertUserAgreementAction = makeAction(
  async (langCode: string, dto: UpsertUserAgreementPageDto) => {
    const result = await upsertUserAgreementContent(langCode, dto);
    revalidatePath(routes.apps.owc.policy.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.policy.edit],
    },
  },
);

export const listDocumentAction = makeAction(
  async (query: ListMarkdownContentsQuery = {}) => {
    const result = await listMarkdownContents(query);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.policy.view],
    },
  },
);

export const listPrivacyPolicyContentsAction = makeAction(
  async () => {
    const result = await listPrivacyPolicyContents();
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.policy.view],
    },
  },
);

export const listUserAgreementContentsAction = makeAction(
  async () => {
    const result = await listUserAgreementContents();
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.policy.view],
    },
  },
);
