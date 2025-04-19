/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';
import {
  upsertPortalAd,
  upsertPortalAppList,
  upsertPortalBaseInfo,
} from 'cypress/support/seed';

describe('Portal Base Info View', () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split('@');

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithViewPermission: UserAndNamespace;
  let userWithEditPermission: UserAndNamespace;

  // 没有权限的用户
  const testUserWithoutPermission = {
    nickname: `${nickname}-no-perm`,
    email: `${nickname}-no-perm@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-no-perm.${ns}`,
    roles: [],
  };

  // 有view权限的用户
  const testUserWithViewPermission = {
    nickname: `${nickname}-view`,
    email: `${nickname}-view@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-view.${ns}`,
    roles: ['pt:hvv.pwc:view'],
  };

  // 有edit权限的用户
  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-edit.${ns}`,
    roles: ['pt:hvv.pwc:edit', 'pt:hvv.pwc:view', 'pt:hvv.pwc:admin'],
  };

  const portalAppConfig = {
    items: [
      {
        icon: faker.image.avatarGitHub(),
        name: 'Portal设置',
        notes: '系统设置',
        appId: 'portal-website-config',
        appPermId: 'hvv.pwc',
        runParams: '/portal-website-config',
        showInList: true,
      },
    ],
  };

  const portalBaseInfo = {
    logo: faker.image.avatarGitHub(),
    contactNum: faker.phone.number(),
    welcomeMessage: faker.word.words({ count: { min: 5, max: 10 } }),
  };

  const portalAd = {
    images: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () =>
      faker.image.avatarGitHub(),
    ),
  };

  // 创建测试需要用到的用户和相关应用
  before(() => {
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
      cy.log(`Test user created: ${result.user.email}`);
    });
    cy.seedUser(testUserWithViewPermission).then((result) => {
      userWithViewPermission = result;
      cy.log(`Test user created: ${result.user.email}`);
    });
    cy.seedUser(testUserWithEditPermission).then((result) => {
      userWithEditPermission = result;
      cy.log(`Test user created: ${result.user.email}`);
    });
    // 创建Portal设置应用
    cy.wrap(upsertPortalBaseInfo(portalBaseInfo));
    cy.wrap(upsertPortalAd(portalAd));
    cy.wrap(upsertPortalAppList(portalAppConfig));
  });

  context('无权限用户', () => {
    beforeEach(() => {
      // 每个测试用例前都确保使用正确的用户登录
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
    });

    it('无权限用户应显示默认信息', () => {
      cy.visit('/');

      cy.get('[data-cy="app-list-card"]').should('not.exist');
      cy.visit('/portal-website-config/base-info');

      // 验证实际配置
      cy.get('[data-cy="base-info-logo"]')
        .should('have.attr', 'src')
        .and('include', '_next/static/media/logo');
      cy.get('[data-cy="base-info-contact"]').should('contain', '--');
      cy.get('[data-cy="base-info-welcome"]').should('contain', '--');
    });
  });

  context('有view权限用户', () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithViewPermission.email,
        testUserWithViewPermission.password,
        testUserWithViewPermission.ns,
      );
    });

    it('有权限用户应显示Portal设置入口', () => {
      cy.visit('/');
      cy.get('[data-cy="app-list-card"]')
        .should('exist')
        .and('contain', 'Portal设置');
    });

    it('没有编辑权限不展示编辑按钮', () => {
      cy.visit('/portal-website-config/base-info');
      cy.get('[data-cy="base-info-edit-btn"]').should('not.exist');
    });
  });

  context('有edit权限用户', () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
    });

    it('有edit权限用户应展示编辑按钮', () => {
      cy.visit('/portal-website-config/base-info');
      cy.get('[data-cy="base-info-edit-btn"]').should('exist');
    });

    it('更新基础信息', () => {
      const baseInfo = {
        logo: faker.image.avatarGitHub(),
        contactNum: faker.phone.number(),
        welcomeMessage: faker.lorem.sentence(),
      };

      cy.wrap(upsertPortalBaseInfo(baseInfo));

      cy.visit('/portal-website-config/base-info');

      cy.get('[data-cy="base-info-logo"]')
        .should('have.attr', 'src')
        .and('not.include', '_next/static/media/logo');

      cy.get('[data-cy="base-info-contact"]').should(
        'contain',
        baseInfo.contactNum,
      );

      cy.get('[data-cy="base-info-welcome"]').should(
        'contain',
        baseInfo.welcomeMessage,
      );
    });
  });

  after(() => {
    // 删除测试用户
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
