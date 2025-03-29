import fs from 'fs';
import os from 'os';
import path from 'path';

import {
  getErpSyncRecord,
  Store,
  updateErpSyncRecord,
  Warehouse,
} from '@haivivi/portal-sdk-ts-fetch';
import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { JobResult } from 'src/common/job-result';
import { settings } from 'src/config';
import { ACTION_ERP_SYNC, JOB_ERP_SYNC } from 'src/config/constants';
import {
  downloadFile,
  excelStreamingReader,
} from 'src/lib/excel/streaming-reader';
import { mutiload } from 'src/lib/s3';

import { DeviceService } from './device.service';
import { InBoundData, OutboundData } from './dto/sync-erp.dto';
import { DeviceStatus, DeviceStockStatus } from './entities/device.entity';

type ErpSyncValidateResult = {
  data: OutboundData | InBoundData;
  error?: string;
  isValid: boolean;
};

@Processor(JOB_ERP_SYNC)
export class ErpSyncProcessor {
  constructor(private readonly deviceService: DeviceService) {}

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
    const sn = originRow['SN码'];
    const warehouseName = originRow['仓库'];
    const businessType = originRow['业务类型'];
    const salesOrderNo = originRow['原始单号'];
    const storeName = originRow['店铺'];

    let error = '';
    if (!sn) {
      error = `格式错误：缺少SN码`;
    }
    let data: OutboundData | InBoundData;
    if (businessType === '销售出库') {
      const store = stores.find((v) => v.name === storeName);
      if (!store) {
        error = `未配置：店铺[${storeName}]未配置`;
      } else if (!salesOrderNo) {
        error = `格式错误：缺少原始订单号`;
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
    } else if (['委外入库', '采购入库', '退货入库'].includes(businessType)) {
      const warehouse = warehouses.find((v) => v.name === warehouseName);
      if (!warehouse) {
        error = `未配置：仓库[${warehouseName}]未配置`;
      } else {
        data = {
          sn,
          status:
            warehouse.type === 'AFTER_SALE'
              ? DeviceStatus.RETURNED
              : DeviceStatus.WAITING,
          stockStateStatus: DeviceStockStatus.IN_STOCK,
        };
      }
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
    fs.appendFileSync(filePath, lines.join(os.EOL), {
      encoding: 'utf-8',
    });
    fs.appendFileSync(filePath, os.EOL, {
      encoding: 'utf-8',
    });
  }

  @Process(ACTION_ERP_SYNC)
  async handleErpSync(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: 'ok',
    };
    const erpSyncRecordId = job.data;

    if (!fs.existsSync(settings.erpSyncTmp)) {
      fs.mkdirSync(settings.erpSyncTmp);
    }
    const filePath = path.join(
      settings.erpSyncTmp,
      `${erpSyncRecordId}_input.xlsx`,
    );
    const logPath = path.join(settings.erpSyncTmp, `${erpSyncRecordId}.log`);
    let total = 0;
    // 跳过条数
    let skipCount = 0;
    // 处理条数 = total - skipCount
    let processCount = 0;
    // 成功条数 = processCount - failCount
    let successCount = 0;
    // 失败条数
    let failCount = 0;
    try {
      const erpSyncRecordRes = await getErpSyncRecord({
        path: { recordId: erpSyncRecordId },
      });
      const {
        input,
        status,
        partner: { syncConfigWdtWeiWaiXuLie },
      } = erpSyncRecordRes.data;
      if (status === 'SUCCESS') {
        return;
      }
      job.log(`job started: ${erpSyncRecordId}`);
      await updateErpSyncRecord({
        path: {
          recordId: erpSyncRecordId,
        },
        body: {
          status: 'SYNCING',
        },
      });
      const { warehouse, store } = syncConfigWdtWeiWaiXuLie;
      //下载并读取文件
      await downloadFile(input, filePath);

      // 第一次读取excel时，对于每个sn获取最后一次操作的行号
      const validSnRowNumberMap = new Map();
      await excelStreamingReader(filePath, ['SN码'], async (rows) => {
        for (const row of rows) {
          validSnRowNumberMap.set(row['SN码'], row.rowNumber);
        }
        total += rows.length;
      });

      this.appendMultipleLines(logPath, [`开始解析文件${input}`]);
      await excelStreamingReader(
        filePath,
        ['SN码', '仓库', '业务类型', '原始单号', '店铺'],
        async (rows) => {
          const logs: string[] = [];
          const batch: (OutboundData | InBoundData)[] = [];
          for (const row of rows) {
            const sn = row['SN码'];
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
                  `line ${row.rowNumber}: ${'outboundType' in data ? '销售状态一致，库存状态一致，零售单号一致' : `销售状态修改为 ${data.status}, 库存状态修改为 IN_STOCK`}`,
                );
                successCount++;
              } else {
                logs.push(`line ${row.rowNumber}: ${error}`);
                failCount++;
              }
              processCount++;
            }
          }
          await this.deviceService.bulkCreate(batch);
          this.appendMultipleLines(logPath, logs);
        },
      );
      job.log(
        `erp sync end ${erpSyncRecordId}, total: ${total}, skip: ${skipCount}, process: ${processCount}, success: ${successCount}, fail: ${failCount}`,
      );

      const objName = `erp_sync_logs/${erpSyncRecordId}.log`;
      const res = await mutiload({
        objName,
        file: fs.createReadStream(logPath),
        originalname: `${erpSyncRecordId}.log`,
      });

      const { url: logUrl } = res;

      await updateErpSyncRecord({
        path: {
          recordId: erpSyncRecordId,
        },
        body: {
          status: failCount ? 'FAILED' : 'SUCCESS',
          result: {
            total,
            success: successCount,
            failed: failCount,
          },
          log: logUrl,
        },
      });
    } catch (error) {
      job.log(`erp sync error: ${error}`);
      result.success = false;
      result.message = (error as any).message;
      this.appendMultipleLines(logPath, [`同步异常：${error}`]);
      const objName = `erp_sync_logs/${erpSyncRecordId}.log`;
      const res = await mutiload({
        objName,
        file: fs.createReadStream(logPath),
        originalname: `${erpSyncRecordId}.log`,
      });

      const { url: logUrl } = res;
      await updateErpSyncRecord({
        path: {
          recordId: erpSyncRecordId,
        },
        body: {
          status: 'FAILED',
          result: {
            total,
            success: successCount,
            failed: failCount,
          },
          log: logUrl,
        },
      });
    } finally {
      fs.existsSync(filePath) && fs.unlinkSync(filePath);
      fs.existsSync(logPath) && fs.unlinkSync(logPath);
    }
    return result;
  }
}
