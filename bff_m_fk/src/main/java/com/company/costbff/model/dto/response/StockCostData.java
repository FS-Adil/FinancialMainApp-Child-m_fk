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
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StockCostData {

    private List<Item> items;
    private Total total;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Item {
        private String name;
        private String characteristic;
        private String batch;
        private String measurementUnit;
        private String categories;
        private String warehouseName;

        private BigDecimal quantity;
        private BigDecimal cost;
        private BigDecimal unitCost;

        private String autoFilling;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Total {
        private BigDecimal totalQuantity;
        private BigDecimal totalCost;
    }
}