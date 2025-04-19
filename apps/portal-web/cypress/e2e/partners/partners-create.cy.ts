/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';

describe('Partner Create View', () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split('@');

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithViewPermission: UserAndNamespace;

  // 用户配置
  const testUserWithoutPermission = {
    nickname: `${nickname}-no-perm`,
    email: `${nickname}-no-perm@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-no-perm.${ns}`,
    roles: [],
  };

  const testUserWithCreatePermission = {
    nickname: `${nickname}-view`,
    email: `${nickname}-view@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-view.${ns}`,
    roles: ['pt:hvv.pm:edit', 'pt:hvv.pm:view', 'pt:hvv.pm:admin'],
  };

  before(() => {
    // 创建测试用户
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
    });
    cy.seedUser(testUserWithCreatePermission).then((result) => {
      userWithViewPermission = result;
    });
  });

  context('权限验证', () => {
    it('无权限用户应重定向到无权限页面', () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit('/partners/create');
      cy.url().should('include', '/403');
    });

    it('有create权限用户应显示新建合作伙伴页面', () => {
      cy.loginViaUi(
        testUserWithCreatePermission.email,
        testUserWithCreatePermission.password,
        testUserWithCreatePermission.ns,
      );
      cy.visit('/partners/create');

      cy.get('[data-cy="partner-name"]').should('exist');
      cy.get('[data-cy="partner-select"]').should('exist');
      cy.get('[data-cy="partner-login-email-domain"]').should('exist');
    });
  });

  context('合作伙伴新建功能', () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithCreatePermission.email,
        testUserWithCreatePermission.password,
        testUserWithCreatePermission.ns,
      );
      cy.visit('/partners/create');
    });

    it('应正确显示合作伙伴新建表单', () => {
      // 验证表单元素是否存在
      cy.get('[data-cy="partner-name"]').should('exist');
      cy.get('[data-cy="partner-select"]').should('exist');
      cy.get('[data-cy="partner-login-email-domain"]').should('exist');
    });

    it('应允许填写并保存合作伙伴信息', () => {
      const newPartnerData = {
        name: faker.company.name(),
        loginNsKey: faker.string.alphanumeric(10),
        loginEmailDomain: faker.string.uuid(),
      };

      // 填写表单
      cy.get('[data-cy="partner-name"]').type(newPartnerData.name);
      cy.get('[data-cy="partner-select"]').should('be.visible').click();
      // 选择下拉菜单中的某个选项
      cy.get('[role="option"]').then((options) => {
        // 从列表中随机选择一个选项
        const randomIndex = Math.floor(Math.random() * options.length);
        const randomOption = options[randomIndex];
        // 点击选中的选项
        cy.wrap(randomOption).click({ force: true });
      });

      cy.get('body').click({ force: true });
      cy.get('[data-cy="partner-login-email-domain"]').type(
        newPartnerData.loginEmailDomain,
      );

      // 提交表单
      cy.get('[data-cy="save-button"]').click();

      // 验证保存成功后的页面跳转
      cy.url().should('include', '/partners');
      // 再次添加数据
      cy.visit('/partners/create');
      cy.get('[data-cy="partner-name"]').type(newPartnerData.name);
      cy.get('[data-cy="partner-select"]').should('be.visible').click();

      cy.get('[role="option"]').then((options) => {
        const randomIndex = Math.floor(Math.random() * options.length);
        const randomOption = options[randomIndex];

        cy.wrap(randomOption).click({ force: true });
      });
      cy.get('body').click({ force: true });
      cy.get('[data-cy="partner-login-email-domain"]').type(
        `${faker.internet.domainName()}-${faker.string.uuid()}`,
      );
      cy.get('[data-cy="save-button"]').click();
      // cy.contains("合作伙伴创建成功").should("exist");
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
  });
});
