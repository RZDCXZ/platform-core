/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import { upsertPortalAppList, upsertPortalAd } from "cypress/support/seed";

describe("Portal Ad Edit", () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split("@");

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithEditPermission: UserAndNamespace;

  // 用户配置
  const testUserWithoutPermission = {
    nickname: `${nickname}-no-perm`,
    email: `${nickname}-no-perm@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-no-perm.${ns}`,
    roles: [],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-edit.${ns}`,
    roles: ["pt:hvv.pwc:edit", "pt:hvv.pwc:view", "pt:hvv.pwc:admin"],
  };

  // 广告测试数据
  const initialAdData = {
    images: Array.from({ length: 3 }, () => faker.image.avatarGitHub()),
  };

  before(() => {
    // 创建测试用户
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
    });
    cy.seedUser(testUserWithEditPermission).then((result) => {
      userWithEditPermission = result;
    });

    // 插入初始广告数据
    cy.wrap(upsertPortalAd(initialAdData));
    // 插入应用配置
    cy.wrap(
      upsertPortalAppList({
        items: [
          {
            icon: faker.image.avatarGitHub(),
            name: "Portal设置",
            notes: "系统设置",
            appId: "portal-website-config",
            appPermId: "hvv.pwc",
            runParams: "/portal-website-config",
            showInList: true,
          },
        ],
      }),
    );
  });

  context("权限验证", () => {
    it("无权限用户应重定向到403页面", () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit("/portal-website-config/ad/edit");
      cy.url().should("include", "/403");
    });
  });

  context("编辑功能", () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit("/portal-website-config/ad/edit");
    });

    it("应正确加载初始广告数据", () => {
      cy.get('[data-cy="ad-edit-image-container"]', { timeout: 10000 })
        .children()
        .should("have.length", initialAdData.images.length);
    });

    it("应支持添加新图片", () => {
      cy.get('[data-cy="ad-add"]').click();
      cy.get('[data-cy="ad-edit-image-container"]')
        .children()
        .should("have.length", 4);
    });

    it("应支持删除图片", () => {
      cy.get('[data-cy="ad-remove"]').first().click();
      cy.get('[data-cy="ad-edit-image-container"]')
        .children()
        .should("have.length", 2);
    });

    it("新增空图片时应显示错误提示", () => {
      // 先添加一个新的图片位置
      cy.get('[data-cy="ad-add"]').click();

      cy.wait(1000);

      // 不上传图片直接点击保存
      cy.get('[data-cy="ad-save"]').click();

      // 验证错误提示信息
      cy.get('[data-cy="error-message"]')
        .should("be.visible")
        .and("contain", "图片不能为空");
    });

    it("应成功提交更新", () => {
      cy.get('[data-cy="ad-save"]').click();
      cy.url().should("include", "/portal-website-config/ad");
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
