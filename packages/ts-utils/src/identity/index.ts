/**
 * @description: 这个函数对输入的参数检查是否是合格的身份证号码，其身份证有效性无法判断。检测的颗粒度可以定制。
 * @param num: 待验证的参数
 * @return : true 是合格的身份证，false 为不合法的身份证
 */
export const checkIdCard = (num: string): boolean => {
  num = num.toUpperCase();

  const cityCode: { [key: string]: string } = {
    "11": "北京",
    "12": "天津",
    "13": "河北",
    "14": "山西",
    "15": "内蒙古",
    "21": "辽宁",
    "22": "吉林",
    "23": "黑龙江",
    "31": "上海",
    "32": "江苏",
    "33": "浙江",
    "34": "安徽",
    "35": "福建",
    "36": "江西",
    "37": "山东",
    "41": "河南",
    "42": "湖北",
    "43": "湖南",
    "44": "广东",
    "45": "广西",
    "46": "海南",
    "50": "重庆",
    "51": "四川",
    "52": "贵州",
    "53": "云南",
    "54": "西藏",
    "61": "陕西",
    "62": "甘肃",
    "63": "青海",
    "64": "宁夏",
    "65": "新疆",
    "71": "台湾",
    "81": "香港",
    "82": "澳门",
    "91": "国外",
  };

  if (!cityCode[num.substring(0, 2)]) {
    // 地址编码错误
    return false;
  }

  // 身份证号码为15位或者18位，15位时全为数字，18位前17位为数字，最后一位是校验位，可能为数字或字符X。
  if (!/(^\d{15}$)|(^\d{17}([0-9]|X)$)/.test(num)) {
    //输入的身份证号长度不对，或者号码不符合规定！\n15位号码应全为数字，18位号码末位可以为数字或X。
    return false;
  }

  const len = num.length;
  let re: RegExp;
  let arrSplit: RegExpMatchArray | null;
  let dtmBirth: Date;
  let bGoodDay: boolean;

  if (len === 15) {
    re = /^(\d{6})(\d{2})(\d{2})(\d{2})(\d{3})$/;
    arrSplit = num.match(re);

    if (!arrSplit) {
      return false;
    }

    // 检查生日日期是否正确
    dtmBirth = new Date(`19${arrSplit[2]}/${arrSplit[3]}/${arrSplit[4]}`);
    bGoodDay =
      dtmBirth.getFullYear() % 100 === Number(arrSplit[2]) &&
      dtmBirth.getMonth() + 1 === Number(arrSplit[3]) &&
      dtmBirth.getDate() === Number(arrSplit[4]);

    if (!bGoodDay) {
      //输入的身份证号里出生日期不对
      return false;
    } else {
      // 将15位身份证转成18位
      const arrInt = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
      const arrCh = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"];
      let nTemp = 0;
      num = num.substring(0, 6) + "19" + num.substring(6);
      for (let i = 0; i < 17; i++) {
        nTemp += Number(num.substring(i, i + 1)) * arrInt[i]!;
      }
      num += arrCh[nTemp % 11];
      return true;
    }
  }

  if (len === 18) {
    re = /^(\d{6})(\d{4})(\d{2})(\d{2})(\d{3})([0-9]|X)$/;
    arrSplit = num.match(re);

    if (!arrSplit) {
      return false;
    }

    // 检查生日日期是否正确
    dtmBirth = new Date(`${arrSplit[2]}/${arrSplit[3]}/${arrSplit[4]}`);
    bGoodDay =
      dtmBirth.getFullYear() === Number(arrSplit[2]) &&
      dtmBirth.getMonth() + 1 === Number(arrSplit[3]) &&
      dtmBirth.getDate() === Number(arrSplit[4]);

    if (!bGoodDay) {
      //输入的身份证号里出生日期不对
      return false;
    } else {
      // 检验18位身份证的校验码是否正确。
      const arrInt = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
      const arrCh = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"];
      let nTemp = 0;
      for (let i = 0; i < 17; i++) {
        nTemp += Number(num.substring(i, i + 1)) * arrInt[i]!;
      }
      const valnum = arrCh[nTemp % 11];
      if (valnum !== num.substring(17, 18)) {
        //18位身份证的校验码不正确！应该为：' + valnum
        return false;
      }
      return true;
    }
  }

  return false;
};
