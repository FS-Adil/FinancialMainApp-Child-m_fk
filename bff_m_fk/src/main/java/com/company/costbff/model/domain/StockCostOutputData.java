package com.company.costbff.model.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StockCostOutputData {
    private List<StockCostDetail> stockCostDetails;
    private boolean success;
    private String message;
    private String error;
}
