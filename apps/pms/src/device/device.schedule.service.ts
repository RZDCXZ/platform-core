import fs from "fs";
import os from "os";
import path from "path";
import { Readable, Stream } from "stream";

import {
  ERPSyncRecord,
  getErpSyncRecord,
  Store,
  updateErpSyncRecord,
  UpdateERPSyncRecordDto,
  Warehouse,
} from "@haivivi/portal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import {
  uploadPaths
} from "@repo/shared-module/common/upload-paths.config";
import { excelStreamingReader } from "@repo/ts-utils/excel";
import dayjs from "dayjs";

import { settings } from "src/config";
import { getObjectStream, headObject, mutiload } from "src/lib/s3";

import { DeviceService } from "./device.service";
import { InBoundData, OutboundData } from "./dto/sync-erp.dto";
import { DeviceStatus, DeviceStockStatus } from "./entities/device.entity";

type ErpSyncValidateResult = {
  data: OutboundData | InBoundData;
  error?: string;
  isValid: boolean;
};

@Injectable()
export class DeviceScheduleService {
  constructor(private readonly deviceService: DeviceService) {}

  /**
   * 检测ERPSyncRecord的input, status和partner配置
   * @param recordId
   * @returns ERPSyncRecord
   */
  async checkErpSyncRecord(recordId: string): Promise<ERPSyncRecord> {
    const erpSyncRecordRes = await getErpSyncRecord({
      path: { recordId },
    });
    const { input, status, partner } = erpSyncRecordRes.data;
    // 检测文件是否存在
    const headResult = await headObject(input);
    if (!headResult) {
      throw new Error(`file: ${input} not exist`);
    }

    if (status === "SUCCESS" || status === "SYNCING") {
      throw new Error(`erpSyncRecord status error: ${status}`);
    }

    // 检测配置是否存在
    const { syncConfigWdtWeiWaiXuLie } = partner;
    if (!syncConfigWdtWeiWaiXuLie) {
      throw new Error("syncConfigWdtWeiWaiXuLie not exist");
    }

    const { warehouse, store } = syncConfigWdtWeiWaiXuLie;
    if (!warehouse) {
      throw new Error("warehouse not exist");
    }

    if (!store) {
      throw new Error("store not exist");
    }

    return erpSyncRecordRes.data;
  }

  async ensureTmpDir() {
    if (!fs.existsSync(settings.erpSyncTmp)) {
      fs.mkdirSync(settings.erpSyncTmp);
    }
    return settings.erpSyncTmp;
  }

  async updateErpSyncRecord(recordId: string, data: UpdateERPSyncRecordDto) {
    await updateErpSyncRecord({
      path: { recordId },
      body: data,
    });
  }

  // 获取有效行数据
  async getValidRowsData(
    file: string | Stream,
  ): Promise<{ total: number; validSnRowNumberMap: Map<string, number> }> {
    let total = 0;
    const validSnRowNumberMap = new Map<
      string,
      { time: string | number; rowNumber: number }
    >();
    await excelStreamingReader(file, ["SN码", "时间"], async (rows) => {
      for (const row of rows) {
        const sn = row["SN码"];
        const time = row["时间"];
        if (!validSnRowNumberMap.has(sn)) {
          validSnRowNumberMap.set(sn, {
            time,
            rowNumber: row.rowNumber,
          });
        } else {
          const currentData = validSnRowNumberMap.get(sn);
          // 时间的类型为string时使用dayjs进行比较
          if (
            typeof time === "string" &&
            typeof currentData.time === "string" &&
            dayjs(time).diff(currentData.time) > 0
          ) {
            validSnRowNumberMap.set(sn, {
              time,
              rowNumber: row.rowNumber,
            });
          }

          // 时间的类型为number时直接比较大小
          if (
            typeof time === "number" &&
            typeof currentData.time === "number" &&
            time > currentData.time
          ) {
            validSnRowNumberMap.set(sn, {
              time,
              rowNumber: row.rowNumber,
            });
          }
        }
      }
      total += rows.length;
    });
    return {
      total,
      validSnRowNumberMap: new Map(
        Array.from(validSnRowNumberMap, ([k, v]) => [k, v.rowNumber]),
      ),
    };
  }

