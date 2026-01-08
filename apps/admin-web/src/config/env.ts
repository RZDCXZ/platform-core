/**
 * init dotenv
 *
 * .env: Default.
 * .env.local: Local overrides. This file is loaded for all environments except test.
 * .env.development, .env.test, .env.production: Environment-specific settings.
 * .env.development.local, .env.test.local, .env.production.local: Local overrides of environment-specific settings.
 *
 * Available settings from baseimage
 *
 * REACT_APP_TITLE='React App'
 */

/**
 *
 * @param {string} name envrionment name
 * @param {string} init default value
 * @returns {string} value
 */
function env(name: string, init: string): string {
  const key = `REACT_APP_${name.toUpperCase()}`;
  const buildtimeValue = process.env?.[key];

  //@ts-ignore
  const runtimeValue = window._runtime_?.[key];
  const value = runtimeValue || buildtimeValue || init;

  if (value === undefined) {
    throw new Error(`environment ${name} is missing`);
  }

  return value;
}

/**
 * app
 */
export const VERSION = env("VERSION", "3.0.0");
export const BUILD = env("BUILD", "20231017-000000");
export const COPYRIGHT = env("COPYRIGHT", "36node 出品");
export const TITLE = env("TITLE", "HAIVIVI管理工作台");

/**
 * debug
 */
export const DEBUG_ENABLED = env("DEBUG_ENABLED", "true") === "true";

/**
 * api
 */
export const ROOT_NS = env("ROOT_NS", "haivivi.cn");
export const BUBBLEPAL_NS = env("BUBBLEPAL_NS", "bubblepal.haivivi.cn");
export const CORP_NS = env("CORP_NS", "haivivi.cn/corp");
export const PAL_ENDPOINT = env("PAL_ENDPOINT", "http://localhost:9529");
export const PMS_ENDPOINT = env("PMS_ENDPOINT", "http://localhost:9530");
export const AIOT_ENDPOINT = env("AIOT_ENDPOINT", "http://localhost:9528");
export const AUTH_ENDPOINT = env("AUTH_ENDPOINT", "http://localhost:9527");
export const MOCK_ENDPOINT = env("MOCK_ENDPOINT", "http://localhost:9533");
export const PORTAL_ENDPOINT = env("PORTAL_ENDPOINT", "http://localhost:9531");
export const PUSH_ENDPOINT = env("PUSH_ENDPOINT", "http://localhost:9532");
export const AUTH_PROVIDER = env("AUTH_PROVIDER", "6214dd09a1896600127d9541");
export const PAL_BU = env("PAL_BU", "bubblepal");
export const PAL_PROJECT_KEY = env("PAL_PROJECT_KEY", "bubblepal.haivivi.cn");
export const AIOT_GEAR_SCOPE = env("AIOT_GEAR_SCOPE", "aiot.haivivi.cn");
export const DEFAULT_LABEL_KEYS = env(
  "DEFAULT_LABEL_KEYS",
  "character_avatar, character_image, author_avatar, original_voice"
);
/*
 * login
 */
// 登录失败后锁定的时间，单位为秒
export const LOGIN_FAIL_LOCK_SECONDS = parseInt(env("LOGIN_FAIL_LOCK_SECONDS", `${5 * 60}`), 10);

/**
 * user role
 */
