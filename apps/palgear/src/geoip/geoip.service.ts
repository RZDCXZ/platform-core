import * as fs from "fs";
import * as path from "path";

import { City, Reader, ReaderModel } from "@maxmind/geoip2-node";
import { Injectable, Logger, OnModuleInit } from "@nestjs/common";

@Injectable()
export class GeoipService implements OnModuleInit {
  private readonly logger = new Logger(GeoipService.name);
  private reader: ReaderModel | null = null;
  private readonly dbPath = path.join(
    __dirname,
    "../../data/GeoLite2-City.mmdb",
  );

  async onModuleInit() {
    await this.loadDatabase();
  }

  private async loadDatabase() {
    try {
      if (!fs.existsSync(this.dbPath)) {
        this.logger.warn(
          `GeoLite2-City.mmdb not found at ${this.dbPath}, timezone lookup will fallback to server timezone`,
        );
        return;
      }
      this.reader = await Reader.open(this.dbPath);
      this.logger.log("GeoLite2-City database loaded successfully");
    } catch (error) {
      this.logger.error("Failed to load GeoLite2-City database", error);
    }
  }

  /**
   * 获取服务器时区偏移（秒）
   */
  getServerTimezoneOffset(): number {
    return -new Date().getTimezoneOffset() * 60;
  }

  /**
   * 根据时区名称获取 UTC 偏移量（秒）
   * @param timezone 时区名称，如 "Asia/Shanghai"
   */
  private getTimezoneOffsetByName(timezone: string): number {
    try {
      const now = new Date();
      const utcDate = new Date(
        now.toLocaleString("en-US", { timeZone: "UTC" }),
      );
      const tzDate = new Date(
        now.toLocaleString("en-US", { timeZone: timezone }),
      );
      return Math.round((tzDate.getTime() - utcDate.getTime()) / 1000);
    } catch {
      return this.getServerTimezoneOffset();
    }
  }

  /**
   * 根据 IP 地址获取时区偏移量（秒）
   * @param ip 客户端 IP 地址
   * @returns UTC 偏移量（秒），如 +8 小时返回 28800
   */
  getTimezoneOffset(ip: string): number {
    if (!this.reader || !ip) {
      return this.getServerTimezoneOffset();
    }

    try {
      const response: City = this.reader.city(ip);
      const timezone = response.location?.timeZone;

      if (!timezone) {
        return this.getServerTimezoneOffset();
      }

      return this.getTimezoneOffsetByName(timezone);
    } catch {
      // IP 查询失败（如本地 IP、保留 IP 等），返回服务器时区
      return this.getServerTimezoneOffset();
    }
  }
}
