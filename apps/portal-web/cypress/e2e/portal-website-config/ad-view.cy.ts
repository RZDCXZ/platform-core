/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';
import { upsertPortalAppList, upsertPortalAd } from 'cypress/support/seed';

describe('Portal Ad View', () => {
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
    roles: ['pt:hvv.pwc:view'],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker-edit.${ns}`,
    roles: ['pt:hvv.pwc:edit', 'pt:hvv.pwc:view', 'pt:hvv.pwc:admin'],
  };

  // 广告测试数据
  const testAdData = {
    images: Array.from({ length: 3 }, () => faker.image.avatarGitHub()),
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

    // 插入广告数据
    cy.wrap(upsertPortalAd(testAdData));
    // 插入应用配置
    cy.wrap(
      upsertPortalAppList({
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
      }),
    );
  });

  context('权限验证', () => {
    it('无权限用户应重定向到403页面', () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit('/portal-website-config/ad');

      cy.url().should('include', '/403');
    });

    it('有view权限用户应显示页面但无编辑按钮', () => {
      cy.loginViaUi(
        testUserWithViewPermission.email,
        testUserWithViewPermission.password,
        testUserWithViewPermission.ns,
      );
      cy.visit('/portal-website-config/ad');

      cy.get('[data-cy="ad-edit-button"]').should('not.exist');
    });
  });

  context('广告展示', () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit('/portal-website-config/ad');
    });

    it('应正确显示广告图片', () => {
      cy.get('[data-cy="ad-image"]')
        .should('have.length', testAdData.images.length)
        .each(($img) => {
          cy.wrap($img).should('have.attr', 'src');
        });
    });

    it('应显示编辑按钮并可跳转', () => {
      cy.get('[data-cy="ad-edit-button"]').should('exist').click();

      cy.url().should('include', '/portal-website-config/ad/edit');
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
