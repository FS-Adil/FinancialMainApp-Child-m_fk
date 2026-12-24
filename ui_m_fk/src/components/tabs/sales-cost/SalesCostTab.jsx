import { useState } from 'react';
import { Card, Space } from 'antd';
import SalesCostForm from './SalesCostForm';
import SalesCostTable from './SalesCostTable';
import costService from '../../../services/costService';
import LoadingSpinner from '../../shared/LoadingSpinner';
import ErrorMessage from '../../shared/ErrorMessage';
import EmptyState from '../../shared/EmptyState';

/**
 * Вкладка "Себестоимость продаж".
 *
 * Вся бизнес-логика — на BFF. UI:
 *   1. Отправляет запрос через costService
 *   2. Получает { items, total }
 *   3. Кладет в state и отображает
 *
 * Никаких reduce / calculateMetaData — только отображение.
 */
const SalesCostTab = () => {
  const [state, setState] = useState('idle'); // idle | loading | error | success
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null);
  const [error, setError] = useState(null);
  const [currentParams, setCurrentParams] = useState(null);

  const getOrganizationId = () => import.meta.env.VITE_ORGANIZATION_ID || '';
  const getOrganizationName = () =>
    import.meta.env.VITE_ORGANIZATION_NAME || 'ООО "Компания"';

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
  };

  const getFormattedPeriod = () => {
    if (!currentParams) return '';
    return `${formatDate(currentParams.startDate)} - ${formatDate(currentParams.endDate)}`;
  };

  const handleCalculate = async (startDate, endDate) => {
    setState('loading');
    setError(null);
    setCurrentParams({ startDate, endDate });

    try {
      const organizationId = getOrganizationId();
      const result = await costService.calculateSalesCost(
        startDate,
        endDate,
        organizationId
      );

      setItems(result.items);
      setTotal(result.total);
      setState('success');
    } catch (err) {
      setError(err.message || 'Ошибка при расчете себестоимости продаж');
      setState('error');
    }
  };

  const handleRetry = () => {
    if (currentParams) {
      handleCalculate(currentParams.startDate, currentParams.endDate);
    }
  };

  return (
    <div className="tab-panel">
      <div className="panel-header">
        <h2>Расчет себестоимости продаж</h2>
        <p className="panel-description">
          Выберите период для расчета себестоимости проданных товаров
        </p>
      </div>

      <SalesCostForm
        onCalculate={handleCalculate}
        loading={state === 'loading'}
      />

      <div className="panel-content">
        {state === 'loading' && (
          <LoadingSpinner message="Выполняется расчет себестоимости..." />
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
                  <strong>Период:</strong> {getFormattedPeriod()}
                </span>
                <span>
                  <strong>Всего записей:</strong> {items.length}
                </span>
              </Space>
            }
            style={{ marginTop: 16 }}
          >
            <SalesCostTable
              data={items}
              total={total}
              loading={false}
              organizationName={getOrganizationName()}
            />
          </Card>
        )}

        {state === 'success' && items.length === 0 && (
          <EmptyState message="За выбранный период продаж не найдено" />
        )}

        {state === 'idle' && (
          <EmptyState message="Выберите период и нажмите 'Рассчитать'" />
        )}
      </div>
    </div>
  );
};

export default SalesCostTab;