import { MiddlewareConsumer, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { AuthModule, JwtAuthGuard } from './auth';
import { RouteLoggerMiddleware } from './common/route-logger.middleware';
import { HelloController } from './hello.controller';
import { MocksModule } from './mocks/mocks.module';

@Module({
  imports: [MocksModule, AuthModule],
  controllers: [HelloController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RouteLoggerMiddleware).exclude('/hello').forRoutes('*');
  }
}
