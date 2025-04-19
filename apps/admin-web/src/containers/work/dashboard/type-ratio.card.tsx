import { Avatar, Col, List, Row } from 'antd';
import ReactECharts from 'echarts-for-react';
import styled from 'styled-components';

interface CustomAvatarProps {
  color: string;
}

const color = ['#4096ff', '#36cfc9', '#00cc33', '#fadb14', '#f759ab', '#9254de'];
const data = [
  { value: 36, name: '小猪佩奇' },
  { value: 20, name: '小猪乔治' },
  { value: 16, name: '小羊肖恩' },
  { value: 10, name: '姆明' },
  { value: 9, name: '皮卡丘' },
  { value: 8, name: '其他' },
];

const option = {
  tooltip: {
    trigger: 'item',
  },
  graphic: [
    {
      type: 'text',
      left: 'center',
      top: '40%',
      style: {
        text: '使用量',
        textAlign: 'center',
        fill: '#aaa',
        fontSize: '16px',
      },
    },
    {
      type: 'text',
      left: 'center',
      top: '50%',
      style: {
        text: '123224',
        textAlign: 'center',
        fill: '#333',
        fontSize: '24px',
        fontWeight: 600,
      },
    },
  ],
  series: [
    {
      name: 'Access From',
      type: 'pie',
      radius: ['65%', '90%'],
      avoidLabelOverlap: false,
      label: {
        show: false,
        position: 'center',
      },
      itemStyle: {
        borderColor: '#fff',
        borderWidth: 5,
      },
      labelLine: {
        show: false,
      },
      data: data,
      color: color,
    },
  ],
};

export const TypeRatioCard = () => {
  return (
    <Container>
      <div className="title">角色使用占比</div>
      <div className="border"></div>
      <div className="chart-box">
        <div className="chart-list">
          <Row gutter={24} justify="space-between">
            <Col span={12}>
              <ReactECharts option={option} style={{ width: '100%' }} />
            </Col>
            <Col span={12}>
              <div className="list">
                <List
                  itemLayout="horizontal"
                  dataSource={data}
                  bordered={false}
                  renderItem={(item, index) => (
                    <List.Item>
                      <div className="content">
                        <StyledAvatar color={color[index]} />
                        <div className="items">
                          <div>
                            <div>{item.name}</div>
                          </div>
                          <div>
                            <div>{item.value}%</div>
                          </div>
                          <div className="item-end">
                            <div>4,544</div>
                          </div>
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </Container>
  );
};

const Container = styled.div`
  background-color: white;
  height: 100%;
  border-top-left-radius: 5px;
  border-top-right-radius: 5px;

  .title {
    padding-top: 16px;
    padding-bottom: 16px;
    padding-left: 24px;
    font-size: 16px;
    font-weight: 600;
  }

  .border {
    border-bottom: 1px #eee solid;
  }

  .chart-box {
    width: 100%;
    margin: 20px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;

    .chart-list {
      margin-top: 40px;

      .list {
        .ant-list-item {
          border-bottom: none;
          height: 40px;
        }
        .content {
          width: 100%;
          display: flex;
          align-items: center;

          .avatar {
            width: 10px;
            height: 10px;
            margin-right: 10px;
          }
          .items {
            width: 100%;
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            padding-right: 16px;
            & > * {
              width: calc((100% - 20px) / 3);
            }
            .item-end {
              display: flex;
              justify-content: flex-end;
              padding-right: 32px;
            }
          }
        }
      }
    }
  }
`;

const StyledAvatar = styled(Avatar)<CustomAvatarProps>`
  width: 10px;
  height: 10px;
  margin-right: 10px;
  background-color: ${({ color }) => color};
`;
