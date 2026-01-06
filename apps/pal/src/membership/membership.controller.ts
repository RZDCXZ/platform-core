import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  forwardRef,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
  PreconditionFailedException,
  Query,
  Request,
  Res,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Response } from "express";
import { times } from "lodash";

import { errCodes } from "src/common";
import {
  EXTERNAL_DEVICE_GIFT_CARD,
  EXTERNAL_GIFT_CARD,
} from "src/config/constants";
import { DeviceGiftCardService } from "src/device-gift-card";
import { UpdateDgcByRedeemDto } from "src/device-gift-card/dto/update-dgc-by-redeem.dto";
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogUserPointUpdatedDto } from "src/device-log/dto/create-device-log-user-point-updated.dto";
import { UserPointUpdateType } from "src/device-log/entities/payload-user-point-updated.entity";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import { GiftCardService } from "src/gift-card";
import { UpdateGicByRedeemDto } from "src/gift-card/dto/update-gic-by-redeem.dto";
import { LogRecord, setDeviceLogContext } from "src/lib/log";
import { OrderService } from "src/order";
import { PlanChannel, PlanService, PlanType } from "src/plan";
import { SubscriptionService } from "src/subscription";
import { UserCheckInRecordService } from "src/user-check-in-record/user-check-in-record.service";
import { VirtualDeviceService } from "src/virtual-device";

import {
  CreateMembershipDto,
  GetMembershipByUserDto,
} from "./dto/create-membership.dto";
import { FixGearEventsPointsDto } from "./dto/fix-gear-events-points.dto";
import { ListMembershipQuery } from "./dto/list-membership.dto";
import { RedeemByCodeDto } from "./dto/redeem-by-code.dto";
import { RedeemByGicCodeDto } from "./dto/redeem-by-gic-code.dto";
import { UpdateMembershipDto } from "./dto/update-membership.dto";
import { UpdatePointDto } from "./dto/update-point.dto";
import { Membership } from "./entities/membership.entity";
import { RedeemByCodeResult } from "./entities/redeem-by-code.entity";
import { RedeemByGicCodeResult } from "./entities/redeem-by-gic-code.entity";
import { MembershipService } from "./membership.service";

