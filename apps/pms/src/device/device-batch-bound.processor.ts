import { Process, Processor } from "@nestjs/bull";
import dayjs from "@repo/ts-utils/dayjs";
import { downloadAndParseExcel } from "@repo/ts-utils/excel";
import { lodash } from "@repo/ts-utils/lodash";
import { Job } from "bull";

import { JobResult } from "src/common/job-result";
import { settings } from "src/config";
import {
  ACTION_DEVICE_BATCH_INBOUND,
  ACTION_DEVICE_BATCH_OUTBOUND,
  JOB_DEVICE_BATCH_BOUND,
} from "src/config/constants";
import { DeviceService } from "src/device/device.service";
import { ResellerService } from "src/reseller";
import {
  StockTxnException,
  StockTxnExceptionCode,
  StockTxnService,
  StockTxnStatus,
} from "src/stock-txn";

import { OutboundDeviceDto } from "./dto/outbound-device.dto";
import { toOutboundTypeValue } from "./utilities/outbound-type";

type OutboundValidRow = OutboundDeviceDto & {
  sn: string;
};

type ResellerOutboundRow = {
  resellerId: string;
  lastOutboundQty: number;
};

type OutboundValidateResult = {
  exceptions: StockTxnException[];
  originRow: any;
  rowNumber: number;
  row?: OutboundValidRow;
  isValid: boolean;
};

type InboundValidateResult = {
  exceptions: StockTxnException[];
  originRow: any;
  rowNumber: number;
  row?: { sn: string };
  isValid: boolean;
};

@Processor(JOB_DEVICE_BATCH_BOUND)
export class DeviceBatchBoundProcessor {
  constructor(
    private readonly stockTxnService: StockTxnService,
    private readonly deviceService: DeviceService,
    private readonly resellerService: ResellerService,
  ) {}

  /**
   * 校验入库文件内容
   * @param originRow 文件原始行数据
   * @param rowNumber 行数
   * @returns InboundValidateResult 校验结果
   */
  private validateInboundRow(
    originRow: any,
    rowNumber: number,
  ): InboundValidateResult {
    const exceptions: StockTxnException[] = [];
    const sn = originRow["设备sn"];
    if (!sn) {
      exceptions.push({
        code: StockTxnExceptionCode.DEVICE_SN_MISS,
        rowNumber,
        rowData: JSON.stringify(originRow),
      });
    }
    const isValid = exceptions.length ? false : true;
    return {
      exceptions,
      originRow,
      rowNumber,
      isValid,
      row: isValid ? { sn } : undefined,
    };
  }

  /**
   * 执行入库操作
   * @param validResult 经校验合格的数据
   * @param stockTxnId 出入库记录ID
   * @returns StockTxnException  异常结果
   */
  private async handleDeviceInbound(
    validResult: InboundValidateResult,
    stockTxnId: string,
    notes: string,
  ): Promise<StockTxnException[]> {
    const { row, rowNumber, originRow } = validResult;
    const exceptions: StockTxnException[] = [];
    const deviceUpdated = await this.deviceService.inbound({
      key: "sn",
      keyValue: row.sn,
      stockTxnId,
      notes: notes,
    });

    if (!deviceUpdated) {
      exceptions.push({
        code: StockTxnExceptionCode.DEVICE_SN_NOT_FOUND,
        rowNumber,
        rowData: JSON.stringify(originRow),
      });
    }
    return exceptions;
  }

