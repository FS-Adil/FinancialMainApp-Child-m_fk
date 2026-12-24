import { Table, Button, Card, Statistic, Row, Col, Tag, Space, Typography } from 'antd';
import {
  FileExcelOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  MinusOutlined,
} from '@ant-design/icons';
import { exportToExcel } from '../../../utils/exportToExcel';
import { XSSProtection } from '../../../utils/xssProtection';

const { Text } = Typography;

/**
 * Таблица результатов расчета себестоимости продаж.
 *
 * Все итоги (total.*) приходят с BFF.
 * UI только форматирует числа для отображения.
 *
 * @param {Object} props
 * @param {Array}  props.data    - массив items от BFF
 * @param {Object} props.total   - объект total от BFF
 * @param {boolean} props.loading
 */
const SalesCostTable = ({ data = [], total = null, loading = false, organizationName = null}) => {
  const formatNumber = (value, fractionDigits = 2) =>
    Number(value || 0).toLocaleString('ru-RU', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });

  const formatCurrency = (value) => `${formatNumber(value, 2)} ₽`;
  const formatPercent = (value) => `${formatNumber(value, 2)}%`;

  /** Число со знаком и цветом: отрицательное — красное, положительное — зелёное */
  const renderSigned = (value, formatter = formatCurrency) => {
    const num = Number(value || 0);
    const color = num < 0 ? '#cf1322' : num > 0 ? '#3f8600' : '#8c8c8c';
    return <span style={{ color }}>{formatter(num)}</span>;
  };

  /** Рентабельность с иконкой и цветом */
  const renderProfitability = (value) => {
    const num = Number(value || 0);
    const color = num < 0 ? '#cf1322' : num > 0 ? '#3f8600' : '#8c8c8c';
    const Icon = num < 0 ? ArrowDownOutlined : num > 0 ? ArrowUpOutlined : MinusOutlined;
    return (
      <Space size={4} style={{ color }}>
        <Icon />
        <span>{formatPercent(num)}</span>
      </Space>
    );
  };

  const columns = [
    {
      title: 'Документ',
      dataIndex: 'documentNumber',
      key: 'documentNumber',
      width: 140,
      fixed: 'left',
      render: (value) => (
        <Text code style={{ fontSize: 12 }}>
          {XSSProtection.escapeHTML(value || '—')}
        </Text>
      ),
    },
    {
      title: 'Наименование',
      dataIndex: 'name',
      key: 'name',
      width: 320,
      fixed: 'left',
      render: (value) => XSSProtection.escapeHTML(value || ''),
    },
    {
      title: 'Характеристика',
      dataIndex: 'characteristic',
      key: 'characteristic',
      width: 140,
      render: (value) => XSSProtection.escapeHTML(value || '—'),
    },
    {
      title: 'Партия',
      dataIndex: 'batch',
      key: 'batch',
      width: 120,
      render: (value) => {
        const text = value || '—';
        const isNotFound = text === 'Не найдено';
        return isNotFound
          ? <Tag color="warning">{XSSProtection.escapeHTML(text)}</Tag>
          : XSSProtection.escapeHTML(text);
      },
    },
    {
      title: 'Категория',
      dataIndex: 'categories',
      key: 'categories',
      width: 120,
      render: (value) => XSSProtection.escapeHTML(value || '—'),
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
      title: 'Кол-во',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 110,
      align: 'right',
      render: (value) => renderSigned(value, (v) => formatNumber(v, 3)),
    },
    {
      title: 'Цена за ед.',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 130,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      title: 'Стоимость',
      dataIndex: 'price',
      key: 'price',
      width: 140,
      align: 'right',
      render: (value) => renderSigned(value),
    },
    {
      title: 'Себест. за ед.',
      dataIndex: 'unitCost',
      key: 'unitCost',
      width: 130,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      title: 'Себестоимость',
      dataIndex: 'cost',
      key: 'cost',
      width: 150,
      align: 'right',
      render: (value) => renderSigned(value),
    },
    {
      title: 'Прибыль',
      dataIndex: 'profit',
      key: 'profit',
      width: 140,
      align: 'right',
      render: (value) => renderSigned(value),
    },
    {
      title: 'Рентабельность',
      dataIndex: 'profitability',
      key: 'profitability',
      width: 150,
      align: 'right',
      render: (value) => renderProfitability(value),
    },
    {
      title: 'Автозаполнение',
      dataIndex: 'autoFilling',
      key: 'autoFilling',
      width: 130,
      align: 'center',
      render: (value) =>
        value
          ? <Tag color="blue">{XSSProtection.escapeHTML(value)}</Tag>
          : '—',
    },
  ];

  /* ---------- Сводные карточки (total) ---------- */
  const renderSummary = () => {
    if (!total) return null;

    return (
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Количество"
              value={Number(total.totalQuantity || 0)}
              precision={3}
              valueStyle={{ fontSize: 18 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Выручка"
              value={Number(total.totalRevenue || 0)}
              precision={2}
              suffix="₽"
              valueStyle={{
                fontSize: 18,
                color: Number(total.totalRevenue) < 0 ? '#cf1322' : '#3f8600',
              }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Себестоимость"
              value={Number(total.totalCost || 0)}
              precision={2}
              suffix="₽"
              valueStyle={{ fontSize: 18 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Прибыль / Рентабельность"
              value={Number(total.totalProfit || 0)}
              precision={2}
              suffix="₽"
              valueStyle={{
                fontSize: 18,
                color: Number(total.totalProfit) < 0 ? '#cf1322' : '#3f8600',
              }}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Ср. рентабельность: {formatPercent(total.avgProfitability)}
            </Text>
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
        <h3 style={{ margin: 0 }}>Детализация расчета</h3>
        <Button
          type="primary"
          icon={<FileExcelOutlined />}
          onClick={() => exportToExcel(data, 'Маржа', organizationName)}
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
        scroll={{ x: 1900, y: 'calc(100vh - 480px)' }}
        pagination={false}
        rowKey={(record) => record.id || record.documentNumber || record.name}
        size="middle"
        locale={{ emptyText: 'Нет данных' }}
      />
    </div>
  );
};

export default SalesCostTable;