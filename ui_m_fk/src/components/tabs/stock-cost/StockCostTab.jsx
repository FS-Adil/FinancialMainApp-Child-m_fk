import { useState } from 'react';
import { Card, Space } from 'antd';
import StockCostForm from './StockCostForm';
import StockCostTable from './StockCostTable';
import costService from '../../../services/costService';
import LoadingSpinner from '../../shared/LoadingSpinner';
import ErrorMessage from '../../shared/ErrorMessage';
import EmptyState from '../../shared/EmptyState';

/**
 * Вкладка "Себестоимость остатков".
 *
 * Вся бизнес-логика — на BFF. UI только отображает { items, total }.
 */
const StockCostTab = () => {
  const [state, setState] = useState('idle');
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null);
  const [error, setError] = useState(null);
  const [currentDate, setCurrentDate] = useState(null);

  const getOrganizationId = () => import.meta.env.VITE_ORGANIZATION_ID || '';
  const getOrganizationName = () =>
    import.meta.env.VITE_ORGANIZATION_NAME || 'ООО "Компания"';

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
  };

  const handleCalculate = async (date) => {
    setState('loading');
    setError(null);
    setCurrentDate(date);

    try {
      const organizationId = getOrganizationId();
      const result = await costService.calculateStockCost(date, organizationId);

      setItems(result.items);
      setTotal(result.total);
      setState('success');
    } catch (err) {
      setError(err.message || 'Ошибка при расчете себестоимости остатков');
      setState('error');
    }
  };

  const handleRetry = () => {
    if (currentDate) {
      handleCalculate(currentDate);
    }
  };

  return (
    <div className="tab-panel">
      <div className="panel-header">
        <h2>Расчет себестоимости остатков</h2>
        <p className="panel-description">
          Выберите дату для расчета себестоимости остатков на складе
        </p>
      </div>

      <StockCostForm
        onCalculate={handleCalculate}
        loading={state === 'loading'}
      />

      <div className="panel-content">
        {state === 'loading' && (
          <LoadingSpinner message="Выполняется расчет себестоимости остатков..." />
        )}

        {state === 'error' && (
          <ErrorMessage message={error} onRetry={handleRetry} />
        )}

        {state === 'success' && items.length > 0 && (
          <Card
            title="Результаты расчета"
            extra={
              <Space separator="|" size={4}>
                <span>
                  <strong>Организация:</strong> {getOrganizationName()}
                </span>
                <span>
                  <strong>Дата:</strong> {formatDate(currentDate)}
                </span>
                <span>
                  <strong>Всего записей:</strong> {items.length}
                </span>
              </Space>
            }
            style={{ marginTop: 16 }}
          >
            <StockCostTable
              data={items}
              total={total}
              loading={false}
              organizationName={getOrganizationName()}
            />
          </Card>
        )}

        {state === 'success' && items.length === 0 && (
          <EmptyState message="Остатков на выбранную дату не найдено" />
        )}

        {state === 'idle' && (
          <EmptyState message="Выберите дату и нажмите 'Рассчитать'" />
        )}
      </div>
    </div>
  );
};

export default StockCostTab;