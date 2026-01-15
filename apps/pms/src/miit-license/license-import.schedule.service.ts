import fs from "fs";
import { Readable, Stream } from "stream";

import {
  getLicenseImportRecord,
  LicenseImportRecord,
  updateLicenseImportRecord,
  UpdateLicenseImportRecordDto,
} from "@haivivi/portal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Model } from "mongoose";
import * as xlsx from "xlsx";

import { settings } from "src/config";
import { getObjectStream, headObject, mutiload } from "src/lib/s3";

import { CreateMIITLicenseDto } from "./dto/create-miit-license.dto";
import {
  MIITLicense,
  MIITLicenseDocument,
} from "./entities/miit-license.entity";

@Injectable()
export class LicenseImportScheduleService {
  constructor(
    @InjectModel(MIITLicense.name)
    private readonly miitLicenseModel: Model<MIITLicenseDocument>,
  ) {}

  /**
   * 检测LicenseImportRecord的input和status
   */
  async checkLicenseImportRecord(
    recordId: string,
  ): Promise<LicenseImportRecord> {
    const licenseImportRecordRes = await getLicenseImportRecord({
      path: { recordId },
    });
    const { input, status } = licenseImportRecordRes.data;

    // 检测文件是否存在
    const headResult = await headObject(input);
    if (!headResult) {
      throw new Error(`file: ${input} not exist`);
    }

    if (status === "SUCCESS" || status === "PROCESSING") {
      throw new Error(`licenseImportRecord status error: ${status}`);
    }

    return licenseImportRecordRes.data;
  }

  async ensureTmpDir() {
    if (!fs.existsSync(settings.licenseImportTmp)) {
      fs.mkdirSync(settings.licenseImportTmp, { recursive: true });
    }
    return settings.licenseImportTmp;
  }

  async updateLicenseImportRecord(
    recordId: string,
    data: UpdateLicenseImportRecordDto,
  ) {
    await updateLicenseImportRecord({
      path: { recordId },
      body: data,
    });
  }

  async validateAndCreateLicense(
    resultFilePath: string,
    file: string | Stream,
  ) {
    let successCount = 0;
    let failCount = 0;
    let total = 0;

    // 读取整个Excel文件
    const workbook = xlsx.readFile(file as string);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // 转换为JSON数组
    const allRows = xlsx.utils.sheet_to_json(worksheet, {
      header: 1,
    }) as any[][];
    const headers = allRows[0] as string[];
    const dataRows = allRows.slice(1);

    // 按列提取原始数据
    const imeiColumn: Array<{ imei: any; rowIndex: number }> = [];
    const licenseColumn: Array<{
      licenseNumber: any;
      model: any;
      rowIndex: number;
    }> = [];

    const imeiIndex = headers.indexOf("IMEI");
    const licenseIndex = headers.indexOf("入网许可证号");
    const modelIndex = headers.indexOf("设备型号（model）");

    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];

      // 提取IMEI
      const imeiStr = String(row[imeiIndex] ?? "").trim();
      if (imeiStr) {
        imeiColumn.push({ imei: imeiStr, rowIndex: i });
      }

