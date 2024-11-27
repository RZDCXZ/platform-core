import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { settings } from './config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: { exposedHeaders: ['Link', 'X-Total-Count'] },
  });
  app.setGlobalPrefix(settings.prefix);

  const config = new DocumentBuilder()
    .setTitle('Haivivi API Server')
    .setDescription('Haivivi API for mock data')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${settings.prefix}/openapi`, app, document);

  await app.listen(settings.port);
}
bootstrap();
