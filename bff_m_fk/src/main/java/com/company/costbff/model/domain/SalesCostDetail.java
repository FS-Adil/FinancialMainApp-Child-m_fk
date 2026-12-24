package com.company.costbff.model.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalesCostDetail {
    private String documentNumber;
    private String name;
    private String characteristic;
    private String batch;
    private String categories;
    private String measurementUnit;
    private BigDecimal quantity;
    private BigDecimal cost;
    private BigDecimal price;
    private String autoFilling;
}