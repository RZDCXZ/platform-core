/// <reference types="cypress" />

import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';
import { mockTestUser, Permissions } from 'cypress/support/helpers';
import { updateNamespace } from 'cypress/support/seed';

describe('Namespace Create Page', () => {
  let seedViewerResult: UserAndNamespace;
  let seedEditorResult: UserAndNamespace;
  let seedAdminResult: UserAndNamespace;

  const viewer = mockTestUser([Permissions.PARTNER_PROFILE_VIEWER]);
  const editor = mockTestUser([Permissions.PARTNER_PROFILE_EDITOR]);
  const admin = mockTestUser([Permissions.PARTNER_PROFILE_ADMIN]);

  const fakerName = faker.string.alpha({ length: 8, casing: 'lower' });
  const createNamespace = {
    name: fakerName,
    key: fakerName,
  };

  before(() => {
    cy.seedUser(viewer).then((result) => {
      seedViewerResult = result;
      cy.log(
        `Test user with viewer permission is created : ${result.user.email}`,
      );
    });
    cy.seedUser(editor).then((result) => {
      seedEditorResult = result;
      cy.log(
        `Test user with editor permission is created : ${result.user.email}`,
      );
    });
    cy.seedUser(admin).then((result) => {
      seedAdminResult = result;
      cy.wrap(
        updateNamespace(result.namespace.id, {
          registerDefaultRoles: [
            Permissions.PARTNER_PROFILE_ADMIN,
            Permissions.PARTNER_PROFILE_EDITOR,
            Permissions.PARTNER_PROFILE_VIEWER,
          ],
        }),
      );
      cy.log(
        `Test user with admin permission is created : ${result.user.email}`,
      );
    });
  });

  context('Test Create Permission', () => {
    // viewer 权限用户没有创建企业的权限 创建按钮不可见
    it('should hide create button for user with viewer permission', () => {
      cy.loginViaUi(viewer.email, viewer.password, viewer.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="tree-create-button"]').should('not.exist');
    });

    // editor 权限用户没有创建企业的权限 创建按钮不可见
    it('should hide create button for user with editor permission', () => {
      cy.loginViaUi(editor.email, editor.password, editor.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="tree-create-button"]').should('not.exist');
    });

    // admin 权限用户有创建企业的权限 创建按钮可见
    it('should display create button for user with admin permission', () => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="ns-create-button"]').should('exist');
    });
  });

  context('Test Create Namespace', () => {
    beforeEach(() => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="ns-create-button"]').click();
    });

    // 验证表单各项的提示报错
    it('should display form error', () => {
      cy.location('pathname', { timeout: 10000 }).should(
        'contain',
        '/partner-profile/user-mgt/namespaces/create',
      );
      cy.get('button').contains('保存').should('be.visible').click();
      cy.contains('名称不能为空').should('exist');
      cy.contains('ID 不能为空').should('exist');
    });

    it('should create success', () => {
      cy.get('#key').type(createNamespace.key);
      cy.get('#name').type(createNamespace.name);

      // cy.get(
      //   "div.react-select__indicator.react-select__dropdown-indicator",
      // ).click();

      // cy.get(`[role="option"]`)
      //   .contains(Permissions.PARTNER_PROFILE_ADMIN)
      //   .should("be.visible")
      //   .click();
      // cy.get(`[role="option"]`)
      //   .contains(Permissions.PARTNER_PROFILE_EDITOR)
      //   .should("be.visible")
      //   .click();
      // cy.get(`[role="option"]`)
      //   .contains(Permissions.PARTNER_PROFILE_VIEWER)
      //   .should("be.visible")
      //   .click();
      // cy.get("body").click();

      // // 验证在下拉选择框中选择的权限都被记录了下来
      // cy.contains(Permissions.PARTNER_PROFILE_VIEWER).should("be.visible");
      // cy.contains(Permissions.PARTNER_PROFILE_EDITOR).should("be.visible");
      // cy.contains(Permissions.PARTNER_PROFILE_ADMIN).should("be.visible");

      cy.get('button').contains('保存').click();
      cy.location('pathname', { timeout: 10000 }).should(
        'contain',
        '/partner-profile/user-mgt',
      );
      cy.get('[data-cy="namespace-tree"]').should(
        'contain',
        createNamespace.name,
      );
    });
  });

  after(() => {
    cy.cleanupUser(seedViewerResult);
    cy.cleanupUser(seedEditorResult);
    cy.cleanupUser(seedAdminResult);
  });
});
