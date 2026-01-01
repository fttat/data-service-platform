package com.dsp.service.impl;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsApiCallLog;
import com.dsp.mapper.DsApiCallLogMapper;
import com.dsp.service.DsApiCallLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

/**
 * 数据服务API调用日志服务实现
 */
@Slf4j
@Service
public class DsApiCallLogServiceImpl extends ServiceImpl<DsApiCallLogMapper, DsApiCallLog> 
        implements DsApiCallLogService {

    @Override
    public Page<DsApiCallLog> pageList(Page<DsApiCallLog> page, Long apiId, Long appId, Integer status) {
        LambdaQueryWrapper<DsApiCallLog> wrapper = new LambdaQueryWrapper<>();
        
        if (apiId != null) {
            wrapper.eq(DsApiCallLog::getApiId, apiId);
        }
        // appId 和 status 字段在数据库中不存在，暂时注释
        // if (appId != null) {
        //     wrapper.eq(DsApiCallLog::getAppId, appId);
        // }
        // if (status != null) {
        //     wrapper.eq(DsApiCallLog::getStatus, status);
        // }

        wrapper.orderByDesc(DsApiCallLog::getCreatedAt);
        return this.page(page, wrapper);
    }

    @Override
    @Async
    public void logApiCall(DsApiCallLog callLog) {
        try {
            this.save(callLog);
        } catch (Exception e) {
            log.error("记录API调用日志失败: {}", e.getMessage());
        }
    }

    @Override
    public Map<String, Object> getApiStatistics(Long apiId, String startDate, String endDate) {
        Map<String, Object> stats = new HashMap<>();

        LambdaQueryWrapper<DsApiCallLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApiCallLog::getApiId, apiId);

        // 总调用次数
        long totalCalls = this.count(wrapper);
        stats.put("totalCalls", totalCalls);

        // 成功次数（根据responseCode判断，200为成功）
        LambdaQueryWrapper<DsApiCallLog> successWrapper = new LambdaQueryWrapper<>();
        successWrapper.eq(DsApiCallLog::getApiId, apiId);
        successWrapper.eq(DsApiCallLog::getResponseCode, 200);
        long successCalls = this.count(successWrapper);
        stats.put("successCalls", successCalls);

        // 失败次数
        stats.put("failedCalls", totalCalls - successCalls);

        // 成功率
        stats.put("successRate", totalCalls > 0 ? (double) successCalls / totalCalls * 100 : 0);

        return stats;
    }

    @Override
    public Map<String, Object> getAppStatistics(Long appId, String startDate, String endDate) {
        Map<String, Object> stats = new HashMap<>();

        // appId字段在数据库中不存在，使用callerApp字段代替
        // 暂时返回空统计
        stats.put("totalCalls", 0);
        stats.put("successCalls", 0);
        stats.put("failedCalls", 0);
        stats.put("successRate", 0);

        return stats;
    }
}

