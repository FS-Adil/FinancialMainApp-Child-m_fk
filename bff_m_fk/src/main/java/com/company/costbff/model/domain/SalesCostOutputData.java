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
public class SalesCostOutputData {
    private List<SalesCostDetail> salesCostDetails;
    private boolean success;
    private String message;
    private String error;
}
