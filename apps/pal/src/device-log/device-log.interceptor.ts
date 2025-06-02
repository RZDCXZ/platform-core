import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { lodash } from "@repo/ts-utils/lodash";
import { Observable, map as rxjsMap, tap } from "rxjs";

import { settings } from "src/config";
import {
  LogRecordAction,
  LogRecordOptions,
  METADATA_KEY_DEVICE_LOG_TYPE,
} from "src/lib/log";

import { DeviceLogService } from "./device-log.service";
import { CreateDeviceLogUftChanedDto } from "./dto/create-device-log-uft-chaned.dto";
import { CreateDeviceLogUserPointUpdatedDto } from "./dto/create-device-log-user-point-updated.dto";
import { CreateDeviceLogVdAchievementUpdatedDto } from "./dto/create-device-log-vd-achievement-updated.dto";
import { CreateDeviceLogVdBindingChangedDto } from "./dto/create-device-log-vd-binding-changed.dto";
import { CreateDeviceLogVdCreatedDto } from "./dto/create-device-log-vd-created.dto";
import { CreateDeviceLogVdDeletedDto } from "./dto/create-device-log-vd-deleted.dto";
import { CreateDeviceLogVdEpithetUpdatedDto } from "./dto/create-device-log-vd-epithet-updated.dto";
import { CreateDeviceLogVdUInvitationDto } from "./dto/create-device-log-vd-invitation.dto";
import { CreateDeviceLogVdJungTheoryUpdatedDto } from "./dto/create-device-log-vd-jung-theory-updated.dto";
import { CreateDeviceLogVdMitUpdatedDto } from "./dto/create-device-log-vd-mit-updated.dto";
import { CreateDeviceLogVdReportCreatedDto } from "./dto/create-device-log-vd-report-created.dto";
import { CreateDeviceLogVdUpdatedDto } from "./dto/create-device-log-vd-updated.dto";
import { DeviceLogSource, DeviceLogType } from "./entities/device-log.entity";
import { UftOwnershipChangedType } from "./entities/payload-uft-chaned.entity";
import { UserPointUpdateType } from "./entities/payload-user-point-updated.entity";
import { VdInvitationType } from "./entities/payload-vd-invitation.entity";

type RecordLogDto = {
  request: any;
  responseBody: any;
  response: any;
  userId: string;
};

