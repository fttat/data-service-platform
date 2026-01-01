package com.dsp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * 查询结果DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QueryResultDTO {
    
    /**
     * 列信息
     */
    private List<ColumnInfo> columns;
    
    /**
     * 数据行
     */
    private List<Map<String, Object>> rows;
    
    /**
     * 总行数
     */
    private Long total;
    
    /**
     * 执行时间（毫秒）
     */
    private Long executionTime;
    
    /**
     * 是否成功
     */
    private Boolean success;
    
    /**
     * 错误信息
     */
    private String errorMessage;
    
    /**
     * 列信息
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ColumnInfo {
        /**
         * 列名
         */
        private String name;
        
        /**
         * 列类型
         */
        private String type;
        
        /**
         * 列标签（显示名称）
         */
        private String label;
    }
}

