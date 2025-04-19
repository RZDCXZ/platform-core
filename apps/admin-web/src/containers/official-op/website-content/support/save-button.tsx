import { Button } from 'antd';
import React from 'react';

const SaveButton = ({ onClick, loading, disabled }) => {
  return (
    <Button type="primary" onClick={onClick} loading={loading} disabled={disabled} style={{ marginLeft: 20 }}>
      保 存
    </Button>
  );
};

export default SaveButton;
