import { getProject } from "@haivivi/aiot-sdk-ts-fetch";
import { createSession, restrictToken } from "@haivivi/auth-sdk-ts-fetch";
import {
  createUserCheckInRecord,
  getMembershipByUser,
  getPayment,
  getUser,
  listDeviceLogsByTimeline,
  ListDeviceLogsData,
  listPayments,
  ListPaymentsData,
  listUserCheckInRecords,
  redeemMembershipByCode,
  redeemMembershipByGicCode,
} from "@haivivi/pal-sdk-ts-fetch";
import { ForbiddenException, Injectable } from "@nestjs/common";
import { splitShortTimeSpan } from "@repo/ts-utils/time";
import dayjs from "dayjs";

import { errCodes } from "src/common";
import { settings, storage } from "src/config";

import { PalAppListPaymentQuery } from "./dto/list-payment.dto";
import { PalAppListPointBalanceChangeQuery } from "./dto/list-point-balance-change.dto";
import { ListPalAppUserCheckInRecordQuery } from "./dto/list-user-check-in-record.dto";
import { UpdateDgcByRedeem } from "./dto/update-dgc-by-redeem.dto";
import { UpdateGicByRedeem } from "./dto/update-gic-by-redeem.dto";
import { PalAppMembership } from "./entities/membership.entity";
import { PalAppOnlyToken } from "./entities/only-token.entity";
import { PalAppPayment } from "./entities/payment.entity";
import {
  PalAppDeviceLogSource,
  PalAppDeviceLogType,
  PalAppPointBalanceChange,
} from "./entities/point-balance-change.entity";
import { PalAppRedeemByCodeResult } from "./entities/redeem-by-code.entity";
import { PalAppUserCheckInRecord } from "./entities/user-check-in-record.entity";
import { UserProfile } from "./entities/user-profile.entity";

const MQTT_SCOPE = settings.mqtt.prefix;
const KEY_EXPIRES_IN = "1h";
const TOKEN_EXPIRES_IN = "1h";

export type ListPaymentResult = {
  list: PalAppPayment[];
  count?: number;
};

export type ListUserCheckInRecordResult = {
  list: PalAppUserCheckInRecord[];
  count?: number;
};

const changeListUserCheckInRecordDto = (
  query: ListPalAppUserCheckInRecordQuery,
) => {
  const { day_gt, day_gte, day_lt, day_lte, _sort, ...rest } = query;
  const q: Record<string, any> = { ...rest };
  if (_sort) {
    if (_sort.includes("day")) {
      const index = _sort.indexOf("day");
      q._sort = _sort.slice(0, index) + "checkInAt";
    } else {
      q._sort = _sort;
    }
  }
  if (day_gt) {
    q.checkInAt_gt = day_gt;
  }
  if (day_gte) {
    q.checkInAt_gte = day_gte;
  }
  if (day_lt) {
    q.checkInAt_lt = day_lt;
  }
  if (day_lte) {
    q.checkInAt_lte = day_lte;
  }
  return q;
};

export type ListPointBalanceChangeResult = {
  list: PalAppPointBalanceChange[];
  count?: number;
};

@Injectable()
export class UserService {
  async getUserProfile(userId: string): Promise<UserProfile> {
    const [userRes, membershipRes] = await Promise.all([
      getUser({
        path: {
          userId,
        },
      }),
      getMembershipByUser({
        body: {
          uid: userId,
        },
      }).catch(() => null), // 如果没有 membership，返回 null
    ]);

    const user = userRes.data;
    const membership = membershipRes?.data;

    return UserProfile.transToInstance({
      id: user.id,
      nickname: user.nickname,
      name: user.name,
      avatar: user.avatar,
      palId: membership?.palId,
    });
  }

  async getUserMembership(userId: string): Promise<PalAppMembership> {
    const membershipRes = await getMembershipByUser({
      body: {
        uid: userId,
      },
    });
    return PalAppMembership.transToInstance(membershipRes.data);
  }

