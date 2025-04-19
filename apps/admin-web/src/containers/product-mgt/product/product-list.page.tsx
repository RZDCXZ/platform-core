import { ListProductsRequest } from '@haivivi/pms-sdk-ts';
import { Button } from 'antd';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useProductList } from 'src/features/product';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { pms } from 'src/services';

import { getProductColumns } from './product.column';
import { productSearchItems } from './product.search';

type SearchValues = {} & ListProductsRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListProductsRequest = { _limit: 10, _offset: 0, _sort: ListProductsRequest.Sort.CREATE_AT_DESC };
const toQuery = (values: SearchValues): ListProductsRequest => {
  return { ...defaultQuery, ...values };
};

type State = {
  exportVisible: boolean;
};

const initState: State = {
  exportVisible: false,
};

const reducers = {
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
};

const ProductListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>();
  const [listProductState, listProduct] = useProductList(toQuery(search));
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const { _limit: limit = 10, _offset: offset = 0 } = listProductState.request || {};

  const productColumns = getProductColumns;

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listProduct(listProductState.request);

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={productSearchItems}
        onSearch={handleSearch}
        loading={listProductState.loading}
      />
      <AdTable
        columns={productColumns}
        extraTools={
          <Button
            loading={listProductState.loading}
            type="primary"
            onClick={() => {
              navigate(`/product-mgt/products/new`, { replace: true });
            }}
          >
            新建
          </Button>
        }
        title="商品管理"
        loading={listProductState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listProductState.result}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        onRefresh={handleRefresh}
        pagination={{
          total: listProductState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pms.listProducts}
          args={listProductState.request}
          columns={productColumns}
          filename={`BubblePal商品列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal用户列表导出"
          total={listProductState.total}
        />
      )}
    </>
  );
};

export default ProductListPage;
