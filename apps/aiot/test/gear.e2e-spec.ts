import { faker } from '@faker-js/faker';
import {
  createNamespace,
  createUser,
  getNamespace,
  User,
  Namespace,
  CreateUserDto,
  login,
  deleteUser,
} from '@haivivi-platform/auth-sdk-ts/src';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { GearService } from 'src/gear';
import { MongoErrorsInterceptor } from 'src/mongo';
import { CreateProjectDto, ProjectService } from 'src/project';

import { AppModule } from '../src/app.module';

const ns = 'pal';

const mockProject = (key = 'key'): CreateProjectDto => ({
  name: faker.lorem.words(),
  key,
});

describe('Gear crud (e2e)', () => {
  let app: INestApplication;
  let gearService: GearService;
  let projectService: ProjectService;
  let token: string;
  let user: User;
  let namespace: Namespace;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/gear-e2e';

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(uri), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalInterceptors(new MongoErrorsInterceptor());
    await app.init();

    gearService = moduleFixture.get<GearService>(GearService);
    projectService = moduleFixture.get<ProjectService>(ProjectService);

    try {
      namespace = (
        await getNamespace({
          path: { namespaceIdOrNs: ns },
        })
      )?.data;
    } catch (error) {}

    if (!namespace) {
      namespace = (
        await createNamespace({
          body: {
            name: 'pal',
            key: ns,
          },
        })
      )?.data;
    }

    const mockUser: CreateUserDto = {
      username: faker.internet.userName(),
      password: 'Hai12345',
      roles: ['sys:root'],
      ns,
    };
    const userResp = await createUser({ body: mockUser });
    user = userResp.data;
    const loginResp = await login({
      body: {
        login: mockUser.username,
        password: mockUser.password,
        scope: ns,
      },
    });
    token = loginResp.data.token;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
    } catch (error) {
      console.error(error);
    }
    await app.close();
    await mongod.stop();
  });

  it(`Create gear sign token(Guard)`, async () => {
    const project = await projectService.create(user.id, {
      ...mockProject(),
    });

    const gear = await gearService.create(project.id, user.id, {
      eid: faker.lorem.words(),
      sn: faker.lorem.words(),
    });

    // bindTo 不存在时，返回 412
    await request(app.getHttpServer())
      .post(`/projects/${project.key}/gears/${gear.id}/@sign-token`)
      .set('Authorization', `Bearer ${token}`)
      .expect(412);

    // 绑定用户
    await gearService.update(gear.id, { bindTo: user.id });
    const resp = await request(app.getHttpServer())
      .post(`/projects/${project.key}/gears/${gear.id}/@sign-token`)
      .set('Authorization', `Bearer ${token}`)
      .expect(201);

    expect(resp.body.keyId).toEqual(gear.id);
    expect(resp.body).toHaveProperty('key');
    expect(resp.body).toHaveProperty('token');
    expect(resp.body).toHaveProperty('expiryUnixSec');
  });

  it(`Get gear state`, async () => {
    const project = await projectService.create(user.id, {
      ...mockProject(),
    });
    const gear = await gearService.create(project.id, user.id, {
      eid: faker.lorem.words(),
      sn: faker.lorem.words(),
    });
    const time = new Date().getTime();
    const state = 'ready';
    await gearService.saveGearState(gear.id, {
      v: 1,
      t: time,
      s: state,
      ut: time,
    });
    const resp = await request(app.getHttpServer())
      .get(`/projects/${project.key}/gears/${gear.id}/state`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    expect(resp.body?.state?.time).toEqual(time);
    expect(resp.body?.state?.state).toEqual(state);
  });
});
