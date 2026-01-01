package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsApiCallLog;
import java.util.Map;

/**
 * 数据服务API调用日志服务接口
 */
public interface DsApiCallLogService extends IService<DsApiCallLog> {
    
    /**
     * 分页查询调用日志
     */
    Page<DsApiCallLog> pageList(Page<DsApiCallLog> page, Long apiId, Long appId, Integer status);
    
    /**
     * 记录API调用日志
     */
    void logApiCall(DsApiCallLog log);
    
    /**
     * 获取API调用统计
     */
    Map<String, Object> getApiStatistics(Long apiId, String startDate, String endDate);
    
    /**
     * 获取应用调用统计
     */
    Map<String, Object> getAppStatistics(Long appId, String startDate, String endDate);
}

