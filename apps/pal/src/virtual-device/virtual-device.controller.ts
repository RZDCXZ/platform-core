import { getProjectGear, updateProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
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
import { ChangeVirtualDeviceChatModeDto } from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { map, pick } from "lodash";

import { CharacterService } from "src/character";
import { ChatTopicService } from "src/chat-topic";
import { errCodes } from "src/common";
import { settings } from "src/config";
import { DeviceAuth } from "src/device-auth/entities/device-auth.entity";
import {
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogVdBindingChangedDto } from "src/device-log/dto/create-device-log-vd-binding-changed.dto";
import { CreateDeviceLogVdChangedChatModeDto } from "src/device-log/dto/create-device-log-vd-change-chat-mode.dto";
import { CreateDeviceLogVdCreatedDto } from "src/device-log/dto/create-device-log-vd-created.dto";
import { CreateDeviceLogVdDeletedDto } from "src/device-log/dto/create-device-log-vd-deleted.dto";
import { CreateDeviceLogVdEpithetUpdatedDto } from "src/device-log/dto/create-device-log-vd-epithet-updated.dto";
import { CreateDeviceLogVdJungTheoryUpdatedDto } from "src/device-log/dto/create-device-log-vd-jung-theory-updated.dto";
import { CreateDeviceLogVdMitUpdatedDto } from "src/device-log/dto/create-device-log-vd-mit-updated.dto";
import { CreateDeviceLogVdUpdatedDto } from "src/device-log/dto/create-device-log-vd-updated.dto";
import { LogRecord, setDeviceLogContext } from "src/lib/log";

import { BindDeviceDto } from "./dto/bind-virtual-device.dto";
import { CountVirtualDevicesDto } from "./dto/count-virtual-devices.dto";
import { CreateVirtualDeviceDto } from "./dto/create-virtual-device.dto";
import { ListVirtualDeviceQuery } from "./dto/list-virtual-device.dto";
import { UpdateVirtualDeviceEpithetDto } from "./dto/update-epithet.dto";
import { UpdateVdFamilyMemberDto } from "./dto/update-family-member.dto";
import { UpdateVirtualDeviceJungTheoryDto } from "./dto/update-jung-theory.dto";
import { UpdateVirtualDeviceMiTheoryDto } from "./dto/update-mi-theory.dto";
import { UpdateVirtualDeviceDto } from "./dto/update-virtual-device.dto";
import { VirtualDeviceCountResult } from "./entities/virtual-device-count.result.entity";
import { VirtualDeviceWithChar } from "./entities/virtual-device-with-char.entity";
import {
  VdFamilyMember,
  VirtualDevice,
} from "./entities/virtual-device.entity";
import { VirtualDeviceComplianceService } from "./virtual-device-compliance.service";
import { VirtualDeviceService } from "./virtual-device.service";

import type { Request , Response } from "express";

@ApiTags("virtual-devices")
@ApiBearerAuth()
@Controller("virtual-devices")
@UseInterceptors(DeviceLogInterceptor)
export class VirtualDeviceController {
  constructor(
    private virtualDeviceService: VirtualDeviceService,
    private characterService: CharacterService,
    private chatTopicService: ChatTopicService,
    private deviceLogService: DeviceLogService,
    private complianceService: VirtualDeviceComplianceService,
  ) {}

  /**
   * Create virtualDevice
   */
  @ApiOperation({ operationId: "createVirtualDevice" })
  @ApiCreatedResponse({
    description: "The virtualDevice has been successfully created.",
    type: VirtualDevice,
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  @LogRecord({ type: DeviceLogType.VD_CREATED })
  async create(
    @Body() createDto: CreateVirtualDeviceDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const data = await this.virtualDeviceService.create(createDto);

    // 只有来自 palapp 的请求才需要合规检查
    const source = req.headers["x-source"] || req.headers["X-Source"];
    if (source === "palapp") {
      await this.complianceService.triggerComplianceCheck(
        data.id,
        createDto,
      );
    }
    const deviceLogContext: Omit<
      CreateDeviceLogVdCreatedDto,
      "userId" | "source"
    > = {
      userIds: [data.uid],
      virtualDeviceIds: [data.id],
      gearIds: [data.gearId],
      characterIds: [data.characterId],
      chatTopicIds: [data.chatTopicId],
      payload: {
        virtualDeviceId: data.id,
        virtualDevice: {
          ...pick(data, [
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
          presetPromptIds: map(data.presetPrompts || [], "id"),
        },
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(data);

    return data;
  }

  /**
   * List virtualDevices
   */
  @ApiOperation({ operationId: "listVirtualDevices" })
  @ApiOkResponse({
    description: "A paged array of virtualDevices.",
    type: [VirtualDevice],
  })
  @Get()
  async list(@Query() query: ListVirtualDeviceQuery, @Res() res: Response) {
    const data = await this.virtualDeviceService.list(query);

    if (query._count) {
      const count = await this.virtualDeviceService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * count virtual devices
   */
  @ApiOperation({ operationId: "countVirtualDevices" })
  @ApiOkResponse({
    description: "The total number of virtual devices",
    type: VirtualDeviceCountResult,
  })
  @Get("@count")
  async countVirtualDevices(@Query() query: CountVirtualDevicesDto) {
    const count = await this.virtualDeviceService.count(query);
    return { count };
  }

  /**
   * Find virtualDevice by id or digitalId
   */
  @ApiOperation({ operationId: "getVirtualDevice" })
  @ApiOkResponse({
    description: "The virtualDevice with expected id or digitalId.",
    type: VirtualDevice,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const virtualDevice =
      await this.virtualDeviceService.getByIdOrDigitalId(searchCriteria);
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Virtual device ${searchCriteria} not found.`,
          },
        ],
      });
    return virtualDevice;
  }

  /**
   * Find virtualDevice by device id
   */
  @ApiOperation({ operationId: "getVirtualDeviceByGearId" })
  @ApiOkResponse({
    description: "The virtualDevice with expected device id.",
    type: VirtualDevice,
  })
  @Get("@byGearId/:gearId")
  async getByGearId(@Param("gearId") gearId: string) {
    const virtualDevice = await this.virtualDeviceService.getByGearId(gearId);
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device not found with gear id ${gearId}.`,
        details: [
          {
            field: "gearId",
            message: `Virtual device not found with gear id ${gearId}.`,
          },
        ],
      });
    return virtualDevice;
  }

  /**
   * Update virtualDevice
   */
  @ApiOperation({ operationId: "updateVirtualDevice" })
  @ApiOkResponse({
    description: "The virtualDevice updated.",
    type: VirtualDevice,
  })
  @Patch(":virtualDeviceId")
  @LogRecord({ type: DeviceLogType.VD_UPDATED })
  async update(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() updateDto: UpdateVirtualDeviceDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const vdOrigin = await this.virtualDeviceService.get(virtualDeviceId);
    if (!vdOrigin)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });

    const vdUpdated = await this.virtualDeviceService.update(
      virtualDeviceId,
      updateDto,
    );

    // 只有来自 palapp 的请求才需要合规检查
    const source = req.headers["x-source"] || req.headers["X-Source"];
    if (source === "palapp") {
      await this.complianceService.triggerComplianceCheck(
        virtualDeviceId,
        updateDto,
      );
    }

    // 检查 virtualDevice 是否已经绑定了角色
    if (
      vdOrigin.characterId &&
      vdOrigin.characterId !== vdUpdated.characterId
    ) {
      // 原角色的 deviceNum 减 1
      await this.characterService.updateDeviceNum(vdOrigin.characterId, -1);
    }

    // 检查是否有新的 characterId 绑定
    if (
      vdUpdated.characterId &&
      vdOrigin.characterId !== vdUpdated.characterId
    ) {
      // 新角色的 deviceNum 加 1
      await this.characterService.updateDeviceNum(vdUpdated.characterId, 1);
    }

    // 检查 virtualDevice 是否已经绑定了聊天主题
    if (
      vdOrigin.chatTopicId &&
      vdOrigin.chatTopicId !== vdUpdated.chatTopicId
    ) {
      // 原聊天主题的 virtualDeviceCount 减 1
      await this.chatTopicService.updateVirtualDeviceCount(
        vdOrigin.chatTopicId,
        -1,
      );
    }

    // 检查是否有新的 chatTopicId 绑定
    if (
      vdUpdated.chatTopicId &&
      vdOrigin.chatTopicId !== vdUpdated.chatTopicId
    ) {
      // 新聊天主题的 virtualDeviceCount 加 1
      await this.chatTopicService.updateVirtualDeviceCount(
        vdUpdated.chatTopicId,
        1,
      );
    }

    const deviceLogContext: Omit<
      CreateDeviceLogVdUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [vdUpdated.uid],
      virtualDeviceIds: [vdUpdated.id],
      gearIds: [vdUpdated.gearId],
      characterIds: [vdUpdated.characterId, vdOrigin.characterId],
      chatTopicIds: [vdUpdated.chatTopicId, vdOrigin.chatTopicId],
      payload: {
        virtualDeviceId: vdUpdated.id,
        updateReq: updateDto,
        virtualDevice: {
          ...pick(vdUpdated, [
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
          presetPromptIds: map(vdUpdated.presetPrompts || [], "id"),
        },
        beforeUpdatedVirtualDevice: vdOrigin,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(vdUpdated);

    return vdUpdated;
  }

  /**
   * Update virtualDevice MiTheory
   */
  @ApiOperation({ operationId: "updateVirtualDeviceMiTheory" })
  @ApiOkResponse({
    description: "The virtualDevice miTheory updated.",
    type: VirtualDevice,
  })
  @Patch(":virtualDeviceId/@updateMiTheory")
  @LogRecord({ type: DeviceLogType.VD_MIT_UPDATED })
  async updateMiTheory(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() updateDto: UpdateVirtualDeviceMiTheoryDto,
    @Res() res: Response,
  ) {
    const virtualDevice = await this.virtualDeviceService.updateMiTheory(
      virtualDeviceId,
      updateDto,
    );
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });

    const deviceLogContext: Omit<
      CreateDeviceLogVdMitUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        mitScore: updateDto,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(virtualDevice);
    return virtualDevice;
  }

  /**
   * Update virtualDevice JungTheory
   */
  @ApiOperation({ operationId: "updateVirtualDeviceJungTheory" })
  @ApiOkResponse({
    description: "The virtualDevice jungTheory updated.",
    type: VirtualDevice,
  })
  @Patch(":virtualDeviceId/@updateJungTheory")
  @LogRecord({ type: DeviceLogType.VD_JT_UPDATED })
  async updateJungTheory(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() updateDto: UpdateVirtualDeviceJungTheoryDto,
    @Res() res: Response,
  ) {
    const virtualDevice = await this.virtualDeviceService.updateJungTheory(
      virtualDeviceId,
      updateDto,
    );
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });
    const deviceLogContext: Omit<
      CreateDeviceLogVdJungTheoryUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        jungTheoryScore: updateDto,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(virtualDevice);
    return virtualDevice;
  }

  /**
   * Update virtualDevice Epithet
   */
  @ApiOperation({ operationId: "updateVirtualDeviceEpithet" })
  @ApiOkResponse({
    description: "The virtualDevice epithet updated.",
    type: VirtualDevice,
  })
  @Patch(":virtualDeviceId/@updateEpithet")
  @LogRecord({ type: DeviceLogType.VD_EPITHET_UPDATED })
  async updateEpithet(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() updateDto: UpdateVirtualDeviceEpithetDto,
    @Res() res: Response,
  ) {
    const virtualDevice = await this.virtualDeviceService.updateEpithet(
      virtualDeviceId,
      updateDto,
    );
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });

    const deviceLogContext: Omit<
      CreateDeviceLogVdEpithetUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        epithet: updateDto,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(virtualDevice);
    return virtualDevice;
  }

  /**
   * Delete virtualDevice
   */
  @ApiOperation({ operationId: "deleteVirtualDevice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":virtualDeviceId")
  @LogRecord({ type: DeviceLogType.VD_DELETED })
  async delete(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Res() res: Response,
  ) {
    const vd = await this.virtualDeviceService.delete(virtualDeviceId);

    const deviceLogContext: Omit<
      CreateDeviceLogVdDeletedDto,
      "userId" | "source"
    > = {
      userIds: [vd.uid],
      virtualDeviceIds: [vd.id],
      gearIds: [vd.gearId],
      characterIds: [vd.characterId],
      chatTopicIds: [vd.chatTopicId],
      payload: {
        virtualDeviceId: vd.id,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json();
  }

  /**
   * List family member
   */
  @ApiOperation({ operationId: "listVdFamilyMembers" })
  @ApiOkResponse({
    description: "A array of virtual device family member.",
    type: [VdFamilyMember],
  })
  @Get(":virtualDeviceId/family-members")
  async listFamilyMembers(
    @Param("virtualDeviceId") virtualDeviceId: string,
  ): Promise<VdFamilyMember[]> {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });
    return virtualDevice.familyMembers;
  }

  /**
   * Update family member
   */
  @ApiOperation({ operationId: "updateVdFamilyMember" })
  @ApiOkResponse({
    description: "The family member has been updated.",
    type: VdFamilyMember,
  })
  @Patch(":virtualDeviceId/family-members/:familyMemberId")
  async updateFamilyMember(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("familyMemberId") familyMemberId: string,
    @Body() updateDto: UpdateVdFamilyMemberDto,
  ): Promise<VdFamilyMember> {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });
    const familyMember = await this.virtualDeviceService.updateFamilyMember(
      virtualDeviceId,
      familyMemberId,
      updateDto,
    );
    if (!familyMember)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_FAMILY_MEMBER_NOT_FOUND,
        message: `Virtual device family member with id ${familyMemberId} not found.`,
        details: [
          {
            field: "familyMemberId",
            message: `Virtual device family member with id ${familyMemberId} not found.`,
          },
        ],
      });
    return familyMember;
  }

  /**
   * Delete family member
   */
  @ApiOperation({ operationId: "deleteVdFamilyMember" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":virtualDeviceId/family-members/:familyMemberId")
  async deleteFamilyMember(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("familyMemberId") familyMemberId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    if (!virtualDevice)
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });
    return this.virtualDeviceService.deleteFamilyMember(
      virtualDeviceId,
      familyMemberId,
    );
  }

  /**
   * 绑定设备
   *
   * @param BindDeviceDto - 设备认证信息
   * @returns
   */
  @ApiBearerAuth()
  @ApiOperation({ operationId: "bindDevice" })
  @ApiCreatedResponse({
    description: "认证结果",
    type: DeviceAuth,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":virtualDeviceId/@bind")
  @LogRecord({
    type: DeviceLogType.VD_BINDING_CHANGED,
  })
  async bind(
    @Req() request: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() bindDto: BindDeviceDto,
    @Res() res: Response,
  ) {
    // 检查绑定
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found`,
        keyPattern: "virtualDeviceId",
        keyValue: { virtualDeviceId },
      });
    }

    const { signToken, unbind } = await this.virtualDeviceService.bindDevice(
      virtualDeviceId,
      bindDto.eid,
    );

    // 创建解绑日志
    if (unbind) {
      const roles = request.user.roles;
      const source: DeviceLogSource = roles.includes("biz:user")
        ? DeviceLogSource.USER
        : DeviceLogSource.SYSTEM;
      await this.deviceLogService.create({
        type: DeviceLogType.VD_BINDING_CHANGED,
        source,
        userId: request.user.subject,
        userIds: [unbind.uid],
        virtualDeviceIds: [unbind.id],
        gearIds: [unbind.gearId],
        characterIds: unbind.characterId ? [unbind.characterId] : [],
        chatTopicIds: unbind.chatTopicId ? [unbind.chatTopicId] : [],
        payload: JSON.stringify({
          virtualDeviceId: unbind.id,
          prevGearId: signToken.keyId,
          afterGearId: null,
        }),
      });
    }

    const deviceLogContext: Omit<
      CreateDeviceLogVdBindingChangedDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId, signToken.keyId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        prevGearId: null,
        afterGearId: signToken.keyId,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(signToken);
    return signToken;
  }

  /**
   * 解绑设备
   *
   * @param setupDto - 设备认证信息
   * @returns
   */
  @ApiBearerAuth()
  @ApiOperation({ operationId: "unbindDevice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":virtualDeviceId/@unbind")
  @LogRecord({
    type: DeviceLogType.VD_BINDING_CHANGED,
  })
  async unbind(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Res() res: Response,
  ) {
    // 检查绑定
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found`,
          },
        ],
      });
    }
    const gearResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: virtualDevice.gearId,
      },
    });
    const gear = gearResp.data;
    if (!gear) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear ${virtualDevice.gearId} not found which bind to the virtual device ${virtualDeviceId}`,
        details: [
          {
            field: "virtualDeviceId, gearId",
            message: `Gear ${virtualDevice.gearId} not found which bind to the virtual device ${virtualDeviceId}`,
          },
        ],
      });
    }

    // 在设备中移除用户信息
    await updateProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gear.id,
      },
      body: {
        bindTo: null,
      },
    });

    // 在虚拟设备中移除设备信息
    await this.virtualDeviceService.unbind(virtualDevice.id);

    const deviceLogContext: Omit<
      CreateDeviceLogVdBindingChangedDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: virtualDevice.characterId
        ? [virtualDevice.characterId]
        : [],
      chatTopicIds: virtualDevice.chatTopicId
        ? [virtualDevice.chatTopicId]
        : [],
      payload: {
        virtualDeviceId: virtualDevice.id,
        prevGearId: gear.id,
        afterGearId: null,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json();
  }

  /**
   * Find virtualDevice with character by device sn
   */
  @ApiOperation({ operationId: "getVirtualDeviceBySn" })
  @ApiOkResponse({
    description: "The virtualDevice with expected device sn",
    type: VirtualDeviceWithChar,
  })
  @Get("@bySn/:sn")
  async getVirtualDeviceBySn(@Param("sn") sn: string) {
    const virtualDevice = await this.virtualDeviceService.getByDeviceSn(sn);
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device with device sn ${sn} not found`,
        details: [
          {
            field: "sn",
            message: `Virtual device with device sn ${sn} not found`,
          },
        ],
      });
    }
    // characterId是可选字段
    const character = virtualDevice.characterId
      ? await this.characterService.get(virtualDevice.characterId)
      : undefined;

    return {
      ...virtualDevice.toJSON(),
      character,
    };
  }

  /**
   * Change virtualDevice chat mode
   */
  @ApiOperation({ operationId: "changeVirtualDeviceChatMode" })
  @ApiOkResponse({
    description: "The virtualDevice chat mode changed.",
    type: VirtualDevice,
  })
  @Post(":virtualDeviceId/@changeChatMode")
  @HttpCode(200)
  @LogRecord({ type: DeviceLogType.VD_CHANGE_CHAT_MODE })
  async changeChatMode(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() changeChatModeDto: ChangeVirtualDeviceChatModeDto,
    @Res() res: Response,
  ) {
    return this.handleChangeChatMode(virtualDeviceId, changeChatModeDto, res);
  }

  /**
   * Change virtualDevice chat type (deprecated, use changeChatMode instead)
   */
  @ApiOperation({
    operationId: "changeVirtualDeviceChatType",
    deprecated: true,
    description: "This endpoint is deprecated. Use changeChatMode instead."
  })
  @ApiOkResponse({
    description: "The virtualDevice chat type changed.",
    type: VirtualDevice,
  })
  @Post(":virtualDeviceId/@changeChatType")
  @HttpCode(200)
  @LogRecord({ type: DeviceLogType.VD_CHANGE_CHAT_MODE })
  async changeChatType(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() changeChatModeDto: ChangeVirtualDeviceChatModeDto,
    @Res() res: Response,
  ) {
    return this.handleChangeChatMode(virtualDeviceId, changeChatModeDto, res);
  }

  private async handleChangeChatMode(
    virtualDeviceId: string,
    changeChatModeDto: ChangeVirtualDeviceChatModeDto,
    res: Response,
  ) {
    const vdOrigin = await this.virtualDeviceService.get(virtualDeviceId);
    if (!vdOrigin) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found`,
          },
        ],
      });
    }

    // 更新虚拟设备的聊天类型
    const vdUpdated = await this.virtualDeviceService.changeChatMode(
      vdOrigin.id,
      changeChatModeDto,
    );

    const deviceLogContext: Omit<
      CreateDeviceLogVdChangedChatModeDto,
      "userId" | "source"
    > = {
      userIds: [vdUpdated.uid],
      virtualDeviceIds: [vdUpdated.id],
      gearIds: [vdUpdated.gearId],
      characterIds: [vdUpdated.characterId],
      chatTopicIds: [vdUpdated.chatTopicId, vdOrigin.chatTopicId],
      payload: {
        virtualDeviceId: vdUpdated.id,
        changeChatModeReq: changeChatModeDto,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(vdUpdated);

    return vdUpdated;
  }
}
