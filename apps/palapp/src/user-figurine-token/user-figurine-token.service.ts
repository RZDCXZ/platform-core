import {
  acceptUserFigurineToken,
  getDeviceLog,
  getDeviceLogFromBackup,
  getUserFigurineToken,
  listDeviceLogsByTimeline,
  ListDeviceLogsByTimelineData,
  ListUserCheckInRecordsData,
  listUserFigurineTokens,
  openUserFigurineToken,
  redeemFigurineCard,
  rejectUserFigurineToken,
  transferUserFigurineToken,
  UserFigurineToken,
  withdrawUserFigurineToken,
} from "@haivivi/pal-sdk-ts-fetch";
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { errCodes } from "src/common";

import { PalAppListUFTLogQuery } from "./dto/list-uft-log.dto";
import { PalAppListUserFigurineTokenQuery } from "./dto/list-user-figurine-token.dto";
import { RedeemUFTByCodeDto } from "./dto/redeem-uft-bty-code.dto";
import { PalAppTransferUserFigurineTokenDto } from "./dto/transfer-user-figurine-token.dto";
import { PalAppUFTLog } from "./entities/user-figurine-token-log.entity";
import { PalAppUserFigurineToken } from "./entities/user-figurine-token.entity";

export type ListUserFigurineTokenResult = {
  list: PalAppUserFigurineToken[];
  count?: number;
};

export type ListUFTLogResult = {
  list: PalAppUFTLog[];
  count?: number;
};

@Injectable()
export class UserFigurineTokenService {
  async list(
    uid: string,
    query: PalAppListUserFigurineTokenQuery,
  ): Promise<ListUserFigurineTokenResult> {
    const res = await listUserFigurineTokens({
      query: {
        ...query,
        relatedTo: uid,
      } as ListUserCheckInRecordsData,
    });
    const list = res.data.map((uft) =>
      PalAppUserFigurineToken.transToInstance(uft),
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

  async redeemByCode(
    uid: string,
    dto: RedeemUFTByCodeDto,
  ): Promise<PalAppUserFigurineToken | null> {
    const res = await redeemFigurineCard({
      path: {
        searchCriteria: `code:${dto.code}`,
      },
      body: {
        uId: uid,
      },
    });
    if (!res.data?.uftId) {
      return null;
    }
    return this.get(res.data?.uftId);
  }

  async get(id: string): Promise<PalAppUserFigurineToken | null> {
    const res = await getUserFigurineToken({
      path: {
        userFigurineTokenId: id,
      },
    });
    return PalAppUserFigurineToken.transToInstance(res.data);
  }

  async open(
    uid: string,
    uftId: string,
  ): Promise<PalAppUserFigurineToken | null> {
    const uftRes = await getUserFigurineToken({
      path: {
        userFigurineTokenId: uftId,
      },
    });
    const uft = uftRes.data;
    if (uft.owner !== uid) {
      throw new ForbiddenException({
        code: errCodes.USER_FIGURINE_TOKEN_TRANSFER_FORBIDDEN,
        message: `User figurine token ${uftId} is not owned by user ${uid}.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${uftId} is not owned by user ${uid}.`,
          },
        ],
      });
    }

    const openRes = await openUserFigurineToken({
      path: { userFigurineTokenId: uftId },
    });
    return PalAppUserFigurineToken.transToInstance(
      openRes.data as UserFigurineToken,
    );
  }

