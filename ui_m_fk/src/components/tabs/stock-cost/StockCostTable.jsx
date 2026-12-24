import { Table, Button, Card, Statistic, Row, Col, Tag, Space, Typography } from 'antd';
import { FileExcelOutlined, WarningOutlined } from '@ant-design/icons';
import { exportToExcel } from '../../../utils/exportToExcel';
import { XSSProtection } from '../../../utils/xssProtection';

const { Text } = Typography;

/**
 * Таблица результатов расчета себестоимости остатков.
 *
 * Все итоги (total.*) приходят с BFF.
 *
 * @param {Object} props
 * @param {Array}  props.data
 * @param {Object} props.total
 * @param {boolean} props.loading
 */
const StockCostTable = ({ data = [], total = null, loading = false, organizationName = null}) => {
  const formatNumber = (value, fractionDigits = 2) =>
    Number(value || 0).toLocaleString('ru-RU', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });

  const formatCurrency = (value) => `${formatNumber(value, 2)} ₽`;

  /** Рендер «не найдено / пусто» — серым курсивом */
  const renderOptional = (value) => {
    if (value === null || value === undefined || value === '') {
      return <Text type="secondary">—</Text>;
    }
    if (value === 'Не найдено') {
      return (
        <Tag icon={<WarningOutlined />} color="warning">
          Не найдено
        </Tag>
      );
    }
    return XSSProtection.escapeHTML(value);
  };

  const columns = [
    {
      title: 'Наименование',
      dataIndex: 'name',
      key: 'name',
      width: 340,
      fixed: 'left',
      render: (value) => XSSProtection.escapeHTML(value || ''),
    },
    {
      title: 'Характеристика',
      dataIndex: 'characteristic',
      key: 'characteristic',
      width: 150,
      fixed: 'left',
      render: renderOptional,
    },
    {
      title: 'Партия',
      dataIndex: 'batch',
      key: 'batch',
      width: 150,
      fixed: 'left',
      render: renderOptional,
    },
    {
      title: 'Категория',
      dataIndex: 'categories',
      key: 'categories',
      width: 130,
      render: renderOptional,
    },
    {
      title: 'Склад',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
      width: 150,
      render: renderOptional,
    },
    {
      title: 'Ед. изм.',
      dataIndex: 'measurementUnit',
      key: 'measurementUnit',
      width: 90,
      align: 'center',
      render: (value) => XSSProtection.escapeHTML(value || '—'),
    },
    {
      title: 'Остаток',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 120,
      align: 'right',
      render: (value) => formatNumber(value, 3),
    },
    {
      title: 'Себест. за ед.',
      dataIndex: 'unitCost',
      key: 'unitCost',
      width: 140,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      title: 'Общая себестоимость',
      dataIndex: 'cost',
      key: 'cost',
      width: 180,
      align: 'right',
      render: (value) => <strong>{formatCurrency(value)}</strong>,
    },
    {
      title: 'Автозаполнение',
      dataIndex: 'autoFilling',
      key: 'autoFilling',
      width: 140,
      align: 'center',
      render: (value) =>
        value ? <Tag color="blue">{XSSProtection.escapeHTML(value)}</Tag> : '—',
    },
  ];

  /* ---------- Сводные карточки (total) ---------- */
  const renderSummary = () => {
    if (!total) return null;

    return (
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <Card size="small">
            <Statistic
              title="Позиций"
              value={data.length}
              valueStyle={{ fontSize: 20 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card size="small">
            <Statistic
              title="Общий остаток"
              value={Number(total.totalQuantity || 0)}
              precision={3}
              valueStyle={{ fontSize: 20 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card size="small">
            <Statistic
              title="Общая себестоимость"
              value={Number(total.totalCost || 0)}
              precision={2}
              suffix="₽"
              valueStyle={{ fontSize: 20, color: '#1677ff' }}
            />
          </Card>
        </Col>
      </Row>
    );
  };

  /* ---------- Пустое состояние ---------- */
  if (!data.length && !loading) {
    return (
      <div
        style={{
          padding: '24px',
          textAlign: 'center',
          background: '#fafafa',
          borderRadius: '8px',
          border: '1px dashed #d9d9d9',
        }}
      >
        <p style={{ margin: 0, color: '#666' }}>Нет данных для отображения</p>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <h3 style={{ margin: 0 }}>Остатки: себестоимость</h3>
        <Button
          type="primary"
          icon={<FileExcelOutlined />}
          onClick={() => exportToExcel(data, 'Остатки', organizationName)}
          disabled={!data.length}
        >
          Экспорт в Excel
        </Button>
      </div>

      {renderSummary()}

      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        scroll={{ x: 1700, y: 'calc(100vh - 480px)' }}
        pagination={false}
        rowKey={(record) =>
          record.id ||
          record.productId ||
          `${record.name}|${record.batch}|${record.characteristic}`
        }
        size="middle"
        locale={{ emptyText: 'Нет данных' }}
      />
    </div>
  );
};

export default StockCostTable;