@Injectable()
export class DeviceLogInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private readonly deviceLogService: DeviceLogService,
  ) {}

  private buildDtoForVdCreated({
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogVdCreatedDto {
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [responseBody.id],
      payload: {
        virtualDeviceId: responseBody.id,
        virtualDevice: {
          ...lodash.pick(responseBody, [
            "characterId",
            "child",
            "avatar",
            "gender",
            "name",
            "prompt",
            "story",
            "voidId",
            "chatSettings",
            "privacySettings",
          ]),
          presetPromptIds: lodash.map(responseBody.presetPrompts || [], "id"),
        },
      },
    };
  }

  private buildDtoForVdUpdated({
    request,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogVdUpdatedDto {
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [request.params.virtualDeviceId],
      ...(request.body.characterId && {
        characterIds: [request.body.characterId],
      }),
      ...(request.body.chatTopicId && {
        chatTopicIds: [request.body.chatTopicId],
      }),
      payload: {
        virtualDeviceId: request.params.virtualDeviceId,
        updateReq: request.body,
        virtualDevice: {
          ...lodash.pick(responseBody, [
            "characterId",
            "chatTopicId",
            "child",
            "avatar",
            "gender",
            "name",
            "prompt",
            "story",
            "voidId",
            "chatSettings",
            "privacySettings",
          ]),
          presetPromptIds: lodash.map(responseBody.presetPrompts || [], "id"),
        },
      },
    };
  }

  private buildDtoForVdDeleted({
    request,
    userId,
  }: RecordLogDto): CreateDeviceLogVdDeletedDto {
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [request.params.virtualDeviceId],
      payload: {
        virtualDeviceId: request.params.virtualDeviceId,
      },
    };
  }

  private buildDtoForVdBind({
    request,
    response,
    userId,
  }: RecordLogDto): CreateDeviceLogVdBindingChangedDto {
    const afterGearId = response.getHeader("after-gear-id");
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [request.body.vid],
      gearIds: [afterGearId],
      payload: {
        virtualDeviceId: request.body.vid,
        prevGearId: null,
        afterGearId,
      },
    };
  }

  private buildDtoForVdMitUpdated({
    request,
    userId,
  }: RecordLogDto): CreateDeviceLogVdMitUpdatedDto {
    return {
      userId,
      source: DeviceLogSource.SYSTEM,
      userIds: [userId],
      virtualDeviceIds: [request.params.virtualDeviceId],
      payload: {
        virtualDeviceId: request.params.virtualDeviceId,
        mitScore: request.body,
      },
    };
  }

  private buildDtoForVdJungTheoryUpdated({
    request,
    userId,
  }: RecordLogDto): CreateDeviceLogVdJungTheoryUpdatedDto {
    return {
      userId,
      source: DeviceLogSource.SYSTEM,
      userIds: [userId],
      virtualDeviceIds: [request.params.virtualDeviceId],
      payload: {
        virtualDeviceId: request.params.virtualDeviceId,
        jungTheoryScore: request.body,
      },
    };
  }

  private buildDtoForVdEpithetUpdated({
    request,
    userId,
  }: RecordLogDto): CreateDeviceLogVdEpithetUpdatedDto {
    return {
      userId,
      source: DeviceLogSource.SYSTEM,
      userIds: [userId],
      virtualDeviceIds: [request.params.virtualDeviceId],
      payload: {
        virtualDeviceId: request.params.virtualDeviceId,
        epithet: request.body,
      },
    };
  }

  private buildDtoForVdUnbind({
    request,
    response,
    userId,
  }: RecordLogDto): CreateDeviceLogVdBindingChangedDto {
    const prevGearId = response.getHeader("pre-gear-id");
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [request.params.virtualDeviceId],
      gearIds: [prevGearId],
      payload: {
        virtualDeviceId: request.params.virtualDeviceId,
        prevGearId,
        afterGearId: null,
      },
    };
  }

  private buildDtoForVdFamilyInvite({
    request,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogVdUInvitationDto {
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [request.body.virtualDeviceId],
      payload: {
        virtualDeviceId: request.body.virtualDeviceId,
        invitationId: responseBody.id,
        type: VdInvitationType.NEW,
      },
    };
  }

  private buildDtoForVdFamilyAccept({
    responseBody,
    userId,
    response,
    request,
  }: RecordLogDto): CreateDeviceLogVdUInvitationDto {
    const familyMemberId = response.getHeader("family-member-id");
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [responseBody.virtualDeviceId],
      payload: {
        virtualDeviceId: responseBody.virtualDeviceId,
        invitationId: request.params.invitationId,
        type: VdInvitationType.ACCEPT,
        familyMemberId,
      },
    };
  }

  private buildDtoForVdFamilyReject({
    request,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogVdUInvitationDto {
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [responseBody.virtualDeviceId],
      payload: {
        virtualDeviceId: responseBody.virtualDeviceId,
        invitationId: request.params.invitationId,
        type: VdInvitationType.REJECT,
      },
    };
  }

  private buildDtoForVdFamilyCancel({
    request,
    userId,
    response,
  }: RecordLogDto): CreateDeviceLogVdUInvitationDto {
    const virtualDeviceId = response.getHeader("virtual-device-id");
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      virtualDeviceIds: [virtualDeviceId],
      payload: {
        virtualDeviceId,
        invitationId: request.params.invitationId,
        type: VdInvitationType.CANCEL,
      },
    };
  }

  private buildDtoForVdAchievementUpdated({
    request,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogVdAchievementUpdatedDto {
    return {
      userId,
      source: DeviceLogSource.USER,
      userIds: [userId],
      achievementIds: [request.body.achievementId],
      achievementTypeIds: [request.body.achievementTypeId],
      achievementProgressIds: [responseBody.id],
      virtualDeviceIds: [request.body.virtualDeviceId],
      payload: {
        virtualDeviceId: request.body.virtualDeviceId,
        progressValue: request.body.progress,
      },
    };
  }

  private buildDtoForUserPointAdjustUpdated({
    request,
    responseBody,
    response,
  }: RecordLogDto): CreateDeviceLogUserPointUpdatedDto {
    const gearId = response.getHeader("gear-id");
    const virtualDeviceId = response.getHeader("virtual-device-id");

    return {
      userId: responseBody.uid,
      source: DeviceLogSource.SYSTEM,
      userIds: [responseBody.uid],
      payload: {
        userId: responseBody.uid,
        type: request.body.type,
        ...(request.body.userCheckInRecordId && {
          userCheckInRecordId: request.body.userCheckInRecordId,
        }),
        ...(request.body.gearCheckInRecordId && {
          gearCheckInRecordId: request.body.gearCheckInRecordId,
        }),
        ...(gearId && { gearId }),
        ...(virtualDeviceId && { virtualDeviceId }),
        amount: request.body.amount,
      },
    };
  }

  private buildDtoForUserPointUserCheckInUpdated({
    responseBody,
  }: RecordLogDto): CreateDeviceLogUserPointUpdatedDto {
    return {
      userId: responseBody.userId,
      source: DeviceLogSource.SYSTEM,
      userIds: [responseBody.userId],
      payload: {
        userId: responseBody.userId,
        type: UserPointUpdateType.USER_CHECK_IN,
        userCheckInRecordId: responseBody.id,
        amount: settings.checkInPoint,
      },
    };
  }

  private buildDtoForUserPointGearCheckInUpdated({
    responseBody,
  }: RecordLogDto): CreateDeviceLogUserPointUpdatedDto {
    return {
      userId: responseBody.userId,
      source: DeviceLogSource.SYSTEM,
      userIds: [responseBody.userId],
      gearIds: [responseBody.gearId],
      virtualDeviceIds: [responseBody.virtualDeviceId],
      payload: {
        userId: responseBody.userId,
        type: UserPointUpdateType.GEAR_CHECK_IN,
        gearId: responseBody.gearId,
        virtualDeviceId: responseBody.virtualDeviceId,
        gearCheckInRecordId: responseBody.id,
        amount: settings.checkInPoint,
      },
    };
  }

  private buildDtoForVdCreateReport({
    // request,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogVdReportCreatedDto {
    return {
      userId,
      source: DeviceLogSource.SYSTEM,
      userIds: [userId],
      reportIds: [responseBody.id],
      virtualDeviceIds: [responseBody.virtualDevice.id], // Assuming the responseBody contains virtualDeviceId
      payload: {
        virtualDeviceId: responseBody.virtualDevice.id, // This should be the virtual device ID from the response
        reportId: responseBody.id,
      },
    };
  }
  private buildDtoForUftMint({
    response,
    userId,
  }: RecordLogDto): CreateDeviceLogUftChanedDto {
    return {
      source: DeviceLogSource.USER,
      type: DeviceLogType.UFT_OWNERSHIP_CHANED,
      userId: userId,
      userIds: [response.getHeader("owner")],
      userFigurineTokenIds: [response.getHeader("uft-id")],
      payload: {
        type: UftOwnershipChangedType.MINT,
        owner: response.getHeader("owner"),
        ownerPalId: response.getHeader("owner-pal-id"),
      },
    };
  }

  private buildDtoForUftTransferring({
    request,
    response,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogUftChanedDto {
    return {
      source: DeviceLogSource.USER,
      type: DeviceLogType.UFT_OWNERSHIP_CHANED,
      userId: userId,
      userIds: [responseBody.owner, responseBody.transferringTo],
      userFigurineTokenIds: [responseBody.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFERRING,
        owner: responseBody.owner,
        ownerPalId: response.getHeader("owner-pal-id"),
        recipient: responseBody.transferringTo,
        recipientPalId: request.body.palId,
      },
    };
  }

  private buildDtoForUftWithdraw({
    response,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogUftChanedDto {
    return {
      source: DeviceLogSource.USER,
      type: DeviceLogType.UFT_OWNERSHIP_CHANED,
      userId: userId,
      userIds: [responseBody.owner, response.getHeader("recipient")],
      userFigurineTokenIds: [responseBody.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFER_WITHDRAWN,
        owner: responseBody.owner,
        ownerPalId: response.getHeader("owner-pal-id"),
        recipient: response.getHeader("recipient"),
        recipientPalId: response.getHeader("recipient-pal-id"),
      },
    };
  }

  private buildDtoForUftAccept({
    response,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogUftChanedDto {
    return {
      source: DeviceLogSource.USER,
      type: DeviceLogType.UFT_OWNERSHIP_CHANED,
      userId: userId,
      userIds: [response.getHeader("owner"), response.getHeader("recipient")],
      userFigurineTokenIds: [responseBody.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFERED,
        owner: response.getHeader("owner"),
        ownerPalId: response.getHeader("owner-pal-id"),
        recipient: response.getHeader("recipient"),
        recipientPalId: response.getHeader("recipient-pal-id"),
      },
    };
  }

  private buildDtoForUftReject({
    response,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogUftChanedDto {
    return {
      source: DeviceLogSource.USER,
      type: DeviceLogType.UFT_OWNERSHIP_CHANED,
      userId: userId,
      userIds: [responseBody.owner, response.getHeader("recipient")],
      userFigurineTokenIds: [responseBody.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFER_REJECT,
        owner: responseBody.owner,
        ownerPalId: response.getHeader("owner-pal-id"),
        recipient: response.getHeader("recipient"),
        recipientPalId: response.getHeader("recipient-pal-id"),
      },
    };
  }

  private buildDtoForUftDelete({
    response,
    responseBody,
    userId,
  }: RecordLogDto): CreateDeviceLogUftChanedDto {
    const userIds = [responseBody.owner];
    if (response.getHeader("recipient")) {
      userIds.push(response.getHeader("recipient"));
    }
    return {
      source: DeviceLogSource.USER,
      type: DeviceLogType.UFT_OWNERSHIP_CHANED,
      userId: userId,
      userIds: userIds,
      userFigurineTokenIds: [responseBody.id],
      payload: {
        type: UftOwnershipChangedType.DESTROYED,
        owner: responseBody.owner,
        ownerPalId: response.getHeader("owner-pal-id"),
        recipient: response.getHeader("recipient") || "",
        recipientPalId: response.getHeader("recipient-pal-id") || "",
      },
    };
  }

  private getLogFun(options: LogRecordOptions): {
    buildDto: any;
    createLog: any;
  } {
    const { type, action } = options;
    const key = action ? `${type}.${action}` : type;
    let buildDto: any;
    let createLog: any;
    switch (key) {
      case `${DeviceLogType.UFT_OWNERSHIP_CHANED}.${LogRecordAction.UFT_MINT}`:
        buildDto = this.buildDtoForUftMint;
        createLog = this.deviceLogService.createUftChanedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.UFT_OWNERSHIP_CHANED}.${LogRecordAction.UFT_TRANSFERRING}`:
        buildDto = this.buildDtoForUftTransferring;
        createLog = this.deviceLogService.createUftChanedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.UFT_OWNERSHIP_CHANED}.${LogRecordAction.UFT_TRANSFER_WITHDRAWN}`:
        buildDto = this.buildDtoForUftWithdraw;
        createLog = this.deviceLogService.createUftChanedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.UFT_OWNERSHIP_CHANED}.${LogRecordAction.UFT_TRANSFERED}`:
        buildDto = this.buildDtoForUftAccept;
        createLog = this.deviceLogService.createUftChanedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.UFT_OWNERSHIP_CHANED}.${LogRecordAction.UFT_TRANSFER_REJECT}`:
        buildDto = this.buildDtoForUftReject;
        createLog = this.deviceLogService.createUftChanedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.UFT_OWNERSHIP_CHANED}.${LogRecordAction.UFT_DESTROYED}`:
        buildDto = this.buildDtoForUftDelete;
        createLog = this.deviceLogService.createUftChanedLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_CREATED:
        buildDto = this.buildDtoForVdCreated;
        createLog = this.deviceLogService.createVdCreatedLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_UPDATED:
        buildDto = this.buildDtoForVdUpdated;
        createLog = this.deviceLogService.createVdUpdatedLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_DELETED:
        buildDto = this.buildDtoForVdDeleted;
        createLog = this.deviceLogService.createVdDeletedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.VD_BINDING_CHANGED}.${LogRecordAction.BIND}`:
        buildDto = this.buildDtoForVdBind;
        createLog = this.deviceLogService.createVdBindingChangedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.VD_BINDING_CHANGED}.${LogRecordAction.UNBIND}`:
        buildDto = this.buildDtoForVdUnbind;
        createLog = this.deviceLogService.createVdBindingChangedLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_MIT_UPDATED:
        buildDto = this.buildDtoForVdMitUpdated;
        createLog = this.deviceLogService.createVdMitUpdatedLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_JT_UPDATED:
        buildDto = this.buildDtoForVdJungTheoryUpdated;
        createLog = this.deviceLogService.createVdJungTheoryUpdatedLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_EPITHET_UPDATED:
        buildDto = this.buildDtoForVdEpithetUpdated;
        createLog = this.deviceLogService.createVdEpithetUpdatedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.VD_INVITATION}.${LogRecordAction.INVITE}`:
        buildDto = this.buildDtoForVdFamilyInvite;
        createLog = this.deviceLogService.createVdInvitationLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.VD_INVITATION}.${LogRecordAction.ACCEPT}`:
        buildDto = this.buildDtoForVdFamilyAccept;
        createLog = this.deviceLogService.createVdInvitationLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.VD_INVITATION}.${LogRecordAction.REJECT}`:
        buildDto = this.buildDtoForVdFamilyReject;
        createLog = this.deviceLogService.createVdInvitationLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.VD_INVITATION}.${LogRecordAction.CANCEL}`:
        buildDto = this.buildDtoForVdFamilyCancel;
        createLog = this.deviceLogService.createVdInvitationLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_REPORT_CREATED:
        buildDto = this.buildDtoForVdCreateReport;
        createLog = this.deviceLogService.createVdReportCreatedLog.bind(
          this.deviceLogService,
        );
        break;
      case DeviceLogType.VD_ACHIEVEMENT_UPDATED:
        buildDto = this.buildDtoForVdAchievementUpdated;
        createLog = this.deviceLogService.createVdAchievementUpdatedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.USER_POINT_ADDED}.${LogRecordAction.ADJUST}`:
        buildDto = this.buildDtoForUserPointAdjustUpdated;
        createLog = this.deviceLogService.createVdUserPointAddedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.USER_POINT_SUBTRACTED}.${LogRecordAction.ADJUST}`:
        buildDto = this.buildDtoForUserPointAdjustUpdated;
        createLog = this.deviceLogService.createVdUserPointSubtractedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.USER_POINT_ADDED}.${LogRecordAction.USER_CHECK_IN}`:
        buildDto = this.buildDtoForUserPointUserCheckInUpdated;
        createLog = this.deviceLogService.createVdUserPointAddedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.USER_POINT_SUBTRACTED}.${LogRecordAction.USER_CHECK_IN}`:
        buildDto = this.buildDtoForUserPointUserCheckInUpdated;
        createLog = this.deviceLogService.createVdUserPointSubtractedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.USER_POINT_ADDED}.${LogRecordAction.GEAR_CHECK_IN}`:
        buildDto = this.buildDtoForUserPointGearCheckInUpdated;
        createLog = this.deviceLogService.createVdUserPointAddedLog.bind(
          this.deviceLogService,
        );
        break;
      case `${DeviceLogType.USER_POINT_SUBTRACTED}.${LogRecordAction.GEAR_CHECK_IN}`:
        buildDto = this.buildDtoForUserPointGearCheckInUpdated;
        createLog = this.deviceLogService.createVdUserPointSubtractedLog.bind(
          this.deviceLogService,
        );
        break;
      default:
        break;
    }
    return {
      createLog,
      buildDto,
    };
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const runAs = request.headers["x-service-run-as"];
    const userId = lodash.get(request, "user.subject");
    const logRecordOptions = this.reflector.get<LogRecordOptions>(
      METADATA_KEY_DEVICE_LOG_TYPE,
      context.getHandler(),
    );
    return next.handle().pipe(
      rxjsMap((data) => data),
      tap((responseBody) => {
        const response = context.switchToHttp().getResponse();
        const responseStatusCode = response.statusCode;
        if (
          responseStatusCode >= 200 &&
          responseStatusCode < 300 &&
          logRecordOptions
        ) {
          const { buildDto, createLog } = this.getLogFun(logRecordOptions);
          createLog(
            buildDto({
              userId: runAs || userId,
              request,
              responseBody,
              response,
            }),
          );
        }
      }),
    );
  }
}
