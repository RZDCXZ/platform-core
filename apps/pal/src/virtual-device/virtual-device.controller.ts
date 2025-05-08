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

import { CharacterService } from "src/character";
import { ChatTopicService } from "src/chat-topic";
import { errCodes } from "src/common";
import { settings } from "src/config";
import { DeviceAuth } from "src/device-auth/entities/device-auth.entity";
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { LogRecord, LogRecordAction } from "src/lib/log";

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
import { VirtualDeviceService } from "./virtual-device.service";

import type { Response } from "express";

@ApiTags("virtual-devices")
@ApiBearerAuth()
@Controller("virtual-devices")
@UseInterceptors(DeviceLogInterceptor)
export class VirtualDeviceController {
  constructor(
    private virtualDeviceService: VirtualDeviceService,
    private characterService: CharacterService,
    private chatTopicService: ChatTopicService,
  ) {}

  /**
   * Create virtualDevice
   */
  @ApiOperation({ operationId: "createVirtualDevice" })
  @ApiCreatedResponse({
    description: "The virtualDevice has been successfully created.",
    type: VirtualDevice,
  })
  @Post()
  @LogRecord({ type: DeviceLogType.VD_CREATED })
  create(@Body() createDto: CreateVirtualDeviceDto) {
    return this.virtualDeviceService.create(createDto);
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
   * Find virtualDevice by id
   */
  @ApiOperation({ operationId: "getVirtualDevice" })
  @ApiOkResponse({
    description: "The virtualDevice with expected id.",
    type: VirtualDevice,
  })
  @Get(":virtualDeviceId")
  async get(@Param("virtualDeviceId") virtualDeviceId: string) {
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
  async delete(@Param("virtualDeviceId") virtualDeviceId: string) {
    await this.virtualDeviceService.delete(virtualDeviceId);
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
    action: LogRecordAction.BIND,
  })
  async bind(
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

    const data = await this.virtualDeviceService.bindDevice(
      virtualDeviceId,
      bindDto.eid,
    );
    res.set({ "after-gear-id": data.keyId }).json(data);

    return data;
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
    action: LogRecordAction.UNBIND,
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
        projectKeyOrId: settings.aiot.project.key,
        gearId: virtualDevice.gearId,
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
        projectKeyOrId: settings.aiot.project.key,
        gearId: gear.id,
      },
      body: {
        bindTo: null,
      },
    });

    // 在虚拟设备中移除设备信息
    await this.virtualDeviceService.unbind(virtualDevice.id);

    res.set({ "pre-gear-id": gear.id }).json();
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
}