  async restrictToken(uid: string): Promise<PalAppOnlyToken> {
    const [spanK, unitK] = splitShortTimeSpan(KEY_EXPIRES_IN);
    const sessionRes = await createSession({
      body: {
        uid,
        expireAt: dayjs().add(spanK, unitK).toDate(),
      },
    });
    const session = sessionRes.data;

    let projectShotId = storage.project.shortId;
    try {
      const projectRes = await getProject({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
        },
      });

      projectShotId = projectRes.data?.shortId;
    } catch (error) {
      console.error(
        "Restrict token error: failed to get project shortId",
        error,
      );
    }

    const tokenResp = await restrictToken({
      body: {
        key: session.key,
        acl: { all: [`${MQTT_SCOPE}${projectShotId}/user/${uid}/#`] },
        expiresIn: TOKEN_EXPIRES_IN,
      },
    });
    const token = tokenResp.data.token;
    const [spanT, unitT] = splitShortTimeSpan(TOKEN_EXPIRES_IN);
    return {
      token,
      tokenExpireAt: dayjs().add(spanT, unitT).toDate(),
    };
  }

  async listPayments(
    uid: string,
    query: PalAppListPaymentQuery,
  ): Promise<ListPaymentResult> {
    const res = await listPayments({
      query: {
        ...query,
        uid,
      },
    } as ListPaymentsData);
    const list = res.data.map((payment) =>
      PalAppPayment.transToInstance(payment),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async getPayment(id: string): Promise<PalAppPayment> {
    const res = await getPayment({
      path: {
        paymentId: id,
      },
    });
    return PalAppPayment.transToInstance(res.data);
  }

  /**
   * 判断是否可以解绑设备
   * @param userId
   * @param vd
   * @returns
   */
  canViewPayment(userId: string, payment: PalAppPayment): PalAppPayment {
    if (userId === payment.uid) {
      return payment;
    }
    throw new ForbiddenException({
      code: errCodes.PAYMENT_VIEW_FORBIDDEN,
      message: `The user ${userId} has no permission to view the payment ${payment.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to view the payment ${payment.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to view the payment ${payment.id}.`,
          field: "paymentId",
        },
      ],
    });
  }

  async redeemByCode(
    uid: string,
    updateDgcByRedeem: UpdateDgcByRedeem,
  ): Promise<PalAppRedeemByCodeResult> {
    const { code } = updateDgcByRedeem;
    const result = await redeemMembershipByCode({
      body: {
        uid,
        code,
      },
    });
    return {
      campaigId: result.data.campaign.id,
      campaigName: result.data.campaign.name,
    };
  }

  async redeemByGicCode(
    uid: string,
    updateGicByRedeem: UpdateGicByRedeem,
  ): Promise<PalAppRedeemByCodeResult> {
    const { code } = updateGicByRedeem;
    const result = await redeemMembershipByGicCode({
      body: {
        uid,
        code,
      },
    });
    return {
      campaigId: result.data.generalCampaign.id,
      campaigName: result.data.generalCampaign.name,
    };
  }

  async listUserCheckInRecords(
    uid: string,
    query: ListPalAppUserCheckInRecordQuery,
  ): Promise<ListUserCheckInRecordResult> {
    const res = await listUserCheckInRecords({
      query: {
        userId: uid,
        ...changeListUserCheckInRecordDto(query),
      },
    });
    const list = res.data.map((userCheckInRecord) =>
      PalAppUserCheckInRecord.transToInstance(userCheckInRecord),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async appCheckIn(uid: string): Promise<PalAppUserCheckInRecord> {
    const res = await createUserCheckInRecord({
      body: {
        userId: uid,
        type: "DAILY_APP_CHECK_IN",
        checkInAt: dayjs().startOf("day").toDate(),
      },
    });
    return PalAppUserCheckInRecord.transToInstance(res.data);
  }

  async listPointBalanceChanges(
    uid: string,
    query: PalAppListPointBalanceChangeQuery,
  ): Promise<ListPointBalanceChangeResult> {
    const res = await listDeviceLogsByTimeline({
      query: {
        source: PalAppDeviceLogSource.SYSTEM,
        type: [
          PalAppDeviceLogType.USER_POINT_ADDED,
          PalAppDeviceLogType.USER_POINT_SUBTRACTED,
        ],
        userIds: [uid],
        ...query,
      } as ListDeviceLogsData,
    });
    const list = res.data.map((deviceLog) =>
      PalAppPointBalanceChange.transToInstance(deviceLog),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }
}
