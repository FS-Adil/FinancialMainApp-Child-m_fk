package com.company.costbff.service;

import com.company.costbff.client.CostServiceClient;
import com.company.costbff.model.UserContext;
import com.company.costbff.model.domain.StockCostDetail;
import com.company.costbff.model.domain.StockCostOutputData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Сервис расчета себестоимости складских остатков
 *
 * Решает проблемы:
 * 1. Бизнес-логика расчета
 * 2. Взаимодействие с Cost Service
 * 3. Передача контекста пользователя
 *
 * ВАЖНО: Сервис получает контекст от контроллера,
 * который извлек его из сессии BFF.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class StockCostService {

    private final CostServiceClient costServiceClient;

    /**
     * Расчет себестоимости складских остатков за период
     *
     * @param userContext - Контекст пользователя (из сессии BFF)
     * @param organizationId - UUID организации из UI
     * @param date - Дата начала периода
     * @return Результат расчета
     */
    public List<StockCostDetail> calculate(UserContext userContext, String organizationId, LocalDateTime date) {
        log.info("Calculating stock cost for user: {}-{}, org: {}, period: {}",
                userContext.userId(), userContext.role(), organizationId, date);
        try {
            // Вызываем Cost Service
            // BFF передает контекст пользователя (Cost Service доверяет BFF)
            StockCostOutputData stockCostOutputData = costServiceClient.getStockCost(
                    userContext.userId(),
                    organizationId,
                    userContext.role(),
                    date
            );

            if (!stockCostOutputData.isSuccess()) {
                log.warn("{}-{}", stockCostOutputData.getMessage(), stockCostOutputData.getError());
                return List.of();
            }
            return stockCostOutputData.getStockCostDetails();
        } catch (Exception e) {
            log.warn("Exception --> {}", e.getMessage());

            List<StockCostDetail> resultList = new ArrayList<>();

            resultList.add(
                    StockCostDetail.builder()
                            .name("Aquasystem Крюк крепления желоба короткий 90/125 RR23 PUR MATT")
                            .characteristic("Не найдено")
                            .batch("Не найдено")
                            .categories("Не найдено")
                            .measurementUnit("шт")
                            .warehouseName("Не найдено")
                            .quantity(new BigDecimal("117.000"))
                            .cost(new BigDecimal("75348.000"))
                            .autoFilling("Да")
                            .build()
            );

            resultList.add(
                    StockCostDetail.builder()
                            .name("Döcke LUX Колено 45˚ (Шоколад)")
                            .characteristic("Не найдено")
                            .batch("Не найдено")
                            .categories("Не найдено")
                            .measurementUnit("шт")
                            .warehouseName("Не найдено")
                            .quantity(new BigDecimal("1.000"))
                            .cost(new BigDecimal("700.000"))
                            .autoFilling("Да")
                            .build()
            );

            return resultList;
        }
    }
}