@ApiTags("memberships")
@ApiBearerAuth()
@Controller("memberships")
@UseInterceptors(DeviceLogInterceptor)
export class MembershipController {
  constructor(
    private readonly membershipService: MembershipService,
    private readonly deviceGiftCardService: DeviceGiftCardService,
    private readonly giftCardService: GiftCardService,
    private readonly virtualDeviceService: VirtualDeviceService,
    private readonly orderService: OrderService,
    private readonly planService: PlanService,
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => UserCheckInRecordService))
    private readonly userCheckInRecordService: UserCheckInRecordService,
    @Inject(forwardRef(() => GearCheckInRecordService))
    private readonly gearCheckInRecordService: GearCheckInRecordService,
  ) {}

  /**
   * Create membership
   */
  @ApiOperation({ operationId: "createMembership" })
  @ApiCreatedResponse({
    description: "The membership has been created successfully.",
    type: Membership,
  })
  @Post()
  create(@Body() createDto: CreateMembershipDto) {
    return this.membershipService.create(createDto);
  }

  /**
   * List memberships
   */
  @ApiOperation({ operationId: "listMemberships" })
  @ApiOkResponse({
    description: "A paged array of memberships.",
    type: [Membership],
  })
  @Get()
  async list(@Query() query: ListMembershipQuery, @Res() res: Response) {
    const data = await this.membershipService.list(query);

    if (query._count) {
      const count = await this.membershipService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find membership by id
   */
  @ApiOperation({ operationId: "getMembership" })
  @ApiOkResponse({
    description: "Get the membership with expected id.",
    type: Membership,
  })
  @Get(":membershipId")
  async get(@Param("membershipId") membershipId: string) {
    const membership = await this.membershipService.get(membershipId);
    if (!membership)
      throw new NotFoundException({
        code: errCodes.MEMBERSHIP_NOT_FOUND,
        message: `Membership ${membershipId} not found.`,
        details: [
          {
            field: "membershipId",
            message: `Membership ${membershipId} not found.`,
          },
        ],
      });
    return membership;
  }

  /**
   * Get membership by uid
   */
  @ApiOperation({ operationId: "getMembershipByUser" })
  @ApiCreatedResponse({
    description: "The membership with expected uid.",
    type: Membership,
  })
  @Post("@getByUser")
  async getByUser(@Body() dto: GetMembershipByUserDto) {
    const membership = await this.membershipService.getOrCreate(
      {
        uid: dto.uid,
      },
      {
        uid: dto.uid,
        gtmLabels: [],
        expiryUnixSec: 0,
      },
    );

    return membership;
  }

  /**
   * Update membership
   */
  @ApiOperation({ operationId: "updateMembership" })
  @ApiOkResponse({
    description: "The membership updated.",
    type: Membership,
  })
  @Patch(":membershipId")
  async update(
    @Param("membershipId") membershipId: string,
    @Body() updateDto: UpdateMembershipDto,
  ) {
    const membership = await this.membershipService.update(
      membershipId,
      updateDto,
    );
    if (!membership)
      throw new NotFoundException({
        code: errCodes.MEMBERSHIP_NOT_FOUND,
        message: `Membership ${membershipId} not found.`,
        details: [
          {
            field: "membershipId",
            message: `Membership ${membershipId} not found.`,
          },
        ],
      });
    return membership;
  }

  /**
   * Delete membership
   */
  @ApiOperation({ operationId: "deleteMembership" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":membershipId")
  async delete(@Param("membershipId") membershipId: string) {
    await this.membershipService.delete(membershipId);
  }

  /**
   * Redeem membership
   */
  @ApiOperation({ operationId: "redeemMembershipByCode" })
  @ApiOkResponse({
    description: "The code has been redeemed successfully",
    type: RedeemByCodeResult,
  })
  @HttpCode(HttpStatus.OK)
  @Post("@redeemByCode")
  async redeemByCode(
    @Body() redeemByCodeDto: RedeemByCodeDto,
  ): Promise<RedeemByCodeResult> {
    const { uid, code } = redeemByCodeDto;
    const deviceGiftCard = await this.deviceGiftCardService.getByCode(code);
    if (!deviceGiftCard) {
      throw new PreconditionFailedException({
        code: errCodes.DEVICE_GIFT_CARD_NOT_FOUND,
        message: "Device gift card not found.",
        details: [
          {
            field: "code",
            message: `The device gift card with code ${code} was not found.`,
          },
        ],
      });
    }

    if (
      deviceGiftCard.expireAt.getTime() <= Date.now() ||
      (deviceGiftCard.campaign &&
        deviceGiftCard.campaign.expireAt.getTime() <= Date.now())
    ) {
      throw new PreconditionFailedException({
        code: errCodes.DEVICE_GIFT_CARD_EXPIRED,
        message: "Device gift card has expired.",
        details: [
          {
            field: "code",
            message: `The device gift card with code ${code} has expired.`,
          },
        ],
      });
    }

    if (deviceGiftCard.sn) {
      throw new PreconditionFailedException({
        code: errCodes.DEVICE_GIFT_CARD_ALREADY_USED,
        message: "Device gift card has been used.",
        details: [
          {
            field: "code",
            message: `The device gift card with code ${code} has been used.`,
          },
        ],
      });
    }

    const virtualDevices = await this.virtualDeviceService.list({
      uid,
    });
    let redeemableSn: string;
    let virtualDeviceId: string;
    for (const vd of virtualDevices.filter((vd) => Boolean(vd.deviceSn))) {
      const cards = await this.deviceGiftCardService.list({
        sn_exists: true,
        sn: vd.deviceSn,
      });
      if (cards.length === 0) {
        redeemableSn = vd.deviceSn;
        virtualDeviceId = vd.id;
        break;
      }
    }
    if (!redeemableSn) {
      throw new PreconditionFailedException({
        code: errCodes.REDEEMABLE_VIRTUAL_DEVICE_NOT_FOUND,
        message: "Redeemable virtual device not found.",
        details: [
          {
            field: "uid",
            message: `Redeemable virtual device with uid ${uid} not found.`,
          },
        ],
      });
    }

    const planId = deviceGiftCard.campaign?.freePlan.id;
    const plan = await this.planService.get(planId);

    if (!plan) {
      throw new PreconditionFailedException({
        code: errCodes.PLAN_NOT_FOUND,
        message: "Plan not found.",
        details: [
          {
            field: "planId",
            message: `The plan with id ${planId} was not found.`,
          },
        ],
      });
    }

    // one time plan, create orders
    if (plan.type === PlanType.ONE_TIME) {
      const orderIds: string[] = [];
      await Promise.all(
        times(deviceGiftCard.campaign.freePlan.quantity, async (num) => {
          const externalId = `${EXTERNAL_DEVICE_GIFT_CARD}/${deviceGiftCard.id}/${num}`;
          const order = await this.orderService.create(
            {
              planId: deviceGiftCard.campaign.freePlan.id,
              uid,
              channel: PlanChannel.DEVICE_GIFT_CARD,
              externalId,
              description: `${redeemableSn}使用了设备礼品卡${deviceGiftCard.code}`,
            },
            deviceGiftCard.campaign.gtmLabels,
          );
          orderIds.push(order.id);
        }),
      );
      await this.deviceGiftCardService.updateByRedeem(deviceGiftCard.id, {
        uid,
        useAt: new Date(),
        sn: redeemableSn,
        virtualDeviceId,
        orderIds,
      } as UpdateDgcByRedeemDto);
    }

    // subscription plan, create subscription
    if (plan.type === PlanType.SUBSCRIPTION) {
      const subscription = await this.subscriptionService.create(
        {
          planId: plan.id,
          uid,
          channel: PlanChannel.DEVICE_GIFT_CARD,
          externalId: `${EXTERNAL_DEVICE_GIFT_CARD}/${deviceGiftCard.id}`,
          maximumRenewCount: deviceGiftCard.campaign.freePlan.quantity,
          description: `${redeemableSn}使用了设备礼品卡${deviceGiftCard.code}`,
        },
        deviceGiftCard.campaign.gtmLabels,
      );

      await this.deviceGiftCardService.updateByRedeem(deviceGiftCard.id, {
        subscriptionId: subscription.id,
        uid,
        useAt: new Date(),
        sn: redeemableSn,
        virtualDeviceId,
      });
    }

    return {
      campaign: deviceGiftCard.campaign,
    };
  }

  @ApiOperation({ operationId: "redeemMembershipByGicCode" })
  @ApiOkResponse({
    description: "Gift card redeemed successfully",
    type: RedeemByGicCodeResult,
  })
  @HttpCode(HttpStatus.OK)
  @Post("@redeemByGicCode")
  async redeemByGicCode(
    @Body() redeemByGicCodeDto: RedeemByGicCodeDto,
  ): Promise<RedeemByGicCodeResult> {
    const { uid, code } = redeemByGicCodeDto;

    // 1. 查询礼品卡
    const giftCard = await this.giftCardService.getByIdOrCode(`code:${code}`);
    if (!giftCard) {
      throw new PreconditionFailedException({
        code: errCodes.GIFT_CARD_NOT_FOUND,
        message: "Gift card not found.",
        details: [
          {
            field: "code",
            message: `The gift card with code ${code} was not found.`,
          },
        ],
      });
    }

    // 2. 验证激活状态
    if (!giftCard.isActive) {
      throw new PreconditionFailedException({
        code: errCodes.GIFT_CARD_INACTIVE,
        message: "Gift card is inactive.",
        details: [
          {
            field: "code",
            message: `The gift card with code ${code} is not active.`,
          },
        ],
      });
    }

    // 3. 验证过期时间
    if (
      giftCard.expireAt.getTime() <= Date.now() ||
      (giftCard.generalCampaign &&
        giftCard.generalCampaign.expireAt.getTime() <= Date.now())
    ) {
      throw new PreconditionFailedException({
        code: errCodes.GIFT_CARD_EXPIRED,
        message: "Gift card has expired.",
        details: [
          {
            field: "code",
            message: `The gift card with code ${code} has expired.`,
          },
        ],
      });
    }

    // 4. 验证是否已使用
    if (giftCard.useAt) {
      throw new PreconditionFailedException({
        code: errCodes.GIFT_CARD_ALREADY_USED,
        message: "Gift card has been used.",
        details: [
          {
            field: "code",
            message: `The gift card with code ${code} has been used.`,
          },
        ],
      });
    }

    // 5. 验证用户是否存在
    try {
      await getUser({ path: { userId: uid } });
    } catch {
      throw new NotFoundException({
        code: errCodes.USER_NOT_FOUND,
        message: `User ${uid} not found.`,
        details: [
          {
            field: "uid",
            message: `User ${uid} not found.`,
          },
        ],
      });
    }

    // 6. 获取 Plan
    const planId = giftCard.generalCampaign?.freePlan.id;
    const plan = await this.planService.get(planId);
    if (!plan) {
      throw new PreconditionFailedException({
        code: errCodes.PLAN_NOT_FOUND,
        message: "Plan not found.",
        details: [
          {
            field: "planId",
            message: `The plan with id ${planId} was not found.`,
          },
        ],
      });
    }

    // 7. 根据 Plan 类型创建订单或订阅
    if (plan.type === PlanType.ONE_TIME) {
      const orderIds: string[] = [];
      await Promise.all(
        times(giftCard.generalCampaign.freePlan.quantity, async (num) => {
          const externalId = `${EXTERNAL_GIFT_CARD}/${giftCard.id}/${num}`;
          const order = await this.orderService.create(
            {
              planId: giftCard.generalCampaign.freePlan.id,
              uid,
              channel: PlanChannel.GIFT_CARD,
              externalId,
              description: `用户使用了通用礼品卡${giftCard.code}`,
            },
            giftCard.generalCampaign.gtmLabels,
          );
          orderIds.push(order.id);
        }),
      );

      await this.giftCardService.updateByRedeem(giftCard.id, {
        uid,
        useAt: new Date(),
        orderIds,
      } as UpdateGicByRedeemDto);
    }

    if (plan.type === PlanType.SUBSCRIPTION) {
      const subscription = await this.subscriptionService.create(
        {
          planId: plan.id,
          uid,
          channel: PlanChannel.GIFT_CARD,
          externalId: `${EXTERNAL_GIFT_CARD}/${giftCard.id}`,
          maximumRenewCount: giftCard.generalCampaign.freePlan.quantity,
          description: `用户使用了通用礼品卡${giftCard.code}`,
        },
        giftCard.generalCampaign.gtmLabels,
      );

      await this.giftCardService.updateByRedeem(giftCard.id, {
        subscriptionId: subscription.id,
        uid,
        useAt: new Date(),
      });
    }

    return {
      generalCampaign: giftCard.generalCampaign,
    };
  }

  protected async validatePointUpdateDto(dto: UpdatePointDto): Promise<{
    virtualDeviceId?: string;
    gearId?: string;
  }> {
    const { type, userCheckInRecordId, gearCheckInRecordId } = dto;
    let virtualDeviceId: string = "";
    let gearId: string = "";
    if (type === UserPointUpdateType.GEAR_CHECK_IN) {
      if (!gearCheckInRecordId) {
        throw new BadRequestException({
          code: errCodes.GEAR_CHECK_IN_RECORD_REQUIRED,
          message:
            "Gear check in record id is required while type is GEAR_CHECK_IN.",
          details: [
            {
              field: "gearCheckInRecordId",
              message:
                "Gear check in record id is required while type is GEAR_CHECK_IN.",
            },
          ],
        });
      }
      const record =
        await this.gearCheckInRecordService.get(gearCheckInRecordId);
      if (!record || !record.id) {
        throw new BadRequestException({
          code: errCodes.GEAR_CHECK_IN_RECORD_NOT_FOUND,
          message: `Gear check in record ${gearCheckInRecordId} not found.`,
          details: [
            {
              field: "gearCheckInRecordId",
              message: `Gear check in record ${gearCheckInRecordId} not found.`,
            },
          ],
        });
      }
      virtualDeviceId = record.virtualDeviceId;
      gearId = record.gearId;
    }
    if (type === UserPointUpdateType.USER_CHECK_IN) {
      if (!userCheckInRecordId) {
        throw new BadRequestException({
          code: errCodes.USER_CHECK_IN_RECORD_REQUIRED,
          message:
            "User check in record id is required while type is USER_CHECK_IN.",
          details: [
            {
              field: "userCheckInRecordId",
              message:
                "User check in record id is required while type is USER_CHECK_IN.",
            },
          ],
        });
      }
      const record =
        await this.userCheckInRecordService.get(userCheckInRecordId);
      if (!record || !record.id) {
        throw new BadRequestException({
          code: errCodes.USER_CHECK_IN_RECORD_NOT_FOUND,
          message: `User check in record ${userCheckInRecordId} not found.`,
          details: [
            {
              field: "userCheckInRecordId",
              message: `User check in record ${userCheckInRecordId} not found.`,
            },
          ],
        });
      }
    }
    return {
      virtualDeviceId,
      gearId,
    };
  }

  /**
   * Add points to membership
   */
  @ApiOperation({ operationId: "membershipAddPoint" })
  @ApiOkResponse({
    description: "Points has been added to membership",
    type: Membership,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":membershipId/@addPoint")
  @LogRecord({
    type: DeviceLogType.USER_POINT_ADDED,
  })
  async addPoint(
    @Param("membershipId") membershipId: string,
    @Body() dto: UpdatePointDto,
    @Res() res: Response,
  ) {
    const { virtualDeviceId, gearId } = await this.validatePointUpdateDto(dto);
    const data = await this.membershipService.addPoint(membershipId, dto);

    const virtualDevice = virtualDeviceId
      ? await this.virtualDeviceService.get(virtualDeviceId)
      : null;
    let description = dto.description || "";
    if (!description) {
      description =
        dto.type === UserPointUpdateType.USER_CHECK_IN
          ? "用户打卡"
          : dto.type === UserPointUpdateType.GEAR_CHECK_IN
          ? "设备打卡"
          : "管理员调整";
    }
    const deviceLogContext: Omit<
      CreateDeviceLogUserPointUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [data.uid, virtualDevice?.uid],
      virtualDeviceIds: [virtualDevice?.id],
      gearIds: [virtualDevice?.gearId, gearId],
      characterIds: [virtualDevice?.characterId],
      chatTopicIds: [virtualDevice?.chatTopicId],
      payload: {
        userId: data.uid,
        type: dto.type,
        ...(dto.userCheckInRecordId && {
          userCheckInRecordId: dto.userCheckInRecordId,
        }),
        ...(dto.gearCheckInRecordId && {
          gearCheckInRecordId: dto.gearCheckInRecordId,
        }),
        ...(gearId && { gearId }),
        ...(virtualDeviceId && { virtualDeviceId }),
        amount: dto.amount,
        description: description,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(data);

    return data;
  }

  /**
   * Subtract points to membership
   */
  @ApiOperation({ operationId: "membershipSubtractPoint" })
  @ApiOkResponse({
    description: "Points has been subtracted from membership",
    type: Membership,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":membershipId/@subtractPoint")
  @LogRecord({
    type: DeviceLogType.USER_POINT_SUBTRACTED,
  })
  async subtractPoint(
    @Param("membershipId") membershipId: string,
    @Body() dto: UpdatePointDto,
    @Res() res: Response,
  ) {
    const { virtualDeviceId, gearId } = await this.validatePointUpdateDto(dto);
    const data = await this.membershipService.subtractPoint(membershipId, dto);

    const virtualDevice = virtualDeviceId
      ? await this.virtualDeviceService.get(virtualDeviceId)
      : null;
    let description = dto.description || "";
    if (!description) {
      description =
        dto.type === UserPointUpdateType.USER_CHECK_IN
          ? "用户打卡"
          : dto.type === UserPointUpdateType.GEAR_CHECK_IN
          ? "设备打卡"
          : "管理员调整";
    }
    const deviceLogContext: Omit<
      CreateDeviceLogUserPointUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [data.uid, virtualDevice?.uid],
      virtualDeviceIds: [virtualDevice?.id],
      gearIds: [virtualDevice?.gearId, gearId],
      characterIds: [virtualDevice?.characterId],
      chatTopicIds: [virtualDevice?.chatTopicId],
      payload: {
        userId: data.uid,
        type: dto.type,
        ...(dto.userCheckInRecordId && {
          userCheckInRecordId: dto.userCheckInRecordId,
        }),
        ...(dto.gearCheckInRecordId && {
          gearCheckInRecordId: dto.gearCheckInRecordId,
        }),
        ...(gearId && { gearId }),
        ...(virtualDeviceId && { virtualDeviceId }),
        amount: dto.amount,
        description: description,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(data);

    return data;
  }

  /**
   * Fix gear events points for a user
   */
  @ApiOperation({ operationId: "fixGearEventsPoints" })
  @ApiOkResponse({
    description: "Gear events points have been fixed for the user",
    type: Membership,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":membershipId/@fixGearEventsPoints")
  async fixGearEventsPoints(
    @Param("membershipId") membershipId: string,
    @Body() dto: FixGearEventsPointsDto,
    @Request() req: RequestWithPassport,
  ) {
    return await this.membershipService.fixGearEventsPoints(
      membershipId,
      dto,
      req.user.subject,
    );
  }
}
