import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtAuthGuard } from "src/auth";
import { settings } from "src/config";
import { deleteObject, getObjectMetadata } from "src/lib/s3";
import { UploaderModule } from "src/uploader";

import { mockUser } from "./factory/user";

xdescribe("uploader (e2e)", () => {
  let app: INestApplication;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-uploader-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongoUrl), AuthModule, UploaderModule],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    const userMocked = await mockUser(true);
    token = userMocked.token;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 上传文件至根目录
  it("save file to root dir", async () => {
    const uploadResp = await request(app.getHttpServer())
      .post("/upload-file")
      .attach("file", Buffer.from("fake file content"), "test.jpg")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "multipart/form-data")
      .set("Accept", "application/json")
      .expect(201);
    const fileUploaded = uploadResp.body;
    expect(fileUploaded).toBeDefined();
    expect(fileUploaded.name).toBeDefined();
    expect(fileUploaded.url).toBeDefined();
    expect(fileUploaded.name).toBe("test.jpg");

    const metaData = await getObjectMetadata(fileUploaded.url);
    expect(metaData.Metadata.originalname).toBe("test.jpg");

    await deleteObject(fileUploaded.url);
  });

  // 上传文件至指定目录
  it("save file to specified dir", async () => {
    const dir = "specified-dir/sub-dir";
    const uploadResp = await request(app.getHttpServer())
      .post("/upload-file")
      .field("dir", dir)
      .attach("file", Buffer.from("fake file content"), "test.jpg")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "multipart/form-data")
      .set("Accept", "application/json")
      .expect(201);
    const fileUploaded = uploadResp.body;
    expect(fileUploaded).toBeDefined();
    expect(fileUploaded.name).toBeDefined();
    expect(fileUploaded.url).toBeDefined();
    expect(fileUploaded.url).toContain(dir);
    expect(fileUploaded.name).toBe("test.jpg");

    const metaData = await getObjectMetadata(fileUploaded.url);
    expect(metaData.Metadata.originalname).toBe("test.jpg");
    await deleteObject(fileUploaded.url);
  });
});
