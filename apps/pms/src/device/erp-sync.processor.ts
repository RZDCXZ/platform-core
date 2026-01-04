import fs from "fs";
import path from "path";

import { UpdateERPSyncRecordDto } from "@haivivi/portal-sdk-ts-fetch";
import { Process, Processor } from "@nestjs/bull";
import { Job } from "bull";

import { JobResult } from "src/common/job-result";
import { settings } from "src/config";
import { ACTION_ERP_SYNC, JOB_ERP_SYNC } from "src/config/constants";

import { DeviceScheduleService } from "./device.schedule.service";

@Processor(JOB_ERP_SYNC)
export class ErpSyncProcessor {
  constructor(private readonly deviceScheduleService: DeviceScheduleService) {}

  @Process(ACTION_ERP_SYNC)
  async handleErpSync(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: "ok",
    };
    const erpSyncRecordId = job.data;
    const localInputFilePath = path.join(
      settings.erpSyncTmp,
      `${erpSyncRecordId}_input.xlsx`,
    );
    const localLogPath = path.join(
      settings.erpSyncTmp,
      `${erpSyncRecordId}.log`,
    );
    let total = 0;
    let successCount = 0;
    let failCount = 0;
    try {
      // 获取同步记录并检查数据
      job.log("checkErpSyncRecord started");
      const erpSyncRecord =
        await this.deviceScheduleService.checkErpSyncRecord(erpSyncRecordId);
      job.log("checkErpSyncRecord finished");

      // 创建临时文件的存放目录
      job.log("ensureTmpDir started");
      await this.deviceScheduleService.ensureTmpDir();
      job.log("ensureTmpDir finished");

      // 更新同步记录状态
      job.log("updateErpSyncRecordStatus started");
      await this.deviceScheduleService.updateErpSyncRecord(erpSyncRecordId, {
        status: "SYNCING",
      });
      job.log("updateErpSyncRecordStatus finished, status: SYNCING");

      // 下载文件
      job.log("downloadFile started");
      await this.deviceScheduleService.downloadFile(
        erpSyncRecord.input,
        localInputFilePath,
      );
      job.log(`downloadFile finished, filePath: ${localInputFilePath}`);

      // 读取文件获取有效的数据集
      job.log("getValidRowsData started");
      const getValidRowsDataRes =
        await this.deviceScheduleService.getValidRowsData(localInputFilePath);
      const { validSnRowNumberMap } = getValidRowsDataRes;
      total = getValidRowsDataRes.total;
      job.log(`getValidRowsData finished, total count: ${total}`);

      // 读取文件执行数据更新
      job.log("validateAndUpdateDevice started");

      const validateAndUpdateDeviceRes =
        await this.deviceScheduleService.validateAndUpdateDevice(
          localLogPath,
          erpSyncRecord.input,
          localInputFilePath,
          validSnRowNumberMap,
          erpSyncRecord.partner.syncConfigWdtWeiWaiXuLie.warehouse,
          erpSyncRecord.partner.syncConfigWdtWeiWaiXuLie.store,
        );
      const { skipCount, processCount } = validateAndUpdateDeviceRes;
      successCount = validateAndUpdateDeviceRes.successCount;
      failCount = validateAndUpdateDeviceRes.failCount;
      job.log(
        `validateAndUpdateDevice finished, skipCount: ${skipCount}, processCount: ${processCount}, successCount: ${successCount}, failCount: ${failCount}`,
      );

      // 上传日志文件
      job.log("uploadErpSyncLog started");
      const logUrl = await this.deviceScheduleService.uploadLogFile(
        erpSyncRecordId,
        localLogPath,
      );
      job.log(`uploadErpSyncLog finished, logUrl: ${logUrl}`);

      // 更新同步记录状态
      job.log("updateErpSyncRecord started");
      const updateDto: UpdateERPSyncRecordDto = {
        status: failCount ? "FAILED" : "SUCCESS",
        result: {
          total,
          success: successCount,
          failed: failCount,
        },
        log: logUrl,
      };
      await this.deviceScheduleService.updateErpSyncRecord(
        erpSyncRecordId,
        updateDto,
      );
      job.log(
        `updateErpSyncRecord finished, dto: ${JSON.stringify(updateDto)}`,
      );
    } catch (error) {
      job.log(`erp sync error: ${error}`);
      result.success = false;
      result.message = (error as any).message;
      this.deviceScheduleService.appendMultipleLines(localLogPath, [
        `同步异常：${error}`,
      ]);
      job.log("uploadLogFile started");
      const logUrl = await this.deviceScheduleService.uploadLogFile(
        erpSyncRecordId,
        localLogPath,
      );
      job.log("uploadLogFile finished");

      job.log("updateErpSyncRecord started");
      await this.deviceScheduleService.updateErpSyncRecord(erpSyncRecordId, {
        status: "FAILED",
        result: {
          total,
          success: successCount,
          failed: failCount,
        },
        log: logUrl,
      });
      job.log("updateErpSyncRecord finished");
    } finally {
      job.log("remove tmp file started");
      fs.existsSync(localInputFilePath) && fs.unlinkSync(localInputFilePath);
      job.log("remove tmp file finished");

      job.log("remove log file started");
      fs.existsSync(localLogPath) && fs.unlinkSync(localLogPath);
      job.log("remove log file finished");
    }
    return result;
  }
}
