import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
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

  // 工具函数：将完整 URL 转为相对路径
  function toRelativePath(url) {
    try {
      return new URL(url).pathname.replace(settings.prefix, "");
    } catch {
      return url;
    }
  }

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

  describe("TUS upload", () => {
    // TUS 创建上传会话
    it("should create TUS upload session", async () => {
      const metadata = {
        filename: "test-tus.jpg",
        filetype: "image/jpeg",
      };

      const response = await request(app.getHttpServer())
        .post("/upload-file")
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .set("Upload-Length", "1000")
        .set(
          "Upload-Metadata",
          Object.entries(metadata)
            .map(
              ([key, value]) =>
                `${key} ${Buffer.from(value).toString("base64")}`,
            )
            .join(","),
        )
        .expect(201);

      expect(response.headers.location).toBeDefined();
      expect(response.headers["tus-resumable"]).toBe("1.0.0");
    });

    // TUS 分块上传
    it("should upload file chunks via TUS", async () => {
      const fileContent = Buffer.from("test file content for TUS upload");
      const metadata = {
        filename: "test-tus-chunk.txt",
        filetype: "text/plain",
      };

      // 创建上传会话
      const createResponse = await request(app.getHttpServer())
        .post("/upload-file")
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .set("Upload-Length", fileContent.length.toString())
        .set(
          "Upload-Metadata",
          Object.entries(metadata)
            .map(
              ([key, value]) =>
                `${key} ${Buffer.from(value).toString("base64")}`,
            )
            .join(","),
        )
        .expect(201);

      const uploadUrl = createResponse.headers.location;
      expect(uploadUrl).toBeDefined();

      // 上传数据块
      await request(app.getHttpServer())
        .patch(toRelativePath(uploadUrl))
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .set("Upload-Offset", "0")
        .set("Content-Type", "application/offset+octet-stream")
        .send(fileContent)
        .expect(200);
    });

    // TUS 获取上传状态
    it("should get upload status via HEAD", async () => {
      const fileContent = Buffer.from("test content");
      const metadata = {
        filename: "test-status.txt",
        filetype: "text/plain",
      };

      // 创建上传会话
      const createResponse = await request(app.getHttpServer())
        .post("/upload-file")
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .set("Upload-Length", fileContent.length.toString())
        .set(
          "Upload-Metadata",
          Object.entries(metadata)
            .map(
              ([key, value]) =>
                `${key} ${Buffer.from(value).toString("base64")}`,
            )
            .join(","),
        )
        .expect(201);

      const uploadUrl = createResponse.headers.location;

      // 检查上传状态
      const statusResponse = await request(app.getHttpServer())
        .head(toRelativePath(uploadUrl))
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .expect(200);

      expect(statusResponse.headers["upload-offset"]).toBe("0");
      expect(statusResponse.headers["upload-length"]).toBe(
        fileContent.length.toString(),
      );
    });

    // TUS 错误处理 - 缺少文件名
    it("should reject upload without filename metadata", async () => {
      const metadata = {
        filetype: "image/jpeg",
        // filename 故意缺失
      };

      await request(app.getHttpServer())
        .post("/upload-file")
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .set("Upload-Length", "1000")
        .set(
          "Upload-Metadata",
          Object.entries(metadata)
            .map(
              ([key, value]) =>
                `${key} ${Buffer.from(value).toString("base64")}`,
            )
            .join(","),
        )
        .expect(400);
    });

    // TUS 删除上传
    it("should delete TUS upload", async () => {
      const metadata = {
        filename: "test-delete.jpg",
        filetype: "image/jpeg",
      };

      // 创建上传会话
      const createResponse = await request(app.getHttpServer())
        .post("/upload-file")
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .set("Upload-Length", "1000")
        .set(
          "Upload-Metadata",
          Object.entries(metadata)
            .map(
              ([key, value]) =>
                `${key} ${Buffer.from(value).toString("base64")}`,
            )
            .join(","),
        )
        .expect(201);

      const uploadUrl = createResponse.headers.location;

      // 删除上传
      await request(app.getHttpServer())
        .delete(toRelativePath(uploadUrl))
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .expect(204);

      // 验证上传已删除
      await request(app.getHttpServer())
        .head(toRelativePath(uploadUrl))
        .set("Authorization", `Bearer ${token}`)
        .set("Tus-Resumable", "1.0.0")
        .expect(404);
    });
  });
});
