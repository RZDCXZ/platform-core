import fs from "fs";
import path from "path";

import { UpdateLicenseImportRecordDto } from "@haivivi/portal-sdk-ts-fetch";
import { Process, Processor } from "@nestjs/bull";
import { Job } from "bull";

import { JobResult } from "src/common/job-result";
import { settings } from "src/config";
import {
  ACTION_LICENSE_IMPORT,
  JOB_LICENSE_IMPORT,
} from "src/config/constants";

import { LicenseImportScheduleService } from "./license-import.schedule.service";

@Processor(JOB_LICENSE_IMPORT)
export class LicenseImportProcessor {
  constructor(
    private readonly licenseImportScheduleService: LicenseImportScheduleService,
  ) {}

  @Process(ACTION_LICENSE_IMPORT)
  async handleLicenseImport(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: "ok",
    };
    const licenseImportRecordId = job.data;
    const localInputFilePath = path.join(
      settings.licenseImportTmp,
      `${licenseImportRecordId}_input.xlsx`,
    );
    const localResultPath = path.join(
      settings.licenseImportTmp,
      `${licenseImportRecordId}_result.xlsx`,
    );
    const total = 0;
    const successCount = 0;
    const failCount = 0;
    let errorPath: string | null = null;

    try {
      // 获取导入记录并检查数据
      job.log("checkLicenseImportRecord started");
      const licenseImportRecord =
        await this.licenseImportScheduleService.checkLicenseImportRecord(
          licenseImportRecordId,
        );
      job.log("checkLicenseImportRecord finished");

      // 创建临时文件的存放目录
      job.log("ensureTmpDir started");
      await this.licenseImportScheduleService.ensureTmpDir();
      job.log("ensureTmpDir finished");

      // 更新导入记录状态
      job.log("updateLicenseImportRecordStatus started");
      await this.licenseImportScheduleService.updateLicenseImportRecord(
        licenseImportRecordId,
        {
          status: "PROCESSING",
        },
      );
      job.log("updateLicenseImportRecordStatus finished, status: PROCESSING");

      // 下载文件
      job.log("downloadFile started");
      await this.licenseImportScheduleService.downloadFile(
        licenseImportRecord.input,
        localInputFilePath,
      );
      job.log(`downloadFile finished, filePath: ${localInputFilePath}`);

      // 读取文件执行数据导入
      job.log("validateAndCreateLicense started");
      const validateAndCreateLicenseRes =
        await this.licenseImportScheduleService.validateAndCreateLicense(
          localResultPath,
          localInputFilePath,
        );
      const { successCount, failCount, total } = validateAndCreateLicenseRes;
      job.log(
        `validateAndCreateLicense finished, total: ${total}, successCount: ${successCount}, failCount: ${failCount}`,
      );

      // 上传结果文件
      job.log("uploadResultFile started");
      const resultUrl =
        await this.licenseImportScheduleService.uploadResultFile(
          licenseImportRecordId,
          localResultPath,
        );
      job.log(`uploadResultFile finished, resultUrl: ${resultUrl}`);

      // 更新导入记录状态
      job.log("updateLicenseImportRecord started");
      const updateDto: UpdateLicenseImportRecordDto = {
        status: successCount > 0 ? "SUCCESS" : "FAILED",
        result: {
          total,
          success: successCount,
          failed: failCount,
        },
        log: resultUrl,
      };
      await this.licenseImportScheduleService.updateLicenseImportRecord(
        licenseImportRecordId,
        updateDto,
      );
      job.log(
        `updateLicenseImportRecord finished, dto: ${JSON.stringify(updateDto)}`,
      );
    } catch (error) {
      job.log(`license import error: ${error}`);
      result.success = false;
      result.message = (error as any).message;

      // 收集详细的错误信息
      const errorDetails = {
        error: {
          message: (error as any).message,
          stack: (error as any).stack,
          name: (error as any).name,
        },
        context: {
          licenseImportRecordId,
          localInputFilePath,
          localResultPath,
          fileExists: fs.existsSync(localInputFilePath),
          fileSize: fs.existsSync(localInputFilePath)
            ? fs.statSync(localInputFilePath).size
            : 0,
        },
        timestamp: new Date().toISOString(),
      };

      // 将错误信息写入本地临时.txt文件并上传，保存地址到log
      try {
        await this.licenseImportScheduleService.ensureTmpDir();
        errorPath = path.join(
          settings.licenseImportTmp,
          `${licenseImportRecordId}_error.txt`,
        );
        fs.writeFileSync(
          errorPath,
          JSON.stringify(errorDetails, null, 2),
          {
            encoding: "utf8",
          },
        );

        job.log("uploadErrorLog started");
        const errorUrl =
          await this.licenseImportScheduleService.uploadErrorLog(
            licenseImportRecordId,
            errorPath,
          );
        job.log(`uploadErrorLog finished, errorUrl: ${errorUrl}`);

        job.log("updateLicenseImportRecord started");
        await this.licenseImportScheduleService.updateLicenseImportRecord(
          licenseImportRecordId,
          {
            status: "FAILED",
            result: {
              total,
              success: successCount,
              failed: failCount,
            },
            log: errorUrl,
          },
        );
        job.log("updateLicenseImportRecord finished");
      } catch (uploadErr) {
        // 如果上传失败，退化为直接写入字符串到log
        job.log(`uploadErrorLog failed: ${uploadErr}`);
        await this.licenseImportScheduleService.updateLicenseImportRecord(
          licenseImportRecordId,
          {
            status: "FAILED",
            result: {
              total,
              success: successCount,
              failed: failCount,
            },
            log: JSON.stringify(errorDetails, null, 2),
          },
        );
      }
    } finally {
      job.log("remove tmp file started");
      fs.existsSync(localInputFilePath) && fs.unlinkSync(localInputFilePath);
      job.log("remove tmp file finished");

      job.log("remove result file started");
      fs.existsSync(localResultPath) && fs.unlinkSync(localResultPath);
      job.log("remove result file finished");

      if (errorPath) {
        job.log("remove error file started");
        fs.existsSync(errorPath) && fs.unlinkSync(errorPath);
        job.log("remove error file finished");
      }
    }
    return result;
  }
}
