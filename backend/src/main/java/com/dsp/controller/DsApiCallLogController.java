package com.dsp.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.entity.DsApiCallLog;
import com.dsp.service.DsApiCallLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * API调用日志控制器
 */
@Tag(name = "API调用日志", description = "API调用日志查询和统计")
@RestController
@RequestMapping("/api-call-log")
@RequiredArgsConstructor
public class DsApiCallLogController {

    private final DsApiCallLogService apiCallLogService;

    @Operation(summary = "分页查询调用日志")
    @GetMapping("/page")
    public Result<PageResult<DsApiCallLog>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) Long apiId,
            @RequestParam(required = false) Long appId,
            @RequestParam(required = false) Integer status) {
        
        Page<DsApiCallLog> page = new Page<>(current, size);
        Page<DsApiCallLog> result = apiCallLogService.pageList(page, apiId, appId, status);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取调用日志详情")
    @GetMapping("/{id}")
    public Result<DsApiCallLog> getById(@PathVariable Long id) {
        return Result.success(apiCallLogService.getById(id));
    }

    @Operation(summary = "获取API调用统计")
    @GetMapping("/statistics/api/{apiId}")
    public Result<Map<String, Object>> getApiStatistics(
            @PathVariable Long apiId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return Result.success(apiCallLogService.getApiStatistics(apiId, startDate, endDate));
    }

    @Operation(summary = "获取应用调用统计")
    @GetMapping("/statistics/app/{appId}")
    public Result<Map<String, Object>> getAppStatistics(
            @PathVariable Long appId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return Result.success(apiCallLogService.getAppStatistics(appId, startDate, endDate));
    }
}

