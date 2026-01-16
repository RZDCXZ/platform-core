/**
 * portal app和名称对应列表
 */
export const ptAppTextList = [
  {
    value: "pt:hvv:admin",
    text: "超级管理员",
  },
  {
    value: "hvv.pwc",
    text: "Portal 配置",
  },
  {
    value: "hvv.pp",
    text: "企业档案",
  },
  {
    value: "hvv.pm",
    text: "合作伙伴管理",
  },
  {
    value: "hvv.sm",
    text: "库存管理",
  },
  {
    value: "hvv.sl",
    text: "SN 查询",
  },
  {
    value: "hvv.rm",
    text: "资源库管理",
  },
  {
    value: "hvv.dcpam",
    text: "企业访问权限管理",
  },
  {
    value: "hvv.dcps",
    text: "数字内容企业自管理",
  },
  {
    value: "hvv.dce",
    text: "数字内容编辑",
  },
  {
    value: "hvv.cdcc",
    text: "角色数字内容配置",
  },
  {
    value: "hvv.dsppm",
    text: "产品参数管理",
  },
  {
    value: "hvv.dca",
    text: "数字内容评审",
  },
  {
    value: "hvv.dlm",
    text: "设备入网管理",
  },
  {
    value: "hvv.rpc",
    text: "资源访问策略配置",
  },
  {
    value: "hvv.mpm",
    text: "消息与推送管理",
  },
  {
    value: "hvv.owc",
    text: "官网配置",
  },
  {
    value: "hvv.mm",
    text: "曲库",
  },
  {
    value: "hvv.cpb",
    text: "角色活跃度看板",
  },
  {
    value: "hvv.apc",
    text: "访问策略配置",
  },
  {
    value: "hvv.bm",
    text: "BOM 管理",
  },
  {
    value: "hvv.cf",
    text: "用户反馈",
  },
  {
    value: "hvv.rcm",
    text: "兑换卡管理",
  },
  {
    value: "hvv.am",
    text: "AIoT 管理",
  },
  {
    value: "hvv.um",
    text: "虚拟潮玩管理",
  },
  {
    value: "hvv.ach",
    text: "成就管理",
  },
  {
    value: "hvv.fm",
    text: "固件管理",
  },
];

/**
 * 获取portal角色对应的中文
 * @param roleId - 完整角色id，如pt:hvv.rm:editor
 * @returns
 */
export const getRoleText = (roleId: string) => {
  if (roleId === "pt:hvv:admin") {
    const foundItem = ptAppTextList.find((item) => item.value === roleId);
    return foundItem ? foundItem.text : roleId;
  }
  if (roleId.startsWith("pt:")) {
    const firstIndex = roleId.indexOf(":");
    const secondIndex = roleId.indexOf(":", firstIndex + 1);

    if (secondIndex !== -1) {
      const ptApp = roleId.slice(firstIndex + 1, secondIndex);
      const operateRole = roleId.slice(secondIndex + 1);
      const foundItem = ptAppTextList.find((item) => item.value === ptApp);
      if (foundItem) {
        return `${foundItem.text}/${operateRole}`;
      }
    }
  }
  return roleId;
};
