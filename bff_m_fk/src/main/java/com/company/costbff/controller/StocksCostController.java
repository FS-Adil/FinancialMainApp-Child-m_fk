package com.company.costbff.controller;

import com.company.costbff.model.domain.StockCostDetail;
import com.company.costbff.model.dto.request.StocksCostRequest;
import com.company.costbff.model.dto.response.ApiResponse;
import com.company.costbff.model.dto.response.StockCostData;
import com.company.costbff.model.mapper.CostResponseMapper;
import com.company.costbff.service.SessionService;
import com.company.costbff.service.StockCostService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Контроллер расчета себестоимости складских остатков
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
public class StocksCostController {

    private final StockCostService stockCostService;
    private final CostResponseMapper mapper;
    private final SessionService sessionService;

    @PostMapping("/stocks")
    public ResponseEntity<?> calculateStocksCost(
            @Valid @RequestBody StocksCostRequest request,
            HttpServletRequest httpRequest) {

        String orgUUID;

        try {
            LocalDateTime dateTime = request.date();

            // BFF САМ получает контекст пользователя из сессии
            var userContext = sessionService.getUserContext(httpRequest);

            String contextOrganizationId = userContext.organizationId();

            log.info("Stocks cost calculation requested: user={}, org={}, date={}",
                    userContext.userId(), contextOrganizationId, dateTime);

            if (contextOrganizationId.equals("Admin_plus")) {
                orgUUID = request.organizationId();
            } else if (contextOrganizationId.equals(request.organizationId())) {
                orgUUID = contextOrganizationId;
            } else {
                return ResponseEntity.status(500).body(
                        Map.of("error", "Пользователь не привязан к организации")
                );
            }

            List<StockCostDetail> stockCostDetails = stockCostService.calculate(
                    userContext,
                    orgUUID,
                    dateTime
            );

            if (stockCostDetails.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error("Нет данных сервере, обратитесь к поставщику данных!"));
            }

            StockCostData data = mapper.toStocksData(
                    stockCostDetails
            );

            return ResponseEntity.ok(ApiResponse.success(data));

        } catch (SessionService.SessionNotFoundException e) {
            return ResponseEntity.status(401).body(
                    Map.of("error", "Не авторизован")
            );
        } catch (Exception e) {
            log.error("Error calculating stocks cost", e);
            return ResponseEntity.status(500).body(
                    Map.of("error", "Ошибка при расчете себестоимости складских остатков")
            );
        }
    }
}