import { DataType } from './hot-topics.columns';

export let fakedata: DataType[] | [] = [];
for (let i = 0; i < 500; i++) {
  let fake: DataType = {
    key: i,
    topic: '萝卜刀',
    customs: Math.floor(Math.random() * 10000),
    growth: Math.floor(Math.random() * 100),
  };
  fakedata = [...fakedata, fake];
}

function formatDate(date) {
  const year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();

  if (month < 10) {
    month = `0${month}`;
  }
  if (day < 10) {
    day = `0${day}`;
  }

  return `${year}-${month}-${day}`;
}

const date = new Date();
export let fakeContentDate = [];

for (let i = 0; i < 500; i++) {
  const fakeDate = new Date(date);
  fakeDate.setDate(date.getDate() - i);
  const fakeValue = Math.ceil(700 + Math.random() * 300);
  fakeContentDate = [{ date: formatDate(fakeDate), value: fakeValue }, ...fakeContentDate];
}

export const fakeAreaListData = [
  {
    area: '北京',
    value: 13234,
  },
  {
    area: '上海',
    value: 11540,
  },
  {
    area: '江苏',
    value: 10796,
  },
  {
    area: '广东',
    value: 10213,
  },
  {
    area: '浙江',
    value: 8756,
  },
  {
    area: '山东',
    value: 6324,
  },
  {
    area: '安徽',
    value: 3512,
  },
];
