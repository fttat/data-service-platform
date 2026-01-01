package com.dsp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 查询请求DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QueryRequestDTO {
    
    /**
     * 数据源ID
     */
    private Long datasourceId;
    
    /**
     * 查询语句（SQL或其他查询语言）
     */
    private String query;
    
    /**
     * 当前页
     */
    private Integer current;
    
    /**
     * 每页大小
     */
    private Integer size;
    
    /**
     * 最大返回行数（用于预览）
     */
    private Integer maxRows;
}