  @Process(ACTION_DEVICE_BATCH_INBOUND)
  async handleInboundBatch(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    const stockTxnId = job.data;
    job.log(`job started: ${stockTxnId}`);
    const stockTxn = await this.stockTxnService.update(stockTxnId, {
      status: StockTxnStatus.WORKING_INPROGRESS,
    });
    let exceptions: StockTxnException[] = [];
    let success = 0;
    let total = 0;
    try {
      //下载并读取文件
      const rows = await downloadAndParseExcel(stockTxn.fileRequest?.url);
      total = rows.length;
      if (!rows) {
        exceptions.push({
          code: StockTxnExceptionCode.FILE_PARSE_ERROR,
          message: stockTxn.fileRequest?.url,
        });
      } else {
        // 校验文件内容
        job.log("validate rows...");
        const validResults: InboundValidateResult[] = [];
        rows.map((row, index) => {
          const result = this.validateInboundRow(row, index + 2);
          if (result.isValid) {
            validResults.push(result);
          } else {
            exceptions = lodash.concat(exceptions, result.exceptions);
          }
        });

        // 更新设备入库状态
        await Promise.all(
          validResults.map(async (result) => {
            job.log(`result: ${JSON.stringify(result)} `);
            try {
              const inboundExceptions = await this.handleDeviceInbound(
                result,
                stockTxn.id,
                stockTxn.notes,
              );
              if (inboundExceptions.length > 0) {
                exceptions = lodash.concat(exceptions, inboundExceptions);
              } else {
                success++;
              }
            } catch (error) {
              console.error(error);
              exceptions.push({
                code: StockTxnExceptionCode.UNKNOWN_ERROR,
                rowNumber: result.rowNumber,
                rowData: JSON.stringify(result.originRow),
                message: JSON.stringify(error),
              });
            }
          }),
        );
      }
      job.log(`job finished: ${stockTxn.id}`);
    } catch (error) {
      result.success = false;
      result.message = (error as any).message;
      job.log(`device batch inbound error: ${stockTxn.id}`);
      console.error(error);
      exceptions.push({
        code: StockTxnExceptionCode.UNKNOWN_ERROR,
        message: JSON.stringify(error),
      });
    } finally {
      await this.stockTxnService.update(stockTxn.id, {
        total,
        success,
        exceptions,
        completeAt: dayjs().toDate(),
        status: StockTxnStatus.COMPLETED,
      });
    }
    return result;
  }

  /**
   * 更新经销商的最近出库记录
   * @param resellerId 经销商ID
   * @param lastOutboundQty 最近出库数量
   * @param stockTxnId 出入库记录ID
   * @returns
   */
  private async handleResellerOutbound(
    resellerId: string,
    lastOutboundQty: number,
    stockTxnId: string,
  ): Promise<StockTxnException[]> {
    const exceptions: StockTxnException[] = [];
    const lastOutboundAt = dayjs().toDate();
    const resellerUpdated = await this.resellerService.updateStock(resellerId, {
      lastOutboundAt,
      lastOutboundQty,
      lastOutboundTxnId: stockTxnId,
    });

    if (!resellerUpdated) {
      exceptions.push({
        code: StockTxnExceptionCode.RESELLER_NOT_FOUND,
        message: `Reseller: ${resellerId} not found`,
      });
    }
    return exceptions;
  }

  /**
   * 更新设备的出库状态
   * @param validResult 经校验合格的行数据
   * @param stockTxnId 出入库记录ID
   * @returns exceptions 异常信息
   */
  private async handleDeviceOutbound(
    validResult: OutboundValidateResult,
    stockTxnId: string,
    notes: string,
  ): Promise<StockTxnException[]> {
    const { row, rowNumber, originRow } = validResult;
    const exceptions: StockTxnException[] = [];
    const deviceUpdated = await this.deviceService.outbound({
      key: "sn",
      keyValue: row.sn,
      resellerId: row.resellerId || null,
      stockTxnId,
      outboundType: row.outboundType,
      notes: notes,
    });

    if (!deviceUpdated) {
      exceptions.push({
        code: StockTxnExceptionCode.DEVICE_SN_NOT_FOUND,
        rowNumber,
        rowData: JSON.stringify(originRow),
      });
    }
    return exceptions;
  }

  /**
   * 校验批量出库文件的行数据
   * @param originRow 原始数据
   * @param rowNumber 行数
   * @returns OutboundValidateResult 校验结果
   */
  private async validateOutboundRow(
    originRow: any,
    rowNumber: number,
  ): Promise<OutboundValidateResult> {
    const exceptions: StockTxnException[] = [];
    const sn = originRow["设备sn"];
    const outboundTypeText = originRow["类型"];
    const outboundType = toOutboundTypeValue(outboundTypeText);
    const resellerName = originRow["经销商"];
    const reseller = resellerName
      ? await this.resellerService.getByNameAndBu(
          resellerName,
          settings.init.bu,
        )
      : "";
    if (!sn) {
      exceptions.push({
        code: StockTxnExceptionCode.DEVICE_SN_MISS,
        rowNumber,
        rowData: JSON.stringify(originRow),
      });
    }
    if (!outboundTypeText) {
      exceptions.push({
        code: StockTxnExceptionCode.OUTBOUND_TYPE_MISS,
        rowNumber,
        rowData: JSON.stringify(originRow),
      });
    } else {
      if (!outboundType) {
        exceptions.push({
          code: StockTxnExceptionCode.OUTBOUND_TYPE_NOT_MATCH,
          rowNumber,
          rowData: JSON.stringify(originRow),
        });
      }
    }
    if (resellerName && !reseller) {
      exceptions.push({
        code: StockTxnExceptionCode.RESELLER_NOT_FOUND,
        rowNumber,
        rowData: JSON.stringify(originRow),
      });
    }
    const isValid = exceptions.length ? false : true;
    return {
      exceptions,
      originRow,
      rowNumber,
      isValid,
      row: isValid
        ? {
            sn,
            resellerId: reseller ? reseller.id : "",
            outboundType,
          }
        : undefined,
    };
  }

