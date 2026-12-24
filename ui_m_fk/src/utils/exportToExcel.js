import * as XLSX from 'xlsx';

// Словарь переводов полей (ключ — как в BFF, значение — заголовок в Excel)
const FIELD_TRANSLATIONS = {
  id: 'ID',
  productId: 'Номер расходника',
  documentNumber: 'Документ',
  name: 'Наименование',
  characteristic: 'Характеристика',
  batch: 'Партия',
  categories: 'Категория',
  category: 'Категория',
  warehouseName: 'Склад',
  measurementUnit: 'Ед. измерения',
  quantity: 'Количество',
  price: 'Стоимость',
  unitPrice: 'Цена за ед.',
  cost: 'Себестоимость',
  unitCost: 'Себест. за ед.',
  totalCost: 'Общая себестоимость',
  profit: 'Прибыль',
  profitability: 'Рентабельность, %',
  autoFilling: 'Автозаполнение',
  date: 'Дата',
  organization: 'Организация',
  organizationId: 'ID организации',
};

// Порядок колонок в Excel. Ключи — как в BFF (или вычисляемые имена).
const FIELD_ORDER = [
  'documentNumber',
  'productId',
  'name',
  'characteristic',
  'batch',
  'categories',
  'warehouseName',
  'measurementUnit',
  'quantity',
  'unitPrice',        // из BFF, если есть
  'price',
  'unitCost',         // из BFF, если есть
  'cost',
  'totalCost',        // из BFF, если есть (StockCostTable)
  'profit',
  'profitability',
  'autoFilling',
];

// Вычисляемые поля — только если BFF их не отдал
const calculateAdditionalFields = (item) => {
  const additional = {};

  if (item.unitPrice == null && item.price != null && item.quantity) {
    additional.unitPrice = Number((item.price / item.quantity).toFixed(2));
  }
  if (item.unitCost == null && item.cost != null && item.quantity) {
    additional.unitCost = Number((item.cost / item.quantity).toFixed(2));
  }

  return additional;
};

// Ширина колонок: считаем по transformed-данным, ключи — русские заголовки
const calculateColumnWidths = (data) => {
  if (!data || !data.length) return {};

  const widths = {};

  const measure = (value) => {
    let str;
    if (value === null || value === undefined) str = '';
    else if (typeof value === 'number') str = value.toFixed(2);
    else if (value instanceof Date) str = value.toLocaleDateString('ru-RU');
    else str = String(value);

    let len = 0;
    for (let i = 0; i < str.length; i++) {
      // Кириллица шире латиницы
      len += /[а-яА-ЯёЁ]/.test(str[i]) ? 1.5 : 1;
    }
    return Math.min(len + 2, 50);
  };

  data.forEach((row) => {
    Object.keys(row).forEach((key) => {
      const w = measure(row[key]);
      if (!widths[key] || w > widths[key]) widths[key] = w;
    });
  });

  // Учитываем ширину заголовков
  Object.keys(widths).forEach((key) => {
    const headerW = measure(key);
    widths[key] = Math.max(widths[key], headerW, 10);
  });

  return widths;
};

// Преобразование: только поля из FIELD_ORDER, с переводом ключей
const transformDataForExport = (data) => {
  const arr = Array.isArray(data) ? data : [data];

  return arr.map((item) => {
    const additional = calculateAdditionalFields(item);
    const row = {};

    FIELD_ORDER.forEach((fieldKey) => {
      const rawValue =
        item[fieldKey] !== undefined ? item[fieldKey] : additional[fieldKey];
      if (rawValue === undefined) return;

      const header = FIELD_TRANSLATIONS[fieldKey] || fieldKey;
      row[header] = rawValue;
    });

    return row;
  });
};

const getOrganizationName = (data, fallbackName) => {
  if (Array.isArray(data) && data[0]?.organization) return data[0].organization;
  return fallbackName || 'report';
};

const formatDateTime = (date) => {
  const p = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}_` +
    `${p(date.getHours())}-${p(date.getMinutes())}-${p(date.getSeconds())}`
  );
};

export const exportToExcel = (data, filename = 'report', organizationName = null) => {
  const transformedData = transformDataForExport(data);

  // Пустые данные — создаём лист с заголовками, чтобы не падать
  if (!transformedData.length) {
    const headerRow = {};
    FIELD_ORDER.forEach((k) => {
      headerRow[FIELD_TRANSLATIONS[k] || k] = '';
    });
    transformedData.push(headerRow);
  }

  const orgName = getOrganizationName(data, organizationName);
  const dateTimeStr = formatDateTime(new Date());
  const finalFilename = `${filename}_${orgName}_${dateTimeStr}.xlsx`;

  // Явно задаём порядок колонок через header
  const header = FIELD_ORDER
    .map((k) => FIELD_TRANSLATIONS[k] || k)
    .filter((h) => Object.prototype.hasOwnProperty.call(transformedData[0], h));

  const worksheet = XLSX.utils.json_to_sheet(transformedData, { header });

  const widths = calculateColumnWidths(transformedData);
  worksheet['!cols'] = header.map((h) => ({ wch: widths[h] || 15 }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Отчет');
  XLSX.writeFile(workbook, finalFilename);

  return finalFilename;
};