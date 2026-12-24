package com.company.costbff.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Тело ответа для UI: { items, total }.
 * Оборачивается в ApiResponse.success(...) → { success: true, data: { items, total } }.
 *
 * Все вычисления (profit, profitability, totalCost, total.*) — здесь, на BFF.
 * UI только отображает.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalesCostData {

    private List<Item> items;
    private Total total;

    /**
     * Позиция продажи.
     * Имена полей совпадают с тем, что читает UI (SalesCostTable).
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Item {

        private String documentNumber;

        private String name;
        private String characteristic;
        private String batch;
        private String categories;
        private String measurementUnit;

        private BigDecimal quantity;
        private BigDecimal price;
        private BigDecimal unitPrice;      // цена за единицу
        private BigDecimal cost;
        private BigDecimal unitCost;       // себестоимость за единицу


        private String autoFilling;

        private BigDecimal profit;         // = price - cost
        private BigDecimal profitability;  // = profit / cost * 100 (0 если cost <= 0)
    }

    /**
     * Итоги. UI ожидает именно эти поля в футере таблицы.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Total {
        private BigDecimal totalQuantity;      // sum(quantity)
        private BigDecimal totalCost;          // sum(cost)
        private BigDecimal totalRevenue;       // sum(price)
        private BigDecimal totalProfit;        // totalRevenue - totalCost
        private BigDecimal avgProfitability;   // totalProfit / totalRevenue * 100
    }
}