  @Process(ACTION_DEVICE_BATCH_OUTBOUND)
  async handleOutboundBatch(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    const stockTxnId = job.data;
    job.log(`job started: ${stockTxnId}`);
    const stockTxn = await this.stockTxnService.update(stockTxnId, {
      status: StockTxnStatus.WORKING_INPROGRESS,
    });
    let exceptions: StockTxnException[] = [];
    let success = 0;
    let total = 0;
    const resellerOutboundList: ResellerOutboundRow[] = [];
    try {
      const rows = await downloadAndParseExcel(stockTxn.fileRequest?.url);
      if (!rows) {
        exceptions.push({
          code: StockTxnExceptionCode.FILE_PARSE_ERROR,
          message: stockTxn.fileRequest?.url,
        });
      } else {
        total = rows.length;
        // 校验文件内容
        job.log("validate rows...");
        const validResults: OutboundValidateResult[] = [];
        await Promise.all(
          rows.map(async (row, index) => {
            const result = await this.validateOutboundRow(row, index + 2);
            if (result.isValid) {
              validResults.push(result);
            } else {
              exceptions = lodash.concat(exceptions, result.exceptions);
            }
          }),
        );

        // 更新设备的最近出库状态
        job.log("update devices...");
        await Promise.all(
          validResults.map(async (result) => {
            try {
              const outboundExceptions = await this.handleDeviceOutbound(
                result,
                stockTxn.id,
                stockTxn.notes,
              );
              if (outboundExceptions.length > 0) {
                exceptions = lodash.concat(exceptions, outboundExceptions);
              } else {
                success++;
              }
            } catch (error) {
              console.error(error);
              exceptions.push({
                code: StockTxnExceptionCode.UNKNOWN_ERROR,
                rowNumber: result.rowNumber,
                rowData: JSON.stringify(result.originRow),
                message: JSON.stringify(error),
              });
            }

            const resellerId = result.row?.resellerId;
            if (resellerId) {
              const resellerOutbound = resellerOutboundList.find(
                (item) => item.resellerId === resellerId,
              );
              if (resellerOutbound) {
                resellerOutbound.lastOutboundQty += 1;
              } else {
                resellerOutboundList.push({
                  resellerId,
                  lastOutboundQty: 1,
                });
              }
            }
          }),
        );

        // 更新经销商
        job.log("update resellers...");
        await Promise.all(
          resellerOutboundList.map(async ({ resellerId, lastOutboundQty }) => {
            try {
              const resellerExceptions = await this.handleResellerOutbound(
                resellerId,
                lastOutboundQty,
                stockTxnId,
              );
              if (resellerExceptions.length) {
                exceptions = lodash.concat(exceptions, resellerExceptions);
              }
            } catch (error) {
              console.error(error);
              exceptions.push({
                code: StockTxnExceptionCode.UNKNOWN_ERROR,
                message: JSON.stringify(error),
              });
            }
          }),
        );
      }
      job.log(`job finished: ${stockTxnId}`);
    } catch (error) {
      console.error(error);
      exceptions.push({
        code: StockTxnExceptionCode.UNKNOWN_ERROR,
        message: JSON.stringify(error),
      });
      result.success = false;
      result.message = (error as any).message;
      job.log(`job error: ${stockTxnId}`);
    } finally {
      await this.stockTxnService.update(stockTxn.id, {
        total,
        success,
        exceptions,
        completeAt: dayjs().toDate(),
        status: StockTxnStatus.COMPLETED,
      });
    }
    return result;
  }
}
