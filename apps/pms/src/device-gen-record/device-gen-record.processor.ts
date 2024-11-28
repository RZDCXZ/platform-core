import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import Debug from 'debug';
import { nanoid } from 'nanoid';

import { DeviceMfrService } from 'src/device-mfr';
import { DeviceSellerService } from 'src/device-seller';
import { DeviceSeriesService } from 'src/device-series';
// eslint-disable-next-line import/order
import { DeviceService } from 'src/device/device.service';

import { DeviceGenRecordService } from './device-gen-record.service';
import { DeviceGenRecordStatus } from './entities/device-gen-record.entity';
import { BatchOptions, SerialNumber } from './utilities/sn';

const debug = Debug('pms:device-gen-record:processor');

@Processor('device-gen-record')
export class DeviceGenRecordProcessor {
  constructor(
    private readonly deviceGenRecordService: DeviceGenRecordService,
    private readonly deviceMfrService: DeviceMfrService,
    private readonly deviceSeriesService: DeviceSeriesService,
    private readonly deviceSellerService: DeviceSellerService,
    private readonly deviceService: DeviceService,
  ) {}

  @Process('batch-create-device')
  async handleCreateDevice(job: Job) {
    const recordId = job.data;
    const record = await this.deviceGenRecordService.get(recordId);
    debug('device gen record start: %s', record.id);

    try {
      const mfr = await this.deviceMfrService.get(record.mfr.id);
      const series = await this.deviceSeriesService.get(record.series.id);
      const seller = await this.deviceSellerService.get(record.seller.id);

      if (!mfr || !series || !seller) {
        record.status = DeviceGenRecordStatus.ERROR;
        await record.save();
        return;
      }

      const cfg: BatchOptions = {
        manufacturer: mfr.mfrNo,
        salesChannel: seller.sellerNo,
        model: series.seriesNo,
        year: Number(record.mfrWeek.slice(0, 4)),
        week: Number(record.mfrWeek.slice(4)),
      };

      const serials = SerialNumber.generate(cfg, record.quantity);

      for (let i = 0; i < serials.length; i++) {
        await this.deviceService.create({
          name: 'BubblePal',
          eid: nanoid(16),
          sn: serials[i].crockfordString,
          mfrId: mfr.id,
          mfrWeek: record.mfrWeek,
          sellerId: seller.id,
          sku: record.sku,
          genRecordId: record.id,
          seriesId: series.id,
          guaranteeDays: record.guaranteeDays,
        });
      }

      record.status = DeviceGenRecordStatus.DONE;
      debug('device gen record done: %s', record.id);
    } catch (error) {
      console.error(error);
      record.status = DeviceGenRecordStatus.ERROR;
      debug('device gen record error: %s', record.id);
    } finally {
      await record.save();
    }
  }
}
