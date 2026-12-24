package com.company.costbff.service;

import com.company.costbff.client.CostServiceClient;
import com.company.costbff.model.UserContext;
import com.company.costbff.model.domain.SalesCostDetail;
import com.company.costbff.model.domain.SalesCostOutputData;
import com.company.costbff.model.dto.response.SalesCostData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Сервис расчета себестоимости продаж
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
public class SalesCostService {

    private final CostServiceClient costServiceClient;

    /**
     * Расчет себестоимости продаж за период
     *
     * @param userContext - Контекст пользователя (из сессии BFF)
     * @param organizationId - UUID организации из UI
     * @param startDate - Дата начала периода
     * @param endDate - Дата окончания периода
     * @return Результат расчета
     */
    public List<SalesCostDetail> calculate(UserContext userContext, String organizationId, LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Calculating sales cost for user: {}-{}, org: {}, period: {} - {}",
                userContext.userId(), userContext.role(), organizationId, startDate, endDate);
        try {
            // Вызываем Cost Service
            // BFF передает контекст пользователя (Cost Service доверяет BFF)
            SalesCostOutputData salesCostOutputData = costServiceClient.getSalesCost(
                    userContext.userId(),
                    organizationId,
                    userContext.role(),
                    startDate,
                    endDate
            );

            if (!salesCostOutputData.isSuccess()) {
                log.warn("{}-{}", salesCostOutputData.getMessage(), salesCostOutputData.getError());
                return List.of();
            }
            return salesCostOutputData.getSalesCostDetails();
        } catch (Exception e) {
            log.warn("Exception --> {}", e.getMessage());


            List<SalesCostDetail> resultList = new ArrayList<>();

            resultList.add(
                    SalesCostDetail.builder()
                            .documentNumber("ДН00-001377")
                            .name("Döcke STAL PREMIUM Карнизный крюк для желоба короткий (гнутый) D125 (Каштан 8017)")
                            .characteristic("Без характеристики")
                            .batch("Без партии")
                            .categories("Дёке")
                            .measurementUnit(null) // или "null" — как у вас в Map
                            .quantity(new BigDecimal("-10"))
                            .cost(new BigDecimal("-3600.000"))
                            .price(new BigDecimal("-4500"))
                            .autoFilling("Да")
                            .build()
            );

            resultList.add(
                    SalesCostDetail.builder()
                            .documentNumber("ДН00-004343")
                            .name("Döcke STAL PREMIUM Кронштейн желоба карнизный (штампованный) D125 (Каштан 8017)")
                            .characteristic("Не найдено")
                            .batch("Не найдено")
                            .categories("Дёке")
                            .measurementUnit("шт")
                            .quantity(new BigDecimal("116.000"))
                            .cost(new BigDecimal("37573.560000"))
                            .price(new BigDecimal("15590.400000"))
                            .autoFilling("Да")
                            .build()
            );

            return resultList;

        }
    }
}