/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';
import { upsertPortalAppList } from 'cypress/support/seed';

describe('Portal App List Edit', () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split('@');

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithViewPermission: UserAndNamespace;
  let userWithEditPermission: UserAndNamespace;

  // 用户配置
  const testUserWithoutPermission = {
    nickname: `${nickname}-no-perm`,
    email: `${nickname}-no-perm@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-no-perm.${ns}`,
    roles: [],
  };

  const testUserWithViewPermission = {
    nickname: `${nickname}-view`,
    email: `${nickname}-view@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-view.${ns}`,
    roles: ['pt:hvv.pwc:view', 'pt:hvv.pwc:admin'],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-edit.${ns}`,
    roles: ['pt:hvv.pwc:view', 'pt:hvv.pwc:edit', 'pt:hvv.pwc:admin'],
  };

  // 初始应用数据
  const initialAppData = {
    items: [
      {
        icon: faker.image.avatarGitHub(),
        name: '初始应用',
        notes: '预置测试数据',
        appId: 'test-app-001',
        runParams: '/test-app',
        appPermId: 'hvv.testapp',
        showInList: true,
      },
    ],
  };

  before(() => {
    // 创建测试用户
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
    });
    cy.seedUser(testUserWithViewPermission).then((result) => {
      userWithViewPermission = result;
    });
    cy.seedUser(testUserWithEditPermission).then((result) => {
      userWithEditPermission = result;
    });

    // 插入初始数据
    cy.wrap(upsertPortalAppList(initialAppData));
  });

  context('权限验证', () => {
    it('无权限用户应重定向到403页面', () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit('/portal-website-config/app/edit');
      cy.url().should('include', '/403');
    });
  });

  context('编辑功能', () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit('/portal-website-config/app/edit');
    });

    it('应正确加载初始数据', () => {
      cy.get('[data-cy="app-name-input"]').should(
        'have.value',
        initialAppData.items[0].name,
      );
      cy.get('[data-cy="app-id-input"]').should(
        'have.value',
        initialAppData.items[0].appId,
      );
    });

    it('应验证必填字段', () => {
      // 清空名称字段
      cy.get('[data-cy="app-name-input"]').clear();
      cy.get('[data-cy="save-button"]').click();

      cy.get('[data-cy="error-message"]')
        .should('be.visible')
        .and('contain', '名称不能为空');
    });

    it('应支持添加新应用', () => {
      cy.get('[data-cy="add-button"]').click();
      cy.get('[data-cy="table-body"]').children().should('have.length', 2);
    });

    it('应成功提交更新', () => {
      const newAppName = '更新后的应用名称';

      // 修改应用名称
      cy.get('[data-cy="app-name-input"]').clear().type(newAppName);

      cy.get('[data-cy="save-button"]').click();
      cy.url().should('include', '/portal-website-config/app');

      // 验证更新是否成功
      // cy.get('[data-cy="app-name-input"]').should("have.value", newAppName);
      cy.get('[data-cy="table-body"]')
        .children()
        .first()
        .within(() => {
          cy.get('[data-cy="app-name"]').should('contain', newAppName);
        });
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
