import { Process, Processor } from "@nestjs/bull";
import { Job } from "bull";
import { nanoid } from "nanoid";

import { JobResult } from "src/common/job-result";
import {
  ACTION_DEVICE_GEN_RECORD,
  JOB_DEVICE_GEN_RECORD,
} from "src/config/constants";
import { DeviceMfrService } from "src/device-mfr";
import { DeviceSellerService } from "src/device-seller";
import { DeviceSeriesService } from "src/device-series";
// eslint-disable-next-line import/order
import { DeviceService } from "src/device/device.service";

import { DeviceGenRecordService } from "./device-gen-record.service";
import { DeviceGenRecordStatus } from "./entities/device-gen-record.entity";
import { BatchOptions, SerialNumber } from "./utilities/sn";

@Processor(JOB_DEVICE_GEN_RECORD)
export class DeviceGenRecordProcessor {
  constructor(
    private readonly deviceGenRecordService: DeviceGenRecordService,
    private readonly deviceMfrService: DeviceMfrService,
    private readonly deviceSeriesService: DeviceSeriesService,
    private readonly deviceSellerService: DeviceSellerService,
    private readonly deviceService: DeviceService,
  ) {}

  @Process(ACTION_DEVICE_GEN_RECORD)
  async handleCreateDevice(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: "ok",
    };
    const recordId = job.data;
    const record = await this.deviceGenRecordService.get(recordId);

    job.log(`job started: ${record.id}`);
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
          name: "BubblePal",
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
      job.log(`job finished: ${record.id}`);
    } catch (error) {
      console.error(error);
      record.status = DeviceGenRecordStatus.ERROR;
      job.log(`job failed: ${record.id}`);
      result.success = false;
      result.message = (error as any).message;
    } finally {
      await record.save();
    }
    return result;
  }
}
