import bffApi from '../api/bffApi';
import dayjs from 'dayjs';

/**
 * Сервис для расчета себестоимости.
 *
 * Вся бизнес-логика (profit, profitability, totalCost, total.*) — на BFF.
 * UI только отправляет запрос и возвращает готовый { items, total }.
 *
 * Формат ответа BFF:
 *   { success: true, data: { items: [...], total: {...} } }
 */
class CostService {
  /**
   * Расчет себестоимости продаж за период.
   *
   * @param {string} startDate - YYYY-MM-DD
   * @param {string} endDate   - YYYY-MM-DD
   * @param {string} organizationId
   * @returns {Promise<{ items: Array, total: Object }>}
   */
  async calculateSalesCost(startDate, endDate, organizationId) {
    if (!startDate || !endDate) {
      throw new Error('Не указан период отчета');
    }
    if (dayjs(endDate).isBefore(dayjs(startDate))) {
      throw new Error('Дата окончания периода не может быть раньше даты начала');
    }
    if (!organizationId) {
      console.warn('⚠️ OrganizationId не указан');
    }

    const response = await bffApi.post('/api/cost/sales', {
      startDate: dayjs(startDate).format('YYYY-MM-DD') + 'T00:00:00',
      endDate: dayjs(endDate).format('YYYY-MM-DD') + 'T23:59:59',
      organizationId,
    });

    return this.extractData(response);
  }

  /**
   * Расчет себестоимости остатков на дату.
   *
   * @param {string} date - YYYY-MM-DD
   * @param {string} organizationId
   * @returns {Promise<{ items: Array, total: Object }>}
   */
  async calculateStockCost(date, organizationId) {
    if (!date) {
      throw new Error('Не указана дата остатков');
    }
    if (!organizationId) {
      console.warn('⚠️ OrganizationId не указан');
    }

    const response = await bffApi.post('/api/cost/stocks', {
      date: dayjs(date).format('YYYY-MM-DD') + 'T23:59:59',
      organizationId,
    });

    return this.extractData(response);
  }

  /**
   * Извлекает { items, total } из ответа BFF.
   * Поддерживает только контракт { success, data: { items, total } }.
   *
   * @param {Object} response - axios response
   * @returns {{ items: Array, total: Object }}
   */
  extractData(response) {
    const body = response?.data;

    if (!body) {
      throw new Error('Пустой ответ от сервера');
    }

    if (body.success === false) {
      throw new Error(body.message || body.error || 'Ошибка на стороне сервера');
    }

    const data = body.data ?? body;

    if (!Array.isArray(data?.items)) {
      throw new Error('Неожиданный формат ответа от сервера: отсутствует items');
    }

    return {
      items: data.items,
      total: data.total ?? null,
    };
  }
}

export default new CostService();