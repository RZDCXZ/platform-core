export interface Namespace {
  data?: string;
  desc?: string;
  labels?: string[];
  name: string;
  key: string;
  parent?: string;
  isScope: boolean;
  ns: string;
  registerDefaultRoles?: string[];
  passwordRegExp?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListNamespacesQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  key?: string[];
  labels?: string[];
  name_like?: string;
  parent?: string[];
  parent_scope?: string[];
  count?: boolean;
}

export interface CreateNamespaceDto {
  data?: string;
  desc?: string;
  labels?: string[];
  name: string;
  key: string;
  parent?: string;
  registerDefaultRoles?: string[];
  passwordRegExp?: string;
}

export interface UpdateNamespaceDto {
  data?: string;
  desc?: string;
  labels?: string[];
  name?: string;
  registerDefaultRoles?: string[];
  passwordRegExp?: string;
}

export interface RestrictNamespaceRolesDto {
  roles: string[];
  retainRoleRegexes?: string[];
}
