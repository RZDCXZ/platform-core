/// <reference types="cypress" />

import type { UserAndNamespace } from 'cypress/support/commands';
import { mockTestUser, Permissions } from 'cypress/support/helpers';

describe('User Delete Modal', () => {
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
    cy.seedUser(user);
  });

  context('Test Delete Permission', () => {
    // viewer 权限用户不具有删除用户的权限 删除按钮不可见
    it('should hide delete button for user with viewer permission', () => {
      cy.loginViaUi(viewer.email, viewer.password, viewer.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="user-delete"]').should('not.exist');
    });

    // editor 权限用户不具有删除用户的权限 删除按钮不可见
    it('should hide delete button for user with viewer permission', () => {
      cy.loginViaUi(editor.email, editor.password, editor.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="user-delete"]').should('not.exist');
    });

    // admin 权限用户具有删除用户的权限 删除按钮可见
    it('should display delete button for user with admin permission', () => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.get('[data-cy="user-delete"]').should('exist');
    });
  });

  context('Test Delete User', () => {
    beforeEach(() => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit('/partner-profile/user-mgt');
    });

    it('should change nothing', () => {
      cy.contains('tr', admin.nickname).within(() => {
        cy.get('[data-cy="user-delete"]').click();
      });
      cy.get('[data-cy="dialog-box"]').should('be.visible'); // 弹窗出现

      // 验证点击取消按钮 用户并未被删除
      cy.get('[data-cy="delete-user-cancel"]').click();
      cy.contains('tr', admin.nickname).should('exist');
    });

    it('should delete user', () => {
      cy.contains('tr', user.nickname).within(() => {
        cy.get('[data-cy="user-delete"]').click();
      });

      cy.get('[data-cy="delete-user-confirm"]').click();
      cy.contains('用户删除成功').should('exist');
      cy.get('table', { timeout: 10000 }).should('not.contain', user.nickname);
    });
  });

  after(() => {
    cy.cleanupUser(seedViewerResult);
    cy.cleanupUser(seedEditorResult);
    cy.cleanupUser(seedAdminResult);
  });
});
