import { DynamicModule, Global, Module } from "@nestjs/common";

import { LoggerService } from "./logger.service";

export const LOGGER_CONFIG = Symbol("LOGGER_CONFIG");
@Global()
@Module({
  providers: [
    {
      provide: LoggerService,
      useFactory: (config: string) => new LoggerService(config),
      inject: [LOGGER_CONFIG],
    },
  ],
  exports: [LoggerService],
})
export class LoggerModule {
  static forRoot(option: { config: string }): DynamicModule {
    return {
      module: LoggerModule,
      providers: [
        {
          provide: LOGGER_CONFIG,
          useValue: option.config,
        },
      ],
      exports: [LOGGER_CONFIG],
      global: true,
    };
  }
}
