import * as crypto from "crypto";

import { settings } from "src/config";

import {
  mutiload,
  deleteObject,
  getObjectMetadata,
  getObject,
  headObject,
  getObjectStream,
  getFileNameUUID,
} from "./index";

describe("S3 Service Integration Tests", () => {
  let uploadedFileUrl: string;

  beforeAll(() => {
    // 确保测试环境配置正确
    if (!process.env.OSS_ACCESS_KEY_ID || !process.env.OSS_ACCESS_KEY_SECRET) {
      console.warn("OSS credentials not set, using default settings");
    }
    // 检查是否有有效的OSS配置
    if (!settings.oss.accessKeyId || !settings.oss.accessKeySecret) {
      console.warn("OSS settings not properly configured");
    }
  });

  afterAll(async () => {
    // 清理测试数据
    if (uploadedFileUrl) {
      try {
        await deleteObject(uploadedFileUrl);
      } catch (error) {
        console.warn("Failed to clean up test file:", error);
      }
    }
  });

  describe("mutiload", () => {
    it("should upload a text file successfully", async () => {
      const testContent = `Test file content ${Date.now()}`;
      const fileName = `test_${getFileNameUUID()}.txt`;

      const result = await mutiload({
        objName: fileName,
        file: Buffer.from(testContent, "utf-8"),
        originalname: "test.txt",
      });

      expect(result.errCode).toBe(0);
      expect(result.url).toBeDefined();
      expect(result.name).toBe("test.txt");
      expect(result.url).toContain(fileName);

      uploadedFileUrl = result.url!;
    }, 30000);

    it("should handle upload with MD5", async () => {
      const testContent = "Test content for MD5";
      const fileName = `test_md5_${getFileNameUUID()}.txt`;
      // 使用真实的MD5计算
      const md5Hash = crypto.createHash("md5").update(testContent).digest("base64");

      const result = await mutiload({
        objName: fileName,
        file: Buffer.from(testContent, "utf-8"),
        originalname: "test-md5.txt",
        md5: md5Hash,
      });

      expect(result.errCode).toBe(0);
      expect(result.url).toBeDefined();

      // 验证文件真正上传成功 - 通过获取文件来验证
      const uploadedContent = await getObject(result.url!);
      expect(uploadedContent).toBeDefined();
      expect(uploadedContent!.toString("utf-8")).toBe(testContent);

      // 清理
      if (result.url) {
        await deleteObject(result.url);
      }
    }, 30000);
  });

  describe("headObject", () => {
    it("should get object metadata for uploaded file", async () => {
      console.log("Uploaded File URL:", uploadedFileUrl);
      expect(uploadedFileUrl).toBeDefined();

      const metadata = await headObject(uploadedFileUrl);

      expect(metadata).not.toBeNull();
      expect(metadata?.ContentLength).toBeDefined();
      expect(metadata?.LastModified).toBeDefined();
      expect(metadata?.ETag).toBeDefined();
    }, 15000);

    it("should return null for non-existent file", async () => {
      const nonExistentUrl = "https://example.com/bucket/non-existent-file.txt";

      const metadata = await headObject(nonExistentUrl);

      expect(metadata).toBeNull();
    }, 15000);
  });

  describe("getObjectMetadata", () => {
    it("should get object metadata for uploaded file", async () => {
      expect(uploadedFileUrl).toBeDefined();

      const metadata = await getObjectMetadata(uploadedFileUrl);

      expect(metadata).toBeDefined();
      expect(metadata!.ContentLength).toBeDefined();
      expect(metadata!.LastModified).toBeDefined();
      expect(metadata!.ETag).toBeDefined();
      if (metadata!.Metadata) {
        expect(metadata!.Metadata.originalname).toBe("test.txt");
      }
    }, 15000);
  });

  describe("getObject", () => {
    it("should download uploaded file content", async () => {
      uploadedFileUrl = "/bubblepal/device_logs/v1/v2_KDkr_gOOjd-jdC0d0dBIwA.jsonl";
      expect(uploadedFileUrl).toBeDefined();

      const content = await getObject(uploadedFileUrl);

      expect(content).toBeDefined();
      expect(content).toBeInstanceOf(Buffer);
      expect(content!.length).toBeGreaterThan(0);

      const textContent = content!.toString("utf-8");
      expect(textContent).toContain("Test file content");
    }, 15000);
  });

  describe("getObjectStream", () => {
    it("should get file stream for uploaded file", async () => {
      expect(uploadedFileUrl).toBeDefined();

      const stream = await getObjectStream(uploadedFileUrl);

      expect(stream).toBeDefined();

      // 读取流数据
      const chunks: Buffer[] = [];
      if (stream && typeof stream[Symbol.asyncIterator] === "function") {
        for await (const chunk of stream as any) {
          chunks.push(chunk);
        }

        const content = Buffer.concat(chunks);
        expect(content.length).toBeGreaterThan(0);
        expect(content.toString("utf-8")).toContain("Test file content");
      }
    }, 15000);
  });

  describe("deleteObject", () => {
    it("should delete uploaded file successfully", async () => {
      // 先上传一个用于删除的文件
      const testContent = "File to be deleted";
      const fileName = `test_delete_${getFileNameUUID()}.txt`;

      const uploadResult = await mutiload({
        objName: fileName,
        file: Buffer.from(testContent, "utf-8"),
        originalname: "delete-test.txt",
      });

      expect(uploadResult.errCode).toBe(0);
      expect(uploadResult.url).toBeDefined();

      // 确认文件存在
      const metadata = await headObject(uploadResult.url!);
      expect(metadata).not.toBeNull();

      // 删除文件
      await deleteObject(uploadResult.url!);

      // 确认文件已删除
      const metadataAfterDelete = await headObject(uploadResult.url!);
      expect(metadataAfterDelete).toBeNull();
    }, 30000);
  });
});
