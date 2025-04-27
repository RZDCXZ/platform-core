import JsonView from '@uiw/react-json-view';
import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';
import { styled } from 'styled-components';

import { OutletContextData } from './type';

const CharacterDebugPage = () => {
  const { character } = useOutletContext<OutletContextData>();
  return (
    <PageBox>
      <Card style={{ minHeight: 500 }}>
        <JsonView value={character} displayDataTypes={false} />
      </Card>
    </PageBox>
  );
};

export default CharacterDebugPage;
const PageBox = styled.div`
  width: 100%;
`;
