import { getProject } from '@haivivi/aiot-sdk-ts-fetch';
import { createSession, restrictToken } from '@haivivi/auth-sdk-ts-fetch';
import {
  getMembershipByUser,
  getPayment,
  getUser,
  listPayments,
  ListPaymentsData,
  redeemMembershipByCode,
} from '@haivivi/pal-sdk-ts-fetch';
import { ForbiddenException, Injectable } from '@nestjs/common';
import dayjs from '@repo/ts-utils/dayjs';
import { splitShortTimeSpan } from '@repo/ts-utils/helpers';

import { errCodes } from 'src/common';
import { settings, storage } from 'src/config';

import { PalAppListPaymentQuery } from './dto/list-payment.dto';
import { UpdateDgcByRedeem } from './dto/update-dgc-by-redeem.dto';
import { PalAppMembership } from './entities/membership.entity';
import { PalAppOnlyToken } from './entities/only-token.entity';
import { PalAppPayment } from './entities/payment.entity';
import { PalAppRedeemByCodeResult } from './entities/redeem-by-code.entity';
import { PalAppUser } from './entities/user.entity';

const MQTT_SCOPE = settings.mqtt.prefix;
const KEY_EXPIRES_IN = '1h';
const TOKEN_EXPIRES_IN = '1h';

export type ListPaymentResult = {
  list: PalAppPayment[];
  count: number;
};

@Injectable()
export class UserService {
  async getUserProfile(userId: string): Promise<PalAppUser> {
    const res = await getUser({
      path: {
        userId,
      },
    });
    return PalAppUser.transToInstance(res.data);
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
          projectKeyOrId: settings.aiot.project.key,
        },
      });

      projectShotId = projectRes.data?.shortId;
    } catch (error) {
      console.error(
        'Restrict token error: failed to get project shortId',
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
    const count = Number(res.response.headers.get('x-total-count'));
    return { list, count };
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
          field: 'userId',
        },
        {
          message: `The user ${userId} has no permission to view the payment ${payment.id}.`,
          field: 'paymentId',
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
      body: { uid, code },
    });
    return {
      campaigId: result.data.campaign.id,
      campaigName: result.data.campaign.name,
    };
  }
}
