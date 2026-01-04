"use server";

import { revalidatePath } from "next/cache";

import { giftCardErrCodes, redeemGiftCardErrCodes } from "@/constants";
import {
  createGiftCard,
  deleteGiftCard,
  updateGiftCard,
  type CreateGiftCardDto,
  type UpdateGiftCardDto,
} from "@/features/gift-card";
import { redeemMembershipByGicCode } from "@/features/memberships";
import { makeAction } from "@/lib/action";
import { convertDateToBatch } from "@/lib/date";
import { permissions, routes } from "@/lib/route";

import type { CreateGiftCardSchemaType } from "./schema";

export const deleteGiftCardAction = makeAction(
  async (id: string) => {
    await deleteGiftCard(id);
    revalidatePath(routes.apps.rcm.giftCard.path);
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.giftCard.delete],
    },
    customErrorCodes: giftCardErrCodes,
  },
);

export const updateGiftCardAction = makeAction(
  async (id: string, data: UpdateGiftCardDto) => {
    const res = await updateGiftCard(id, data);
    revalidatePath(routes.apps.rcm.giftCard.path, "layout");
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.giftCard.edit],
    },
    customErrorCodes: giftCardErrCodes,
  },
);

export const createGiftCardAction = makeAction(
  async (data: CreateGiftCardSchemaType) => {
    // 1. 将日期转换为批次 YYYYWW
    const batch = convertDateToBatch(data.batchDate);
    const week = batch; // 批次号即为 week 字段

    // 2. 拼接GIC前缀
    const codeWithPrefix = `GIC${data.code}`;

    // 3. 构造DTO
    const dto: CreateGiftCardDto = {
      isActive: data.isActive,
      generalCampaignId: data.generalCampaignId,
      code: codeWithPrefix,
      tags: data.tags,
      deviceSellerId: data.deviceSellerId,
      deviceMfrId: data.deviceMfrId,
      week: week,
    };

    // 4. 调用service创建礼品卡
    const res = await createGiftCard(dto);

    // 5. 重新验证页面缓存
    revalidatePath(routes.apps.rcm.giftCard.path);

    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.giftCard.create],
    },
    customErrorCodes: giftCardErrCodes,
  },
);

export const redeemGiftCardAction = makeAction(
  async (data: { uid: string; code: string }) => {
    const res = await redeemMembershipByGicCode({
      uid: data.uid,
      code: data.code,
    });
    revalidatePath(routes.apps.rcm.giftCard.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.giftCard.redeem],
    },
    customErrorCodes: redeemGiftCardErrCodes,
  },
);
