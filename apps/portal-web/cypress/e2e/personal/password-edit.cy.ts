/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';

describe('Password Edit', () => {
  const testEmail = faker.internet.email();
  const [nickname] = testEmail.split('@');

  // 测试用户配置
  const testUser = {
    nickname,
    email: testEmail,
    password: 'Hai12345', // 初始密码
    ns: `faker.${nickname}`,
  };

  let seedResult: UserAndNamespace;

  before(() => {
    // 创建测试用户
    cy.seedUser(testUser).then((result) => {
      seedResult = result;
    });
  });

  beforeEach(() => {
    // 每次测试前登录
    cy.loginViaUi(testUser.email, testUser.password, testUser.ns);
    cy.visit('/personal/password');
  });

  context('表单验证', () => {
    it('应验证必填字段', () => {
      cy.get('[data-cy="old-password-input"]').clear();
      cy.get('[data-cy="new-password-input"]').clear();
      cy.get('[data-cy="submit-button"]').click();

      cy.get('[data-cy="error-message"]')
        .should('have.length', 2)
        .each(($error) => {
          expect($error.text()).to.match(/不能为空/);
        });
    });

    it('应验证密码复杂度', () => {
      const weakPassword = '123456';

      cy.get('[data-cy="old-password-input"]').clear().type(testUser.password);
      cy.get('[data-cy="new-password-input"]').clear().type(weakPassword);

      cy.get('[data-cy="submit-button"]').click();

      cy.get('[data-cy="error-message"]').should('contain', '密码不符合规则');
    });
  });

  context('修改流程', () => {
    it('应处理旧密码错误情况', () => {
      cy.get('[data-cy="old-password-input"]').clear().type('WrongPassword123');
      cy.get('[data-cy="new-password-input"]').clear().type('NewHai12345');
      cy.get('[data-cy="submit-button"]').click();

      cy.get('[data-cy="error-message"]').should('contain', '旧密码不匹配');
    });

    it('应成功修改密码', () => {
      const newPassword = 'NewHai12345';

      cy.get('[data-cy="old-password-input"]').type(testUser.password);
      cy.get('[data-cy="new-password-input"]').type(newPassword);
      cy.get('[data-cy="submit-button"]').click();

      // 验证跳转逻辑
      cy.url().should('include', '/auth/login');
      cy.contains('密码修改成功').should('exist');
    });
  });

  after(() => {
    // 清理测试用户
    cy.cleanupUser(seedResult);
  });
});
