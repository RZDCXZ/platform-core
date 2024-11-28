import { CoreAPIClient } from '@haivivi/aiot-sdk-ts';
import { Controller, Get, Inject, Param, Query, Res } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { DeviceService } from 'src/device';
import { ListDeviceLogQuery } from 'src/device-log/dto/list-device-log.dto';
import { ListPaymentQuery } from 'src/payment/dto/list-payment.dto';
import { UserService } from 'src/user';
import { VirtualDeviceService } from 'src/virtual-device';

import { DeviceLogService } from './../device-log/device-log.service';
import { PaymentService } from './../payment/payment.service';
import {
  ListCustomerComplaintDeviceLog,
  ListCustomerComplaintDeviceLogQuery,
} from './dto/customer-complaint-device-log.dto';
import {
  GetCustomerComplaintDevice,
  ListCustomerComplaintDevice,
  ListCustomerComplaintDeviceQuery,
} from './dto/customer-complaint-device.dto';
import {
  ListCustomerComplaintPayment,
  ListCustomerComplaintPaymentQuery,
} from './dto/customer-complaint-payment.dto';
import { GetCustomerComplaintUser } from './dto/customer-complaint-user.dto';

@ApiTags('customer-complaint')
@ApiBearerAuth()
@Controller('customer-complaint')
export class CustomerComplaintController {
  constructor(
    private readonly deviceLogService: DeviceLogService,
    private readonly deviceService: DeviceService,
    private readonly userService: UserService,
    private readonly paymentService: PaymentService,
    private readonly virtualDeviceService: VirtualDeviceService,
    @Inject('AIOT_CLIENT') private readonly aiotClient: CoreAPIClient,
  ) {}

  /**
   * list devices
   * @param query
   * @param res
   */
  @ApiOperation({ operationId: 'listCustomerComplaintDevices' })
  @ApiOkResponse({
    description: 'List of customer complaint devices',
    type: [ListCustomerComplaintDevice],
  })
  @Get('devices')
  async listDevices(
    @Query() query: ListCustomerComplaintDeviceQuery,
    @Res() res: Response,
  ) {
    const { list, count } = await this.deviceService.list(query);

    const data: ListCustomerComplaintDevice[] = list.map((device) => ({
      id: device.id,
      sn: device.sn,
    }));

    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * get device
   * @param deviceId
   */
  @ApiOperation({ operationId: 'getCustomerComplaintDevice' })
  @ApiOkResponse({
    description: 'Get customer complaint device',
    type: GetCustomerComplaintDevice,
  })
  @Get('devices/:deviceSn')
  async getDevice(@Param('deviceSn') deviceSn: string) {
    const palDevice = await this.deviceService.getBySn(deviceSn);

    return {
      id: palDevice.id,
      sn: palDevice.sn,
      sku: palDevice.sku,
      name: palDevice.name,
      mfr: palDevice.mfr,
      seller: palDevice.seller,
      status: palDevice.status,
      statUpdDesc: palDevice.statUpdDesc,
      lastSeenAt: palDevice.lastSeenAt,
      createAt: palDevice.createAt,
      updateAt: palDevice.updateAt,
    };
  }

  /**
   *  list device logs
   * @param deviceId
   * @param query
   * @param res
   */
  @ApiOperation({ operationId: 'listCustomerComplaintDeviceLogs' })
  @ApiOkResponse({
    description: 'List of customer complaint device logs',
    type: [ListCustomerComplaintDeviceLog],
  })
  @Get('devices/:sn/logs')
  async listDeviceLogs(
    @Param('sn') sn: string,
    @Query() query: ListCustomerComplaintDeviceLogQuery,
    @Res() res: Response,
  ) {
    // 根据 device sn 查询 virtual device 里的 gear id
    const vd = await this.virtualDeviceService.getByDeviceSn(sn);

    const listQuery: ListDeviceLogQuery = {
      gearIds: [vd?.gearId],
      ...query,
    };

    const count = await this.deviceLogService.count(listQuery);
    const list = await this.deviceLogService.list(listQuery);

    const data: ListCustomerComplaintDeviceLog[] = list.map((log) => ({
      id: log.id,
      type: log.type,
      createAt: log.createAt,
    }));

    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * get device id user
   * @param deviceId
   */
  @ApiOperation({ operationId: 'getCustomerComplaintUser' })
  @ApiOkResponse({
    description: 'Get customer complaint user',
    type: GetCustomerComplaintUser,
  })
  @Get('devices/:sn/user')
  async getDeviceUser(@Param('sn') sn: string) {
    // 根据 device sn 查询 virtual device 里的 device id
    const vd = await this.virtualDeviceService.getByDeviceSn(sn);
    if (!vd) {
      return null;
    }

    const uid = vd.uid;
    const user = await this.userService.get(uid);
    return {
      id: user.id,
      nickname: user.nickname,
      language: user.language,
      lastSeenAt: user.lastSeenAt,
      phone: user.phone,
    };
  }

  /**
   * list payments
   * @param deviceId
   * @param query
   * @param res
   */
  @ApiOperation({ operationId: 'listCustomerComplaintPayments' })
  @ApiOkResponse({
    description: 'List of customer complaint payments',
    type: [ListCustomerComplaintPayment],
  })
  @Get('devices/:sn/payments')
  async listPayments(
    @Param('sn') sn: string,
    @Query() query: ListCustomerComplaintPaymentQuery,
    @Res() res: Response,
  ) {
    // 根据 device sn 查询 virtual device 里的 device id
    const vd = await this.virtualDeviceService.getByDeviceSn(sn);

    const listQuery: ListPaymentQuery = {
      uid: vd?.uid,
      ...query,
    };

    const count = await this.paymentService.count(listQuery);
    const list = await this.paymentService.list(listQuery);

    const data = list.map((payment) => {
      const plan = payment.order
        ? payment.order.plan
        : payment.subscription?.plan;

      return {
        id: payment.id,
        planId: payment.planId,
        amount: payment.amount,
        channel: payment.channel,
        purchaseAt: payment.purchaseAt,
        data: payment.data,
        planName: plan.name,
        planPeriod: plan.period,
      };
    });

    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }
}
