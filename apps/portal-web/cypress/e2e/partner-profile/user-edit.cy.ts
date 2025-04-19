/// <reference types="cypress" />

import type { UserAndNamespace } from 'cypress/support/commands';
import { mockTestUser, Permissions } from 'cypress/support/helpers';
import { updateNamespace } from 'cypress/support/seed';

describe('User Edit Page', () => {
  let seedViewerResult: UserAndNamespace;
  let seedEditorResult: UserAndNamespace;
  let seedAdminResult: UserAndNamespace;

  const viewer = mockTestUser([Permissions.PARTNER_PROFILE_VIEWER]);
  const editor = mockTestUser([Permissions.PARTNER_PROFILE_EDITOR]);
  const admin = mockTestUser([Permissions.PARTNER_PROFILE_ADMIN]);
  const user = mockTestUser([], admin.ns);

  before(() => {
    cy.seedUser(viewer).then((result) => {
      seedViewerResult = result;
      cy.log(
        `Test user with viewer permission is created : ${result.user.email}`,
      );
    });
    cy.seedUser(editor).then((result) => {
      seedEditorResult = result;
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
        `Test user with editor permission is created : ${result.user.email}`,
      );
    });
    cy.seedUser(admin).then((result) => {
      seedAdminResult = result;
      cy.log(
        `Test user with admin permission is created : ${result.user.email}`,
      );
    });
  });

  context('Test View Permission', () => {
    // viewer 权限用户没有编辑用户的权限 编辑按钮不可见
    it('should hide edit button for user with viewer permission', () => {
      cy.loginViaUi(viewer.email, viewer.password, viewer.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="user-edit"]').should('not.exist');
    });

    // editor 权限用户具有编辑用户的权限 编辑按钮可见
    it('should display edit button for user with editor permission', () => {
      cy.loginViaUi(editor.email, editor.password, editor.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="user-edit"]').should('exist');
      cy.contains('tr', editor.nickname).within(() => {
        cy.get('[data-cy="user-edit"]').click();
      });
      cy.location('pathname', { timeout: 10000 }).should(
        'match',
        /^\/partner-profile\/user-mgt\/users\/[a-f0-9]{24}\/edit$/,
      );
    });

    // admin 权限用户具有编辑用户的权限 编辑按钮可见
    it('should display edit button for user with admin permission', () => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="user-edit"]').should('exist');
      cy.contains('tr', admin.nickname).within(() => {
        cy.get('[data-cy="user-edit"]').click();
      });
      cy.location('pathname', { timeout: 10000 }).should(
        'match',
        /^\/partner-profile\/user-mgt\/users\/[a-f0-9]{24}\/edit$/,
      );
    });
  });

  context('Test Edit User', () => {
    beforeEach(() => {
      cy.loginViaUi(editor.email, editor.password, editor.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.contains('tr', editor.nickname).within(() => {
        cy.get('[data-cy="user-edit"]').click();
      });
    });
    // 验证表单各项的提示报错
    it('should display form error', () => {
      cy.get('#nickname').clear();
      cy.get('#email').clear();
      cy.get(
        'div.react-select__indicator.react-select__clear-indicator',
      ).click();
      cy.contains('保存').click();
      cy.contains('昵称不能为空').should('exist');
      cy.contains('邮箱不能为空').should('exist');
      cy.get('#nickname').type(editor.nickname);
      cy.get('#email').type('aaa');
      cy.contains('保存').click();
      cy.contains('邮箱格式错误').should('exist');
    });

    it('should edit success', () => {
      cy.get('#nickname').clear();
      cy.get('#email').clear();
      cy.get(
        'div.react-select__indicator.react-select__clear-indicator',
      ).click();
      cy.get('#nickname').type(user.nickname);
      cy.get('#email').type(user.email);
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

      cy.contains('保存').click();
      cy.contains('用户已更新').should('exist');
      // cy.location("pathname", { timeout: 10000 }).should(
      //   "match",
      //   /^\/partner-profile\/user-mgt\/users\/[a-f0-9]{24}$/,
      // );
      // cy.contains(user.email).should("exist");
    });
  });

  after(() => {
    cy.cleanupUser(seedViewerResult);
    cy.cleanupUser(seedEditorResult);
    cy.cleanupUser(seedAdminResult);
  });
});
