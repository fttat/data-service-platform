package com.dsp.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dsp.common.Result;
import com.dsp.entity.DsApi;
import com.dsp.entity.DsApiCallLog;
import com.dsp.entity.DsWorkflow;
import com.dsp.service.DsApiCallLogService;
import com.dsp.service.DsApiService;
import com.dsp.service.DatasourceService;
import com.dsp.service.DsWorkflowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * 仪表板控制器
 */
@Tag(name = "仪表板", description = "仪表板统计数据")
@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DatasourceService datasourceService;
    private final DsApiService apiService;
    private final DsApiCallLogService apiCallLogService;
    private final DsWorkflowService workflowService;

    @Operation(summary = "获取仪表板统计数据")
    @GetMapping("/statistics")
    public Result<DashboardStatistics> getStatistics() {
        DashboardStatistics stats = new DashboardStatistics();

        // 数据源总数
        stats.setDatasourceCount(datasourceService.count());

        // API总数
        stats.setApiCount(apiService.count());

        // 已发布API数量
        LambdaQueryWrapper<DsApi> publishedWrapper = new LambdaQueryWrapper<>();
        publishedWrapper.eq(DsApi::getStatus, 1); // status=1 表示已发布
        stats.setPublishedApiCount(apiService.count(publishedWrapper));

        // 分组总数
        stats.setGroupCount(workflowService.count());

        // 今日调用次数
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LambdaQueryWrapper<DsApiCallLog> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.ge(DsApiCallLog::getCreatedAt, todayStart);
        stats.setTodayCallCount(apiCallLogService.count(todayWrapper));

        return Result.success(stats);
    }

    @Operation(summary = "获取最近7天API调用趋势")
    @GetMapping("/trend")
    public Result<List<TrendData>> getCallTrend() {
        List<TrendData> trendList = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("M/d");

        // 获取所有分组
        List<DsWorkflow> groups = workflowService.list();
        Map<Long, String> groupNames = new HashMap<>();
        for (DsWorkflow group : groups) {
            groupNames.put(group.getId(), group.getName());
        }

        // 获取每个分组下的API ID列表
        Map<Long, List<Long>> groupApiIds = new HashMap<>();
        List<DsApi> allApis = apiService.list();
        for (DsApi api : allApis) {
            if (api.getWorkflowId() != null) {
                groupApiIds.computeIfAbsent(api.getWorkflowId(), k -> new ArrayList<>()).add(api.getId());
            }
        }

        // 获取最近7天每个分组的调用数据
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.plusDays(1).atStartOfDay();

            TrendData trend = new TrendData();
            trend.setDate(date.format(formatter));
            Map<String, Long> groupCalls = new LinkedHashMap<>();

            // 统计每个分组的调用次数
            for (Map.Entry<Long, String> entry : groupNames.entrySet()) {
                Long groupId = entry.getKey();
                String groupName = entry.getValue();
                List<Long> apiIds = groupApiIds.get(groupId);

                long callCount = 0;
                if (apiIds != null && !apiIds.isEmpty()) {
                    LambdaQueryWrapper<DsApiCallLog> wrapper = new LambdaQueryWrapper<>();
                    wrapper.in(DsApiCallLog::getApiId, apiIds)
                           .ge(DsApiCallLog::getCreatedAt, dayStart)
                           .lt(DsApiCallLog::getCreatedAt, dayEnd);
                    callCount = apiCallLogService.count(wrapper);
                }
                groupCalls.put(groupName, callCount);
            }

            trend.setGroupCalls(groupCalls);
            trendList.add(trend);
        }

        return Result.success(trendList);
    }

    @Operation(summary = "获取热门API列表")
    @GetMapping("/hot-apis")
    public Result<List<HotApiData>> getHotApis() {
        // 获取最近7天调用最多的10个API
        LocalDateTime weekAgo = LocalDate.now().minusDays(7).atStartOfDay();
        
        List<HotApiData> hotApis = new ArrayList<>();
        List<DsApi> apis = apiService.list();
        
        for (DsApi api : apis) {
            LambdaQueryWrapper<DsApiCallLog> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(DsApiCallLog::getApiId, api.getId())
                   .ge(DsApiCallLog::getCreatedAt, weekAgo);
            long callCount = apiCallLogService.count(wrapper);
            
            if (callCount > 0) {
                HotApiData hotApi = new HotApiData();
                hotApi.setId(api.getId());
                hotApi.setName(api.getName());
                hotApi.setPath(api.getApiPath());
                hotApi.setCallCount(callCount);
                hotApis.add(hotApi);
            }
        }
        
        // 按调用次数降序排序，取前10
        hotApis.sort((a, b) -> Long.compare(b.getCallCount(), a.getCallCount()));
        if (hotApis.size() > 10) {
            hotApis = hotApis.subList(0, 10);
        }
        
        return Result.success(hotApis);
    }

    @Data
    public static class DashboardStatistics {
        private long datasourceCount;
        private long apiCount;
        private long publishedApiCount;
        private long groupCount;
        private long todayCallCount;
    }

    @Data
    public static class TrendData {
        private String date;
        private Map<String, Long> groupCalls;
    }

    @Data
    public static class HotApiData {
        private Long id;
        private String name;
        private String path;
        private long callCount;
    }
}