export const ROLES = env(
  "ROLES",
  "biz:user,biz:bubblepal-user,sys:root,sys:service,sys:pal-admin,sys:palgear-admin,sys:pms-admin," +
    "biz:bubblepal-csr,biz:work-report-admin,biz:work-report-viewer,biz:www-editor," +
    "biz:work-stock-admin,biz:work-stock-viewer,biz:work-stock-editor," +
    "biz:pal-editor,biz:resource-editor,biz:portal:editor,biz:portal:viewer," +
    "pt:hvv.pwc:admin,pt:hvv.pwc:editor,pt:hvv.pwc:viewer," +
    "pt:hvv.pm:admin,pt:hvv.pm:editor,pt:hvv.pm:viewer," +
    "pt:hvv.pp:admin,pt:hvv.pp:editor,pt:hvv.pp:viewer," +
    "pt:hvv.rm:admin,pt:hvv.rm:editor,pt:hvv.rm:viewer," +
    "pt:hvv.sm:admin,pt:hvv.sm:editor,pt:hvv.sm:viewer,pt:hvv.sm:erp-op," +
    "pt:hvv.sl:admin,pt:hvv.sl:editor,pt:hvv.sl:viewer,pt:hvv.sl:cs," +
    "pt:hvv.dcpam:admin,pt:hvv.dcpam:editor,pt:hvv.dcpam:viewer," +
    "pt:hvv.dcps:admin,pt:hvv.dcps:editor,pt:hvv.dcps:viewer," +
    "pt:hvv.dce:admin,pt:hvv.dce:editor,pt:hvv.dce:viewer," +
    "pt:hvv.cdcc:admin,pt:hvv.cdcc:editor,pt:hvv.cdcc:viewer," +
    "pt:hvv.dsppm:admin,pt:hvv.dsppm:editor,pt:hvv.dsppm:viewer," +
    "sys:manufacturer-bot," +
    "pt:hvv.dca:viewer,pt:hvv.dca:editor,pt:hvv.dca:admin," +
    "pt:hvv.dlm:viewer,pt:hvv.dlm:editor,pt:hvv.dlm:admin," +
    "pt:hvv.rpc:viewer,pt:hvv.rpc:editor,pt:hvv.rpc:admin," +
    "pt:hvv.mpm:admin,pt:hvv.mpm:editor,pt:hvv.mpm:viewer," +
    "pt:hvv.owc:admin,pt:hvv.owc:editor,pt:hvv.owc:viewer," +
    "pt:hvv.mm:admin,pt:hvv.mm:editor,pt:hvv.mm:viewer," +
    "pt:hvv.cpb:admin,pt:hvv.cpb:editor,pt:hvv.cpb:viewer," +
    "pt:hvv.apc:admin,pt:hvv.apc:editor,pt:hvv.apc:viewer," +
    "pt:hvv.bm:admin,pt:hvv.bm:editor,pt:hvv.bm:viewer," +
    "pt:hvv.cf:admin,pt:hvv.cf:editor,pt:hvv.cf:viewer," +
    "pt:hvv.rcm:admin,pt:hvv.rcm:editor,pt:hvv.rcm:viewer," +
    "pt:hvv.am:admin,pt:hvv.am:editor,pt:hvv.am:viewer," +
    "pt:hvv.um:admin,pt:hvv.um:editor,pt:hvv.um:viewer," +
    "pt:hvv.ach:admin,pt:hvv.ach:editor,pt:hvv.ach:viewer"
)
  .replace(/\s/g, "")
  .split(",");

/**
 * user scope
 */
export const PAL_USER_SCOPES = env("PAL_USER_SCOPES", "bubblepal.haivivi.cn,giztoy.haivivi.cn");

/**
 * mqtt
 */
export const MQTT_URL = env("MQTT_URL", "wss://emqx.z-ctyun-stage.36node.com:8084/mqtt");

// request expiration milliseconds
export const REQUEST_EXPIRATION = env("REQUEST_EXPIRATION", `60`);

export const MAX_TABLE_RECORDS = env("MAX_TABLE_RECORDS", `50000`);
export const MAX_BATCH_REMOVE_RECORDS = env("MAX_BATCH_REMOVE_RECORDS", `2000`);

/** eslint-disabled */
console.log("TITLE", TITLE);
console.log("ROOT_NS", ROOT_NS);
console.log("AUTH_ENDPOINT", AUTH_ENDPOINT);
console.log("AUTH_PROVIDER", AUTH_PROVIDER);
console.log("PAL_ENDPOINT", PAL_ENDPOINT);
/** eslint-disabled */
