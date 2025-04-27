import { getNamespace, type Namespace } from "@/features/namespace";
import { type CreateUserDto, type User } from "@/features/user";

import {
  createNamespace,
  createUser,
  deleteNamespace,
  deleteUser,
} from "./seed";

export interface UserAndNamespace {
  user: User;
  namespace: Namespace;
}

/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- ss
  namespace Cypress {
    interface Chainable {
      seedUser: (data: CreateUserDto) => Chainable<UserAndNamespace>;
      loginViaUi: (email: string, password: string, scope: string) => Chainable;
      cleanupUser: (data: UserAndNamespace) => Chainable<void>;
    }
  }
}

Cypress.Commands.add("loginViaUi", (email, password, scope) => {
  cy.session(
    `${email}-${scope}`,
    () => {
      // 匹配包含必要登录参数的请求
      cy.intercept("POST", "/auth/login", (req) => {
        try {
          const body = JSON.parse(req.body as string) as Record<
            string,
            string
          >[];
          if (
            "email" in body[0] &&
            "password" in body[0] &&
            "scope" in body[0]
          ) {
            req.alias = "loginRequest";
          }
          req.continue();
        } catch (e) {
          req.continue();
        }
      }).as("pageRequest");
      // 匹配包含必要登录参数的请求
      cy.intercept("POST", "/auth/login", (req) => {
        try {
          const body = JSON.parse(req.body as string) as Record<
            string,
            string
          >[];
          if (
            "email" in body[0] &&
            "password" in body[0] &&
            "scope" in body[0]
          ) {
            req.alias = "loginRequest";
          }
          req.continue();
        } catch (e) {
          req.continue();
        }
      }).as("pageRequest");

      cy.visit("/auth/login");
      cy.get("#email").type(email);
      cy.get("#password").type(password);
      cy.contains("button", "不是该企业").click();
      cy.get("#scope").clear().type(scope);
      cy.contains("button", "登录").click();

      cy.wait("@loginRequest", { timeout: 25000 })
        .its("response.statusCode")
        .should("eq", 200);
    },
    {
      validate: () => {
        let retries = 0;
        const maxRetries = 5;
        const retryInterval = 2000;

        function checkCookie() {
          cy.log(`尝试验证 Cookie (${retries + 1}/${maxRetries})`);

          cy.getCookie("__HAIVIVI_PORTAL__AUTHENTICATED__").then((cookie) => {
            if (cookie) {
              cy.log("✅ Cookie 验证成功");
              return;
            }

            retries++;
            if (retries < maxRetries) {
              cy.log("❌ Cookie 未找到，等待后重试...");
              cy.wait(retryInterval).then(checkCookie);
            } else {
              throw new Error("Cookie 验证失败：超过最大重试次数");
            }
          });
        }

        checkCookie();
      },
    },
  );
});

Cypress.Commands.add("seedUser", (data: CreateUserDto) => {
  cy.log("Seeding user...");

  return cy.wrap(
    getNamespace(data.ns)
      .then((ns) => {
        if (ns) {
          return ns;
        }
        throw new Error("Namespace not found");
      })
      .catch(() =>
        createNamespace({
          name: data.ns,
          key: data.ns,
        }),
      )
      .then((namespace) =>
        createUser(data).then((user) => ({
          user,
          namespace,
        })),
      ),
  );
});

Cypress.Commands.add("cleanupUser", (data: UserAndNamespace) => {
  cy.log("Cleaning up user...");

  return cy.wrap(
    deleteUser(data.user.id)
      .then(() => deleteNamespace(data.namespace.id))
      .catch(() => {
        // ignore error
      }),
  );
});