      // 提取license+model
      const licenseNumberStr = String(row[licenseIndex] ?? "").trim();
      const modelStr = String(row[modelIndex] ?? "").trim();
      if (licenseNumberStr || modelStr) {
        licenseColumn.push({
          licenseNumber: licenseNumberStr,
          model: modelStr,
          rowIndex: i,
        });
      }
    }

    const validImeis: Array<{ imei: string; rowIndex: number }> = [];
    const validLicenses: Array<{
      licenseNumber: string;
      model: string;
      rowIndex: number;
    }> = [];
    const imeiFailures: Array<{ rowIndex: number; reason: string; imei: any }> =
      [];
    const licenseFailures: Array<{
      rowIndex: number;
      reason: string;
      licenseNumber: any;
      model: any;
    }> = [];

    const processedImeis = new Set<string>();
    const processedLicenseNumbers = new Set<string>();

    // 按顺序匹配并校验
    const batch: CreateMIITLicenseDto[] = [];
    const successResults: Array<{
      imei: string;
      licenseNumber: string;
      model: string;
    }> = [];

    let i = 0,
      j = 0;
    while (i < imeiColumn.length && j < licenseColumn.length) {
      const imeiItem = imeiColumn[i];
      const licenseItem = licenseColumn[j];

      // 校验IMEI
      const imeiStr = String(imeiItem.imei).trim();
      let imeiValid = true;

      // 检查IMEI是否在系统中已存在
      const existingByImei = await this.miitLicenseModel
        .findOne({ imei: imeiStr })
        .exec();
      if (existingByImei) {
        imeiFailures.push({
          rowIndex: imeiItem.rowIndex,
          reason: "失败，IMEI重复",
          imei: imeiItem.imei,
        });
        imeiValid = false;
      }

      // 检查当前批次中是否重复
      if (imeiValid && processedImeis.has(imeiStr)) {
        imeiFailures.push({
          rowIndex: imeiItem.rowIndex,
          reason: "失败，IMEI重复",
          imei: imeiItem.imei,
        });
        imeiValid = false;
      }

      // 校验license
      const licenseStr = String(licenseItem.licenseNumber).trim();
      const modelStr = String(licenseItem.model).trim();
      let licenseValid = true;

      // 首先检查license是否有效
      if (!licenseStr || !modelStr) {
        const reason = !licenseStr
          ? "失败，入网许可证号不存在"
          : "失败，入网许可没有对应的model";
        licenseFailures.push({
          rowIndex: licenseItem.rowIndex,
          reason: reason,
          licenseNumber: licenseItem.licenseNumber,
          model: licenseItem.model,
        });
        licenseValid = false;
      } else {
        // 检查系统中是否已存在相同的入网许可证号
        const existingByLicense = await this.miitLicenseModel
          .findOne({
            licenseNumber: licenseStr,
          })
          .exec();

        if (existingByLicense) {
          licenseFailures.push({
            rowIndex: licenseItem.rowIndex,
            reason: "失败，入网许可证号重复",
            licenseNumber: licenseItem.licenseNumber,
            model: licenseItem.model,
          });
          licenseValid = false;
        }

        // 检查当前批次中是否重复
        if (licenseValid && processedLicenseNumbers.has(licenseStr)) {
          licenseFailures.push({
            rowIndex: licenseItem.rowIndex,
            reason: "失败，入网许可证号重复",
            licenseNumber: licenseItem.licenseNumber,
            model: licenseItem.model,
          });
          licenseValid = false;
        }
      }

      // 如果都校验通过，匹配成功
      if (imeiValid && licenseValid) {
        processedImeis.add(imeiStr);
        processedLicenseNumbers.add(licenseStr);

        validImeis.push({ imei: imeiStr, rowIndex: imeiItem.rowIndex });
        validLicenses.push({
          licenseNumber: licenseStr,
          model: modelStr,
          rowIndex: licenseItem.rowIndex,
        });

        const data: CreateMIITLicenseDto = {
          imei: imeiStr,
          licenseNumber: licenseStr,
          model: modelStr,
        };

        batch.push(data);
        successResults.push({
          imei: imeiStr,
          licenseNumber: licenseStr,
          model: modelStr,
        });
        successCount++;

        i++;
        j++;
      } else if (!imeiValid && !licenseValid) {
        // 两者都无效，都跳过
        i++;
        j++;
      } else if (!imeiValid) {
        // IMEI无效，跳过IMEI
        i++;
      } else {
        // license无效，跳过license
        j++;
      }
    }

    // 处理剩余未匹配的IMEI数据
    for (let idx = i; idx < imeiColumn.length; idx++) {
      const imeiItem = imeiColumn[idx];
      const imeiStr = String(imeiItem.imei).trim();

      // 校验剩余的IMEI
      const existingByImei = await this.miitLicenseModel
        .findOne({ imei: imeiStr })
        .exec();
      if (existingByImei) {
        imeiFailures.push({
          rowIndex: imeiItem.rowIndex,
          reason: "失败，IMEI重复",
          imei: imeiItem.imei,
        });
      } else if (processedImeis.has(imeiStr)) {
        imeiFailures.push({
          rowIndex: imeiItem.rowIndex,
          reason: "失败，IMEI重复",
          imei: imeiItem.imei,
        });
      } else {
        imeiFailures.push({
          rowIndex: imeiItem.rowIndex,
          reason: "失败，无其它入网许可可用来进行匹配",
          imei: imeiItem.imei,
        });
      }
    }

    // 处理剩余未匹配的license数据
    for (let idx = j; idx < licenseColumn.length; idx++) {
      const licenseItem = licenseColumn[idx];
      const licenseStr = String(licenseItem.licenseNumber).trim();

      // 校验剩余的license
      const existingByLicense = await this.miitLicenseModel
        .findOne({
          licenseNumber: licenseStr,
        })
        .exec();

      if (existingByLicense) {
        licenseFailures.push({
          rowIndex: licenseItem.rowIndex,
          reason: "失败，入网许可证号重复",
          licenseNumber: licenseItem.licenseNumber,
          model: licenseItem.model,
        });
      } else if (processedLicenseNumbers.has(licenseStr)) {
        licenseFailures.push({
          rowIndex: licenseItem.rowIndex,
          reason: "失败，入网许可证号重复",
          licenseNumber: licenseItem.licenseNumber,
          model: licenseItem.model,
        });
      } else {
        licenseFailures.push({
          rowIndex: licenseItem.rowIndex,
          reason: "失败，无其它IMEI可用来进行匹配",
          licenseNumber: licenseItem.licenseNumber,
          model: licenseItem.model,
        });
      }
    }

    // 批量插入成功的数据
    let insertSuccess = true;
    if (batch.length > 0) {
      try {
        await this.miitLicenseModel.insertMany(batch);
      } catch (error) {
        insertSuccess = false;
        successCount = 0;
      }
    }

    // 生成结果数据
    const resultRows: any[] = [];
    const resultHeaders = [
      "IMEI",
      "入网许可证号",
      "设备型号（model）",
      "状态",
      "TAC 码",
    ];
    resultRows.push(resultHeaders);

    // 添加成功匹配的结果
    if (insertSuccess) {
      for (const result of successResults) {
        const tac = result.imei.substring(0, 8);
        resultRows.push([
          result.imei,
          result.licenseNumber,
          result.model,
          "成功",
          tac,
        ]);
      }
      failCount = imeiFailures.length + licenseFailures.length;
    } else {
      // 如果插入失败，将所有成功记录改为失败
      for (const result of successResults) {
        resultRows.push([
          result.imei,
          result.licenseNumber,
          result.model,
          "失败，系统错误",
          "",
        ]);
      }
      successCount = 0;
      failCount =
        imeiFailures.length + licenseFailures.length + successResults.length;
    }

    // 添加IMEI校验失败的结果
    for (const failure of imeiFailures) {
      resultRows.push([failure.imei, "", "", failure.reason, ""]);
    }

    // 添加license校验失败的结果
    for (const failure of licenseFailures) {
      resultRows.push([
        "",
        failure.licenseNumber,
        failure.model,
        failure.reason,
        "",
      ]);
    }

    total = resultRows.length - 1; // 减去表头行

    // 生成结果Excel文件
    const resultWorkbook = xlsx.utils.book_new();
    const resultWorksheet = xlsx.utils.aoa_to_sheet(resultRows);
    xlsx.utils.book_append_sheet(resultWorkbook, resultWorksheet, "导入结果");
    xlsx.writeFile(resultWorkbook, resultFilePath);

    return {
      successCount,
      failCount,
      total,
    };
  }

  async uploadResultFile(
    recordId: string,
    resultPath: string,
  ): Promise<string> {
    const objName = `${uploadPaths.licenseImport.log(recordId)}/import-result.xlsx`;
    const { url } = await mutiload({
      objName,
      file: fs.createReadStream(resultPath),
      originalname: `${recordId}.xlsx`,
    });
    return url;
  }

  async uploadErrorLog(
    recordId: string,
    errorFilePath: string,
  ): Promise<string> {
    const objName = `${settings.licenseImportRecordLogDir}/license-import/error-${recordId}.txt`;
    const { url } = await mutiload({
      objName,
      file: fs.createReadStream(errorFilePath),
      originalname: `${recordId}.txt`,
    });
    return url;
  }

  async downloadFile(url: string, filePath: string) {
    const writer = fs.createWriteStream(filePath);
    const stream = (await getObjectStream(url)) as Readable;
    stream.pipe(writer);
    return new Promise<void>((resolve, reject) => {
      writer.on("finish", () => resolve());
      writer.on("error", reject);
      stream.on("error", reject);
    });
  }
}
