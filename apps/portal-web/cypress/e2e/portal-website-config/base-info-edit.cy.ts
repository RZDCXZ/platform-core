/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';
import { upsertPortalBaseInfo } from 'cypress/support/seed';

describe('Portal Base Info Edit', () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split('@');

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithEditPermission: UserAndNamespace;

  // 用户配置
  const testUserWithoutPermission = {
    nickname: `${nickname}-no-perm`,
    email: `${nickname}-no-perm@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-no-perm.${ns}`,
    roles: [],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-edit.${ns}`,
    roles: ['pt:hvv.pwc:edit', 'pt:hvv.pwc:view', 'pt:hvv.pwc:admin'],
  };

  // 基础信息
  const portalBaseInfo = {
    logo: faker.image.avatarGitHub(),
    contactNum: faker.phone.number(),
    welcomeMessage: faker.word.words({ count: { min: 5, max: 10 } }),
  };

  before(() => {
    // 创建测试用户
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
    });
    cy.seedUser(testUserWithEditPermission).then((result) => {
      userWithEditPermission = result;
    });

    // 插入应用配置
    cy.wrap(upsertPortalBaseInfo(portalBaseInfo));
  });

  context('权限验证', () => {
    it('无权限用户应重定向到403页面', () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit('/portal-website-config/base-info/edit');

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
      cy.visit('/portal-website-config/base-info/edit');
    });

    it('应验证必填字段', () => {
      cy.get('[data-cy="contact-input"]').clear();
      cy.get('[data-cy="welcome-textarea"]').clear();

      cy.get('[data-cy="submit-button"]').click();

      cy.get('[data-cy="error-message"]').should('have.length', 2);
      cy.url().should('include', '/edit'); // 保持在同一页面
    });

    it('应成功提交表单', () => {
      const newContact = faker.phone.number();
      const newWelcome = faker.lorem.sentence(1);

      cy.get('[data-cy="contact-input"]').clear().type(newContact);

      cy.get('[data-cy="welcome-textarea"]').clear().type(newWelcome);

      cy.get('[data-cy="submit-button"]').click();

      // 验证跳转和数据更新
      cy.url().should('include', '/base-info');
      cy.get('[data-cy="base-info-contact"]').should('contain', newContact);
      cy.get('[data-cy="base-info-welcome"]').should('contain', newWelcome);
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
