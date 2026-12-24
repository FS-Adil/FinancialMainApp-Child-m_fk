package com.company.costbff.model.mapper;

import com.company.costbff.model.domain.SalesCostDetail;
import com.company.costbff.model.domain.StockCostDetail;
import com.company.costbff.model.dto.response.SalesCostData;
import com.company.costbff.model.dto.response.StockCostData;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Преобразование доменных моделей в DTO для UI.
 *
 * ВАЖНО: из data-сервиса price и cost приходят УЖЕ за количество (общие).
 *   - price = unitPrice * quantity
 *   - cost  = unitCost  * quantity
 *
 * Поэтому:
 *   - unitPrice = price / quantity
 *   - unitCost  = cost  / quantity
 *   - total.totalCost    = sum(cost)   (без умножения на quantity)
 *   - total.totalRevenue = sum(price)  (без умножения на quantity)
 *   - profit        = price - cost              (общая прибыль по строке)
 *   - profitability = profit / cost * 100       (0 если cost <= 0)
 */
@Component
public class CostResponseMapper {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final int SCALE = 2;

    // ==================== SALES ====================

    public SalesCostData toSalesData(List<SalesCostDetail> details) {
        List<SalesCostData.Item> items = details.stream()
                .map(this::toSalesItem)
                .toList();

        BigDecimal totalQuantity = BigDecimal.ZERO;
        BigDecimal totalCost = BigDecimal.ZERO;
        BigDecimal totalRevenue = BigDecimal.ZERO;

        for (SalesCostData.Item item : items) {
            totalQuantity = totalQuantity.add(nz(item.getQuantity()));
            totalCost = totalCost.add(nz(item.getCost()));
            totalRevenue = totalRevenue.add(nz(item.getPrice()));
        }

        BigDecimal totalProfit = totalRevenue.subtract(totalCost);
        BigDecimal avgProfitability = totalRevenue.compareTo(BigDecimal.ZERO) > 0
                ? totalProfit.multiply(HUNDRED).divide(totalRevenue, SCALE, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        return SalesCostData.builder()
                .items(items)
                .total(SalesCostData.Total.builder()
                        .totalQuantity(scale(totalQuantity))
                        .totalCost(scale(totalCost))
                        .totalRevenue(scale(totalRevenue))
                        .totalProfit(scale(totalProfit))
                        .avgProfitability(avgProfitability)
                        .build())
                .build();
    }

    private SalesCostData.Item toSalesItem(SalesCostDetail d) {
        BigDecimal qty = nz(d.getQuantity());
        BigDecimal price = nz(d.getPrice());   // общая стоимость позиции
        BigDecimal cost = nz(d.getCost());     // общая себестоимость позиции

        // Цена/себестоимость за единицу = общая / количество
        BigDecimal unitPrice = divideSafe(price, qty);
        BigDecimal unitCost = divideSafe(cost, qty);

        // Прибыль по строке = общая стоимость - общая себестоимость
        BigDecimal profit = scale(price.subtract(cost));
        BigDecimal profitability = cost.compareTo(BigDecimal.ZERO) > 0
                ? profit.multiply(HUNDRED).divide(cost, SCALE, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        return SalesCostData.Item.builder()
                .documentNumber(d.getDocumentNumber())
                .name(d.getName())
                .characteristic(d.getCharacteristic())
                .batch(d.getBatch())
                .categories(d.getCategories())
                .measurementUnit(normalizeUnit(d.getMeasurementUnit()))
                .quantity(qty)
                .price(price)
                .unitPrice(unitPrice)
                .cost(cost)
                .unitCost(unitCost)
                .autoFilling(d.getAutoFilling() != null ? d.getAutoFilling() : "Да")
                .profit(profit)
                .profitability(profitability)
                .build();
    }

    // ==================== STOCK ====================

    public StockCostData toStocksData(List<StockCostDetail> details) {
        List<StockCostData.Item> items = details.stream()
                .map(this::toStockItem)
                .toList();

        BigDecimal totalQuantity = BigDecimal.ZERO;
        BigDecimal totalCost = BigDecimal.ZERO;

        for (StockCostData.Item item : items) {
            totalQuantity = totalQuantity.add(nz(item.getQuantity()));
            totalCost = totalCost.add(nz(item.getCost()));
        }

        return StockCostData.builder()
                .items(items)
                .total(StockCostData.Total.builder()
                        .totalQuantity(scale(totalQuantity))
                        .totalCost(scale(totalCost))
                        .build())
                .build();
    }

    private StockCostData.Item toStockItem(StockCostDetail d) {
        BigDecimal qty = nz(d.getQuantity());
        BigDecimal cost = nz(d.getCost());     // общая себестоимость остатка
        BigDecimal unitCost = divideSafe(cost, qty);

        return StockCostData.Item.builder()
                .name(d.getName())
                .characteristic(d.getCharacteristic())
                .batch(d.getBatch())
                .measurementUnit(normalizeUnit(d.getMeasurementUnit()))
                .categories(d.getCategories())
                .warehouseName(d.getWarehouseName())
                .quantity(qty)
                .cost(cost)
                .unitCost(unitCost)
                .autoFilling(d.getAutoFilling() != null ? d.getAutoFilling() : "Да")
                .build();
    }

    // ==================== HELPERS ====================

    private BigDecimal nz(BigDecimal v) {
        return v != null ? v : BigDecimal.ZERO;
    }

    private BigDecimal scale(BigDecimal v) {
        return v.setScale(SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Деление с защитой от нуля: если qty == 0 → 0.
     */
    private BigDecimal divideSafe(BigDecimal total, BigDecimal qty) {
        if (qty == null || qty.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        return total.divide(qty, SCALE, RoundingMode.HALF_UP);
    }

    /**
     * "null" → "шт", пустые → "шт".
     */
    private String normalizeUnit(String unit) {
        if (unit == null || unit.isBlank() || "null".equalsIgnoreCase(unit)) {
            return "шт";
        }
        return unit;
    }
}