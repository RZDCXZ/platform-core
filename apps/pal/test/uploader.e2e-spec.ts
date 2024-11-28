import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { deleteObject, getObjectMetadata } from 'src/lib/s3';

import { mockUser } from './factory/user';

describe('uploader (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(uri), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();

    authClient = moduleFixture.get('AUTH_CLIENT');

    const userMocked = await mockUser(authClient, true);
    token = userMocked.token;
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  // 上传文件至根目录
  it(`save file to root dir`, async () => {
    const uploadResp = await request(app.getHttpServer())
      .post(`/upload-file`)
      .attach('file', Buffer.from('fake file content'), 'test.jpg')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'multipart/form-data')
      .set('Accept', 'application/json')
      .expect(201);
    const fileUploaded = uploadResp.body;
    expect(fileUploaded).toBeDefined();
    expect(fileUploaded.name).toBeDefined();
    expect(fileUploaded.url).toBeDefined();
    expect(fileUploaded.name).toBe('test.jpg');

    const metaData = await getObjectMetadata(fileUploaded.url);
    expect(metaData.Metadata.originalname).toBe('test.jpg');

    await deleteObject(fileUploaded.url);
  });

  // 上传文件至指定目录
  it(`save file to specified dir`, async () => {
    const dir = 'specified-dir/sub-dir';
    const uploadResp = await request(app.getHttpServer())
      .post(`/upload-file`)
      .field('dir', dir)
      .attach('file', Buffer.from('fake file content'), 'test.jpg')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'multipart/form-data')
      .set('Accept', 'application/json')
      .expect(201);
    const fileUploaded = uploadResp.body;
    expect(fileUploaded).toBeDefined();
    expect(fileUploaded.name).toBeDefined();
    expect(fileUploaded.url).toBeDefined();
    expect(fileUploaded.url).toContain(dir);
    expect(fileUploaded.name).toBe('test.jpg');

    const metaData = await getObjectMetadata(fileUploaded.url);
    expect(metaData.Metadata.originalname).toBe('test.jpg');
    await deleteObject(fileUploaded.url);
  });
});
