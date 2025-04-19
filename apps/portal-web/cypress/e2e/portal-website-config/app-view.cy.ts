/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';
import { upsertPortalAppList } from 'cypress/support/seed';

describe('Portal App List View', () => {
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
    roles: ['pt:hvv.pwc:edit', 'pt:hvv.pwc:view', 'pt:hvv.pwc:admin'],
  };

  // 应用测试数据
  const testAppData = {
    items: Array.from({ length: 3 }, () => ({
      icon: faker.image.avatarGitHub(),
      name: faker.commerce.productName(),
      notes: faker.commerce.productDescription(),
      appId: faker.string.uuid(),
      runParams: faker.internet.url(),
      appPermId: `app.${faker.string.alphanumeric(6)}`,
      showInList: true,
    })),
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

    // 插入应用配置
    cy.wrap(upsertPortalAppList(testAppData));
  });

  context('权限验证', () => {
    it('无权限用户应重定向到无权限页面', () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit('/portal-website-config/app');
      cy.url().should('include', '/403');
    });

    it('有view权限用户应显示页面但无编辑按钮', () => {
      cy.loginViaUi(
        testUserWithViewPermission.email,
        testUserWithViewPermission.password,
        testUserWithViewPermission.ns,
      );
      cy.visit('/portal-website-config/app');

      cy.get('[data-cy="app-edit-button"]').should('not.exist');
    });
  });

  context('应用列表展示', () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit('/portal-website-config/app');
    });

    it('应正确显示应用列表', () => {
      // 验证表格行数 应该有相应的子元素个数
      cy.get('[data-cy="table-body"]')
        .children()
        .should('have.length', testAppData.items.length);

      // 验证第一条数据
      const firstApp = testAppData.items[0];
      cy.get('[data-cy="table-body"]')
        .children()
        .first()
        .within(() => {
          cy.get('[data-cy="app-icon"]').should('have.attr', 'src');
          cy.get('[data-cy="app-name"]').should('contain', firstApp.name);
          cy.get('[data-cy="app-id"]').should('contain', firstApp.appId);
        });
    });

    it('应显示编辑按钮并可跳转', () => {
      cy.get('[data-cy="app-edit-button"]').should('exist').click();

      cy.url().should('include', '/portal-website-config/app');
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
