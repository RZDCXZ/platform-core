import { Select, SelectProps } from 'antd';

import { useAchievementList, useAchievementTypeList } from './crud';

/**
 * 分类
 * @param props SelectProps
 * @returns
 */
export function AchievementTypeSelect(props: SelectProps) {
  const [{ result: achievementTypes = [] }] = useAchievementTypeList({ _limit: 1000 });
  return (
    <Select placeholder="分类" showSearch optionFilterProp="children" {...props}>
      {achievementTypes.map((item) => (
        <Select.Option key={item.id} value={item.id}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 成就名
 * @param props SelectProps
 * @returns
 */
export function AchieveNameSelect(props: SelectProps) {
  const [{ result: achievements = [] }] = useAchievementList({ _limit: 1000 });
  return (
    <Select placeholder="成就名" showSearch optionFilterProp="children" {...props}>
      {achievements.map((item) => (
        <Select.Option key={item.id} value={item.id}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
