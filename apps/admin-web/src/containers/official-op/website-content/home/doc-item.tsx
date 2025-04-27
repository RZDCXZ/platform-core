import { Button, Form } from 'antd';
import { isEqual } from 'lodash';
import { useContext, useEffect, useState } from 'react';

import { HomeContext } from 'src/containers/official-op/website-content/context';
import LanguageSelector from 'src/containers/official-op/website-content/language-selector';
import { AsyncDocumentSelect } from 'src/features/documents-manage';
import { langOptions } from 'src/features/website-content';

interface FormValues {
  policy: string;
  agreement: string;
}
type Keys = keyof FormValues;

export function DocItem() {
  const { agreements: contents, upsertAgreementContent, selectedlang, setSelectedlang } = useContext(HomeContext);

  const [disabled, setDisabled] = useState(true);
  const [form] = Form.useForm<FormValues>();

  const buildParams = (data, type: Keys) => {
    return {
      langCode: data.selectedlang,
      body: {
        markdownContentId: data[type],
      },
    };
  };

  const buildValues = (data, lang = selectedlang) => {
    const policys = Array.isArray(data?.policy) && data.policy.length ? data.policy : [];
    const agreements = Array.isArray(data?.agreement) && data.agreement.length ? data.agreement : [];
    const policyDoc = policys.find((item) => item.langCode === lang);
    const agreementDoc = agreements.find((item) => item.langCode === lang);

    return Object.assign(
      {},
      policyDoc && { policy: policyDoc?.markdownContent?.id },
      agreementDoc && { agreement: agreementDoc?.markdownContent?.id }
    );
  };

  const handleSelectorChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleFormChange = (_, values) => {
    setDisabled(Object.values(values).some((v) => !v) || isEqual(buildValues(contents), values));
  };

  const handleFinished = (values: FormValues) => {
    const privacyPolicyParams = buildParams({ ...values, selectedlang }, 'policy');
    const userAgreementContentParams = buildParams({ ...values, selectedlang }, 'agreement');
    upsertAgreementContent(privacyPolicyParams, userAgreementContentParams);
  };

  useEffect(() => {
    const values = buildValues(contents, selectedlang);

    form.resetFields();
    form.setFieldsValue(values);
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">协议设置</div>
        <LanguageSelector
          className="content-top-lang"
          defaultValue={selectedlang}
          options={langOptions}
          onChange={handleSelectorChange}
        />
      </div>
      <Form
        form={form}
        style={{ width: 600 }}
        labelCol={{ span: 3 }}
        wrapperCol={{ span: 10 }}
        onFinish={handleFinished}
        onValuesChange={handleFormChange}
      >
        <Form.Item label="隐私政策" name="policy">
          <AsyncDocumentSelect labelField="name" searchFiled="id" placeholder="请输入文档 ID" />
        </Form.Item>
        <Form.Item label="用户协议" name="agreement">
          <AsyncDocumentSelect labelField="name" searchFiled="id" placeholder="请输入文档 ID" />
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 3 }}>
          <Button type="primary" htmlType="submit" disabled={disabled}>
            保存
          </Button>
        </Form.Item>
      </Form>
    </>
  );
}
