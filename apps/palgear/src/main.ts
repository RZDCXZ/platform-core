import fs from "fs";

import { ValidationPipe } from "@nestjs/common";
import { HttpAdapterHost, NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AllExceptionsFilter } from "@repo/shared-module/common/all-exceptions.filter";
import { exceptionFactory } from "@repo/shared-module/common/exception-factory";
import { json } from "body-parser";
import compression from "compression";
import { SHA256 } from "crypto-js";
import basicAuth from "express-basic-auth";
import * as sourceMapSupport from "source-map-support";

import { settings } from "src/config";
import { MongoErrorsInterceptor } from "src/mongo";

import { AppModule } from "./app.module";

const openapiPath = "openapi.json";

async function bootstrap() {
  sourceMapSupport.install();

  // 添加未捕获的 Promise 异常处理
  process.on("unhandledRejection", (reason, promise) => {
    console.error("未处理的 Promise 异常:", promise, "原因:", reason);
  });

  // 添加未捕获的异常处理
  process.on("uncaughtException", (error) => {
    console.error("未捕获的异常:", error);
  });

  const app = await NestFactory.create(AppModule, {
    cors: { exposedHeaders: ["Link", "X-Total-Count"] },
    // 开启所有日志级别，保留原有日志配置
    logger: ["error", "warn", "log", "debug", "verbose"],
    // 放弃使用内置解析器
    bodyParser: false,
  });
  app.setGlobalPrefix(settings.prefix);

  app.use(
    `${settings.prefix}/openapi*`,
    basicAuth({
      challenge: true,
      users: {
        [settings.swagger.username]: settings.swagger.password,
      },
    }),
  );
  const config = new DocumentBuilder()
    .setTitle("Palgear API Server")
    .setDescription("Haivivi API for palgear service")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${settings.prefix}/openapi`, app, document);

  app.use(compression());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory,
    }),
  );

  app.use((req, res, next) => {
    if (req.path !== `${settings.prefix}/@refresh`) {
      // 其他接口用 body-parser
      return json({ limit: settings.json.limit })(req, res, next);
    } else {
      next();
    }
  });

  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));
  app.useGlobalInterceptors(new MongoErrorsInterceptor());

  await app.listen(settings.port);

  // write openapi.json
  if (process.env.NODE_ENV === "development") {
    const documentWithSha = {
      hash: SHA256(JSON.stringify(document, null, 2)).toString(),
      ...document,
    };
    fs.writeFileSync(openapiPath, JSON.stringify(documentWithSha, null, 2));
  }
}

bootstrap();
