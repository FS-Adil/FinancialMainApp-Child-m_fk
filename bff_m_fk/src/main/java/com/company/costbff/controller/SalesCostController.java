package com.company.costbff.controller;

import com.company.costbff.model.domain.SalesCostDetail;
import com.company.costbff.model.dto.request.SalesCostRequest;
import com.company.costbff.model.dto.response.ApiResponse;
import com.company.costbff.model.dto.response.SalesCostData;
import com.company.costbff.model.mapper.CostResponseMapper;
import com.company.costbff.service.SessionService;
import com.company.costbff.service.SalesCostService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Контроллер расчета себестоимости продаж
 *
 * Решает проблемы:
 * 1. Прием запроса от фронтенда
 * 2. Валидация входных данных
 * 3. Получение контекста пользователя из сессии
 * 4. Передача контекста в сервис расчета
 *
 * ВАЖНО: BFF игнорирует любые userId/orgId от клиента!
 * Identity берется ИСКЛЮЧИТЕЛЬНО из сессии BFF.
 */
@Slf4j
@RestController
@RequestMapping("/api/cost")
@RequiredArgsConstructor
public class SalesCostController {

    private final SalesCostService salesCostService;
    private final CostResponseMapper mapper;
    private final SessionService sessionService;

    @PostMapping("/sales")
    public ResponseEntity<?> calculateSalesCost(
            @Valid @RequestBody SalesCostRequest request,
            HttpServletRequest httpRequest) {

        String orgUUID;

        try {
            LocalDateTime startDateTime = request.startDate();
            LocalDateTime endDateTime = request.endDate();

            // Проверка что startDate <= endDate
            if (startDateTime.isAfter(endDateTime)) {
                return ResponseEntity.badRequest().body(
                        Map.of("error", "Дата начала не может быть позже даты окончания")
                );
            }

            // BFF САМ получает контекст пользователя из сессии
            var userContext = sessionService.getUserContext(httpRequest);

            String contextOrganizationId = userContext.organizationId();

            log.info("Sales cost calculation requested: user={}, org={}, period={} to {}",
                    userContext.userId(), contextOrganizationId, startDateTime, endDateTime);

            if (contextOrganizationId.equals("Admin_plus")) {
                orgUUID = request.organizationId();
            } else if (contextOrganizationId.equals(request.organizationId())) {
                orgUUID = contextOrganizationId;
            } else {
                return ResponseEntity.status(500).body(
                        Map.of("error", "Пользователь не привязан к организации")
                );
            }

            List<SalesCostDetail> salesCostDetails = salesCostService.calculate(
                    userContext,
                    orgUUID,
                    startDateTime,
                    endDateTime
            );

            if (salesCostDetails.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error("Нет данных сервере, обратитесь к поставщику данных!"));
            }

            SalesCostData data = mapper.toSalesData(
                    salesCostDetails
            );

            return ResponseEntity.ok(ApiResponse.success(data));

        } catch (SessionService.SessionNotFoundException e) {
            return ResponseEntity.status(401).body(
                    Map.of("error", "Не авторизован")
            );
        } catch (Exception e) {
            log.error("Error calculating sales cost", e);
            return ResponseEntity.status(500).body(
                    Map.of("error", "Ошибка при расчете себестоимости продаж")
            );
        }
    }
}