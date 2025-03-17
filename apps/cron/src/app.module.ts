import { ExpressAdapter } from '@bull-board/express';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { AuthClientModule } from './auth-client';
import { settings } from './config';
import { CronModule } from './cron/cron.module';
import { JobModule } from './job/job.module';
import { TaskModule } from './task/task.module';

@Module({
  imports: [
    BullModule.forRoot({
      connection: settings.redis,
    }),
    BullBoardModule.forRoot({
      route: '/queues',
      adapter: ExpressAdapter,
      middleware: (req, res, next) => {
        const auth = settings.accessCredentials;

        const b64auth = (req.headers.authorization || '').split(' ')[1] || '';
        const [username, password] = Buffer.from(b64auth, 'base64')
          .toString()
          .split(':');

        if (username === auth.user && password === auth.password) {
          return next();
        }

        res.set('WWW-Authenticate', 'Basic realm="401"');
        res.status(401).send('Authentication failed');
      },
    }),
    AuthClientModule,
    TaskModule,
    CronModule,
    JobModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