  async transfer(
    uid: string,
    uftId: string,
    dto: PalAppTransferUserFigurineTokenDto,
  ): Promise<PalAppUserFigurineToken | null> {
    const uftRes = await getUserFigurineToken({
      path: {
        userFigurineTokenId: uftId,
      },
    });
    const uft = uftRes.data;
    if (uft.owner !== uid) {
      throw new ForbiddenException({
        code: errCodes.USER_FIGURINE_TOKEN_TRANSFER_FORBIDDEN,
        message: `User figurine token ${uftId} is not owned by user ${uid}.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${uftId} is not owned by user ${uid}.`,
          },
        ],
      });
    }

    const transferRes = await transferUserFigurineToken({
      path: { userFigurineTokenId: uftId },
      body: {
        palId: dto.palId,
      },
    });
    return PalAppUserFigurineToken.transToInstance(
      transferRes.data as UserFigurineToken,
    );
  }

  async withdraw(
    uid: string,
    uftId: string,
  ): Promise<PalAppUserFigurineToken | null> {
    const uftRes = await getUserFigurineToken({
      path: {
        userFigurineTokenId: uftId,
      },
    });
    const uft = uftRes.data;
    if (uft.owner !== uid) {
      throw new ForbiddenException({
        code: errCodes.USER_FIGURINE_TOKEN_WITHDRAW_FORBIDDEN,
        message: `User figurine token ${uftId} is not owned by user ${uid}.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${uftId} is not owned by user ${uid}.`,
          },
        ],
      });
    }

    const withdrawRes = await withdrawUserFigurineToken({
      path: { userFigurineTokenId: uftId },
    });
    return PalAppUserFigurineToken.transToInstance(
      withdrawRes.data as UserFigurineToken,
    );
  }

  async accept(
    uid: string,
    uftId: string,
  ): Promise<PalAppUserFigurineToken | null> {
    const uftRes = await getUserFigurineToken({
      path: {
        userFigurineTokenId: uftId,
      },
    });
    const uft = uftRes.data;
    if (uft.transferringTo !== uid) {
      throw new ForbiddenException({
        code: errCodes.USER_FIGURINE_TOKEN_ACCEPT_FORBIDDEN,
        message: `User figurine token ${uftId} is not transferring to user ${uid}.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${uftId} is not transferring to user ${uid}.`,
          },
        ],
      });
    }

    const withdrawRes = await acceptUserFigurineToken({
      path: { userFigurineTokenId: uftId },
    });
    return PalAppUserFigurineToken.transToInstance(
      withdrawRes.data as UserFigurineToken,
    );
  }

  async reject(
    uid: string,
    uftId: string,
  ): Promise<PalAppUserFigurineToken | null> {
    const uftRes = await getUserFigurineToken({
      path: {
        userFigurineTokenId: uftId,
      },
    });
    const uft = uftRes.data;
    if (uft.transferringTo !== uid) {
      throw new ForbiddenException({
        code: errCodes.USER_FIGURINE_TOKEN_ACCEPT_FORBIDDEN,
        message: `User figurine token ${uftId} is not transferring to user ${uid}.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${uftId} is not transferring to user ${uid}.`,
          },
        ],
      });
    }

    const withdrawRes = await rejectUserFigurineToken({
      path: { userFigurineTokenId: uftId },
    });
    return PalAppUserFigurineToken.transToInstance(
      withdrawRes.data as UserFigurineToken,
    );
  }

  /**
   * 判断是否可以查看该资源
   * @param userId
   * @param uft
   * @returns
   */
  canView(
    userId: string,
    uft: PalAppUserFigurineToken,
  ): PalAppUserFigurineToken {
    if (uft.owner === userId || uft.transferringTo === userId) {
      return uft;
    }
    throw new ForbiddenException({
      code: errCodes.USER_FIGURINE_TOKEN_VIEW_FORBIDDEN,
      message: `The user ${userId} has no permission to view the User figurine token ${uft.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to view the User figurine token ${uft.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to view the User figurine token ${uft.id}.`,
          field: "userFigurineTokenId",
        },
      ],
    });
  }

  /**
   * list uft logs
   * @param uftId
   * @param uid
   * @param query
   * @returns
   */
  async listUftLogs(
    uftId: string,
    uid: string,
    query: PalAppListUFTLogQuery,
  ): Promise<ListUFTLogResult> {
    const { _sort, ...rest } = query;
    const res = await listDeviceLogsByTimeline({
      query: {
        userFigurineTokenIds: [uftId],
        userIds: [uid],
        ...(_sort && { _sort: _sort }),
        ...rest,
      } as ListDeviceLogsByTimelineData,
    });
    const list = res.data.map((deviceLog) =>
      PalAppUFTLog.transToInstance(uftId, deviceLog),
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

  /**
   * get uft log
   * @param uftId
   * @param deviceLogId
   * @returns
   */
  async getUFTLog(uftId: string, deviceLogId: string): Promise<PalAppUFTLog> {
    const res = await getDeviceLog({
      path: {
        deviceLogId,
      },
    });
    const log = res.data;
    if (!log.userFigurineTokenIds.includes(uftId)) {
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_LOG_NOT_FOUND,
        message: `No user figurine token log ${deviceLogId} matching the user figurine token ${uftId} was found`,
        details: [
          {
            message: `No user figurine token log ${deviceLogId} matching the user figurine token ${uftId} was found`,
            field: "deviceLogId",
          },
          {
            message: `No user figurine token log ${deviceLogId} matching the user figurine token ${uftId} was found`,
            field: "userFigurineTokenId",
          },
        ],
      });
    }
    return PalAppUFTLog.transToInstance(uftId, res.data);
  }

  /**
   * get uft log from backup
   * @param uftId
   * @param deviceLogBackupId
   * @param deviceLogId
   * @returns
   */
  async getUFTLogFromBackup(
    uftId: string,
    deviceLogBackupId: string,
    deviceLogId: string,
  ): Promise<PalAppUFTLog> {
    const res = await getDeviceLogFromBackup({
      path: {
        deviceLogBackupId,
        deviceLogId,
      },
    });
    const log = res.data;
    if (!log.userFigurineTokenIds.includes(uftId)) {
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_LOG_NOT_FOUND,
        message: `No user figurine token log ${deviceLogId} from backup ${deviceLogBackupId} matching the user figurine token ${uftId} was found`,
        details: [
          {
            message: `No user figurine token log ${deviceLogId} from backup ${deviceLogBackupId} matching the user figurine token ${uftId} was found`,
            field: "deviceLogBackupId",
          },
          {
            message: `No user figurine token log ${deviceLogId} from backup ${deviceLogBackupId} matching the user figurine token ${uftId} was found`,
            field: "deviceLogId",
          },
          {
            message: `No user figurine token log ${deviceLogId} from backup ${deviceLogBackupId} matching the user figurine token ${uftId} was found`,
            field: "userFigurineTokenId",
          },
        ],
      });
    }
    return PalAppUFTLog.transToInstance(uftId, res.data);
  }
}
