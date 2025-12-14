import { ConsoleLogger, Injectable, Scope } from "@nestjs/common";

type LogLevel = "verbose" | "debug" | "log" | "warn" | "error";

/**
 * LoggerService 服务继承于 NestJS 的 ConsoleLogger
 * 未做过多其他的调整, 输出格式符合业务需求
 * 封装这个这个服务的目的有二:
 * 1. 可根据全局环境变量来决定日志是否打印
 * 2. 若将来需要接入日志处理系统, 相关业务代码可在此服务中组织
 */
@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService extends ConsoleLogger {
  private readonly levels: LogLevel[];

  constructor(config: string, context?: string) {
    super(context || "", { timestamp: true });
    this.levels = config.split(",") as LogLevel[];
  }

  private checkLevel(level: LogLevel): boolean {
    return this.levels.includes(level);
  }

  verbose(message: any): void {
    if (this.checkLevel("verbose")) {
      super.verbose(message, this.context);
    }
  }

  debug(message: any): void {
    if (this.checkLevel("debug")) {
      super.debug(message, this.context);
    }
  }

  log(message: any) {
    if (this.checkLevel("log")) {
      super.log(message, this.context);
    }
  }

  warn(message: any) {
    if (this.checkLevel("warn")) {
      super.warn(message, this.context);
    }
  }

  error(message: string, stack?: any): void {
    if (this.checkLevel("error")) {
      super.error(message, stack, this.context);
    }
  }
}
