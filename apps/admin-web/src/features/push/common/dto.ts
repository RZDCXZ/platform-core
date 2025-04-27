export const deleteStatusUiList = [
  { value: true, text: '是' },
  { value: false, text: '否' },
];
export const toDeleteStatusText = (status: boolean) => deleteStatusUiList.find((item) => item.value === status)?.text;
