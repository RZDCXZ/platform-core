const { NestFactory } = require('@nestjs/core');

const { AppModule } = require('../dist/app.module');
const { DataAggScheduleService } = require('../dist/data-agg');
// const { DataAggregationService } = require('../dist/data-aggregation');
const { SubscriptionService } = require('../dist/subscription');

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });

  const dataAggScheduleService = app.get(DataAggScheduleService);
  // const dataAggregationService = app.get(DataAggregationService);
  const subscriptionService = app.get(SubscriptionService);

  await dataAggScheduleService.pushHourlyAggregationTasks();

  // await dataAggregationService.pushHourlyCharAggTasks();

  await subscriptionService.pullPendingRenewSubscriptions();

  await app.close();
}

bootstrap();