  /**
   * 校验入库文件内容
   * @param originRow 文件原始行数据
   * @returns ErpSyncValidateResult 校验结果
   */
  private validateErpSyncRow(
    originRow: any,
    warehouses: Warehouse[],
    stores: Store[],
  ): ErpSyncValidateResult {
    const sn = originRow["SN码"];
    const warehouseName = originRow["仓库"];
    const businessType = originRow["业务类型"];
    const salesOrderNo = String(originRow["原始单号"] ?? "")
      .split(/[,，]/)
      .map((no) => no.trim())
      .filter(Boolean);
    const storeName = originRow["店铺"];

    let error = "";
    if (!sn) {
      error = "格式错误：缺少SN码";
    }
    let data: OutboundData | InBoundData;
    if (businessType === "销售出库") {
      const store = stores.find((v) => v.name === storeName);
      if (!store) {
        error = `未配置：店铺[${storeName}]未配置`;
      } else if (!salesOrderNo || salesOrderNo.length === 0) {
        error = "格式错误：缺少原始订单号";
      } else {
        data = {
          sn,
          status: DeviceStatus.SHIPPED,
          stockStateStatus: DeviceStockStatus.STOCK_OUT,
          outboundType: store.outboundType,
          reseller: store.reseller,
          salesOrderNo,
        };
      }
    } else if (["委外入库", "采购入库", "退货入库"].includes(businessType)) {
      const warehouse = warehouses.find((v) => v.name === warehouseName);
      if (!warehouse) {
        error = `未配置：仓库[${warehouseName}]未配置`;
      } else {
        data = {
          sn,
          status:
            warehouse.type === "AFTER_SALE"
              ? DeviceStatus.RETURNED
              : DeviceStatus.WAITING,
          stockStateStatus: DeviceStockStatus.IN_STOCK,
        };
      }
    } else if (businessType === "委外出库") {
      data = {
        sn,
        status: DeviceStatus.DESTROYED,
        stockStateStatus: DeviceStockStatus.IN_STOCK,
      };
    } else {
      error = `格式错误：未知的业务类型[${businessType}]`;
    }

    const isValid = error ? false : true;
    return {
      error,
      data,
      isValid,
    };
  }

  appendMultipleLines(filePath: string, lines: string[]) {
    // 确保目录存在
    if (!fs.existsSync(path.dirname(filePath))) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
    }
    fs.appendFileSync(filePath, lines.join(os.EOL), {
      encoding: "utf-8",
    });
    fs.appendFileSync(filePath, os.EOL, {
      encoding: "utf-8",
    });
  }

  async validateAndUpdateDevice(
    logPath: string,
    input: string,
    file: string | Stream,
    validSnRowNumberMap: Map<string, number>,
    warehouse: Warehouse[],
    store: Store[],
  ) {
    // 跳过条数
    let skipCount = 0;
    // 处理条数 = total - skipCount
    let processCount = 0;
    // 成功条数 = processCount - failCount
    let successCount = 0;
    // 失败条数
    let failCount = 0;
    this.appendMultipleLines(logPath, [`开始解析文件${input}`]);
    await excelStreamingReader(
      file,
      ["SN码", "仓库", "业务类型", "原始单号", "店铺"],
      async (rows) => {
        const logs: string[] = [];
        const batch: (OutboundData | InBoundData)[] = [];
        for (const row of rows) {
          const sn = row["SN码"];
          if (!sn) {
            logs.push(`line ${row.rowNumber}: 跳过：SN为空，跳过此行`);
            skipCount++;
          } else {
            const validSnRowNumber = validSnRowNumberMap.get(sn);
            // 不是有效的sn数据，跳过
            if (validSnRowNumber !== row.rowNumber) {
              logs.push(
                `line ${row.rowNumber}: 跳过：${sn} 存在更新数据，跳过此行`,
              );
              skipCount++;
            } else {
              const { isValid, error, data } = this.validateErpSyncRow(
                row,
                warehouse,
                store,
              );
              if (isValid) {
                batch.push(data);
                logs.push(
                  `line ${row.rowNumber}: ${"outboundType" in data ? "销售状态一致，库存状态一致，零售单号一致" : `销售状态修改为 ${data.status}, 库存状态修改为 IN_STOCK`}`,
                );
                successCount++;
              } else {
                logs.push(`line ${row.rowNumber}: ${error}`);
                failCount++;
              }
              processCount++;
            }
          }
        }
        await this.deviceService.bulkCreate(batch);
        this.appendMultipleLines(logPath, logs);
      },
    );
    return {
      skipCount,
      processCount,
      successCount,
      failCount,
    };
  }

  async uploadLogFile(recordId: string, logPath: string): Promise<string> {
    const objName = `${uploadPaths.erpSync.log(recordId)}/sync-result.log`;
    const { url } = await mutiload({
      objName,
      file: fs.createReadStream(logPath),
      originalname: "sync-result.log",
    });
    return url;
  }

  async downloadFile(url: string, filePath: string) {
    const writer = fs.createWriteStream(filePath);
    const stream = (await getObjectStream(url)) as Readable;
    stream.pipe(writer);
    return new Promise((resolve, reject) => {
      stream.on("end", resolve);
      stream.on("error", reject);
    });
  }
}
