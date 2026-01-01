package com.dsp.controller;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.dto.QueryRequestDTO;
import com.dsp.dto.QueryResultDTO;
import com.dsp.entity.DsApi;
import com.dsp.entity.DsApiParam;
import com.dsp.entity.DsDatasource;
import com.dsp.service.DsApiParamService;
import com.dsp.service.DsApiService;
import com.dsp.service.DatasourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
/**
 * 数据服务API管理控制器
 */
@Slf4j
@Tag(name = "数据服务API管理", description = "API的增删改查、发布、下线")
@RestController
@RequestMapping("/ds-api")
@RequiredArgsConstructor
public class DsApiController {

    private final DsApiService apiService;
    private final DsApiParamService apiParamService;
    private final DatasourceService datasourceService;

    @Operation(summary = "分页查询API列表")
    @GetMapping("/page")
    public Result<PageResult<DsApi>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Long workflowId,
            @RequestParam(required = false) Integer status) {
        
        Page<DsApi> page = new Page<>(current, size);
        Page<DsApi> result = apiService.pageList(page, name, workflowId, status);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取API详情")
    @GetMapping("/{id}")
    public Result<Map<String, Object>> getById(@PathVariable Long id) {
        DsApi api = apiService.getById(id);
        List<DsApiParam> requestParams = apiParamService.listRequestParams(id);
        List<DsApiParam> responseParams = apiParamService.listResponseParams(id);
        
        Map<String, Object> data = new HashMap<>();
        data.put("api", api);
        data.put("requestParams", requestParams);
        data.put("responseParams", responseParams);
        return Result.success(data);
    }

    @Operation(summary = "新增API")
    @PostMapping
    public Result<Long> save(@RequestBody DsApi api) {
        apiService.save(api);
        return Result.success(api.getId());
    }

    @Operation(summary = "修改API")
    @PutMapping
    public Result<Void> update(@RequestBody DsApi api) {
        apiService.updateById(api);
        return Result.success();
    }

    @Operation(summary = "删除API")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        apiParamService.deleteByApiId(id);
        apiService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "标记开发完成")
    @PostMapping("/{id}/complete")
    public Result<Void> complete(@PathVariable Long id) {
        DsApi api = apiService.getById(id);
        if (api != null) {
            api.setStatus(1); // 1=开发完成
            apiService.updateById(api);
        }
        return Result.success();
    }

    @Operation(summary = "上线API")
    @PostMapping("/{id}/publish")
    public Result<Void> publish(@PathVariable Long id, @RequestParam(required = false) String reason) {
        DsApi api = apiService.getById(id);
        if (api != null) {
            api.setStatus(2); // 2=已上线
            apiService.updateById(api);
        }
        return Result.success();
    }

    @Operation(summary = "下线API")
    @PostMapping("/{id}/offline")
    public Result<Void> offline(@PathVariable Long id) {
        DsApi api = apiService.getById(id);
        if (api != null) {
            api.setStatus(3); // 3=已下线
            apiService.updateById(api);
        }
        return Result.success();
    }

    @Operation(summary = "克隆API")
    @PostMapping("/{id}/clone")
    public Result<DsApi> clone(@PathVariable Long id, 
                               @RequestParam String newName, 
                               @RequestParam String newPath) {
        DsApi cloned = apiService.cloneApi(id, newName, newPath);
        return cloned != null ? Result.success(cloned) : Result.error("克隆失败");
    }

    @Operation(summary = "保存API参数")
    @PostMapping("/{id}/params")
    public Result<Void> saveParams(@PathVariable Long id, @RequestBody List<DsApiParam> params) {
        apiParamService.saveParams(id, params);
        return Result.success();
    }

    @Operation(summary = "完整保存API（包含SQL和参数）")
    @PostMapping("/{id}/save")
    public Result<Void> saveComplete(@PathVariable Long id, @RequestBody Map<String, Object> data) {
        // 更新API基本信息
        DsApi api = apiService.getById(id);
        if (api == null) {
            // 如果不存在则创建新的
            api = new DsApi();
            api.setId(id);
            api.setName("新建API");
            api.setApiPath("/api/v1/new");
            api.setRequestMethod("GET");
            api.setStatus(0);
        }

        // 基本信息
        if (data.containsKey("name")) {
            api.setName((String) data.get("name"));
        }
        if (data.containsKey("apiPath")) {
            api.setApiPath((String) data.get("apiPath"));
        }
        if (data.containsKey("requestMethod")) {
            api.setRequestMethod((String) data.get("requestMethod"));
        }
        if (data.containsKey("protocol")) {
            api.setProtocol((String) data.get("protocol"));
        }
        if (data.containsKey("workflowId") && data.get("workflowId") != null) {
            api.setWorkflowId(Long.valueOf(data.get("workflowId").toString()));
        }
        if (data.containsKey("description")) {
            api.setDescription((String) data.get("description"));
        }
        if (data.containsKey("apiMode") && data.get("apiMode") != null) {
            api.setApiMode(Integer.valueOf(data.get("apiMode").toString()));
        }
        if (data.containsKey("isPaging") && data.get("isPaging") != null) {
            api.setIsPaging(Integer.valueOf(data.get("isPaging").toString()));
        }
        if (data.containsKey("pageSizeLimit") && data.get("pageSizeLimit") != null) {
            api.setPageSizeLimit(Integer.valueOf(data.get("pageSizeLimit").toString()));
        }
        if (data.containsKey("timeout") && data.get("timeout") != null) {
            api.setTimeout(Integer.valueOf(data.get("timeout").toString()));
        }
        if (data.containsKey("visibleRange") && data.get("visibleRange") != null) {
            api.setVisibleRange(Integer.valueOf(data.get("visibleRange").toString()));
        }
        if (data.containsKey("tags")) {
            api.setTags((String) data.get("tags"));
        }

        // SQL和数据源
        if (data.containsKey("sqlContent")) {
            api.setSqlContent((String) data.get("sqlContent"));
        }
        if (data.containsKey("datasourceId") && data.get("datasourceId") != null) {
            api.setDatasourceId(Long.valueOf(data.get("datasourceId").toString()));
        }

        apiService.saveOrUpdate(api);

        // 先删除所有旧参数
        apiParamService.deleteByApiId(id);

        // 保存请求参数
        if (data.containsKey("requestParams")) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> requestParams = (List<Map<String, Object>>) data.get("requestParams");
            for (Map<String, Object> param : requestParams) {
                DsApiParam apiParam = new DsApiParam();
                apiParam.setApiId(id);
                apiParam.setParamName((String) param.get("name"));
                apiParam.setParamType((String) param.get("type"));
                apiParam.setRequired(Boolean.TRUE.equals(param.get("required")) ? 1 : 0);
                apiParam.setParamPosition("REQUEST");
                apiParam.setDescription((String) param.get("description"));
                apiParam.setExampleValue((String) param.get("example"));
                apiParam.setDefaultValue((String) param.get("defaultValue"));
                apiParamService.save(apiParam);
            }
        }

        // 保存返回字段
        if (data.containsKey("responseFields")) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> responseFields = (List<Map<String, Object>>) data.get("responseFields");
            for (Map<String, Object> field : responseFields) {
                DsApiParam apiParam = new DsApiParam();
                apiParam.setApiId(id);
                apiParam.setParamName((String) field.get("name"));
                apiParam.setParamType((String) field.get("type"));
                apiParam.setEnabled(Boolean.TRUE.equals(field.get("enabled")) ? 1 : 0);
                apiParam.setParamPosition("RESPONSE");
                apiParam.setDescription((String) field.get("description"));
                apiParam.setExampleValue((String) field.get("example"));
                apiParamService.save(apiParam);
            }
        }

        return Result.success();
    }

    @Operation(summary = "测试API - 返回JSON格式")
    @PostMapping("/test")
    public Map<String, Object> testApi(@RequestBody Map<String, Object> testRequest) {
        Map<String, Object> response = new HashMap<>();

        try {
            Long datasourceId = ((Number) testRequest.get("datasourceId")).longValue();
            String sqlContent = (String) testRequest.get("sqlContent");
            @SuppressWarnings("unchecked")
            Map<String, Object> params = (Map<String, Object>) testRequest.getOrDefault("params", new HashMap<>());

            log.info("测试API - 数据源ID: {}, SQL: {}, 参数: {}", datasourceId, sqlContent, params);

            // 获取数据源
            DsDatasource datasource = datasourceService.getById(datasourceId);
            if (datasource == null) {
                response.put("code", 500);
                response.put("message", "数据源不存在");
                response.put("data", null);
                return response;
            }

            // 替换SQL中的参数占位符
            String processedSql = replaceSqlParams(sqlContent, params);
            log.info("处理后的SQL: {}", processedSql);

            // 执行SQL查询
            QueryRequestDTO queryRequest = QueryRequestDTO.builder()
                    .datasourceId(datasourceId)
                    .query(processedSql)
                    .maxRows(100)  // 限制最多返回100行
                    .build();

            QueryResultDTO result = datasourceService.executeQuery(queryRequest);

            log.info("测试API成功 - 返回数据行数: {}",
                result.getRows() != null ? result.getRows().size() : 0);

            // 构建RESTful风格的JSON响应
            response.put("code", 200);
            response.put("message", "success");
            response.put("data", result.getRows());
            response.put("total", result.getRows() != null ? result.getRows().size() : 0);
            response.put("columns", result.getColumns());
            response.put("executionTime", result.getExecutionTime());

            return response;
        } catch (Exception e) {
            log.error("测试API失败", e);
            response.put("code", 500);
            response.put("message", e.getMessage());
            response.put("data", null);
            return response;
        }
    }

    @Operation(summary = "调用已发布的API (GET方式，参数通过URL传递)")
    @GetMapping("/{id}/invoke")
    public Map<String, Object> invokeApiGet(
            @PathVariable Long id,
            @RequestParam(required = false) Map<String, Object> params) {
        return doInvokeApi(id, params);
    }

    @Operation(summary = "调用已发布的API (POST方式，参数通过请求体传递)")
    @PostMapping("/{id}/invoke")
    public Map<String, Object> invokeApiPost(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> params) {
        return doInvokeApi(id, params);
    }

    /**
     * 执行API调用的核心逻辑
     */
    private Map<String, Object> doInvokeApi(Long id, Map<String, Object> params) {
        Map<String, Object> response = new HashMap<>();

        try {
            // 获取API信息
            DsApi api = apiService.getById(id);
            if (api == null) {
                response.put("code", 404);
                response.put("message", "API不存在");
                response.put("data", null);
                return response;
            }

            // 检查API状态 (status=2 表示已上线)
            if (api.getStatus() != 2) {
                response.put("code", 403);
                response.put("message", "API未上线，无法调用。当前状态: " + getStatusText(api.getStatus()));
                response.put("data", null);
                return response;
            }

            log.info("调用API - ID: {}, 名称: {}, 参数: {}", id, api.getName(), params);

            // 替换SQL中的参数
            String processedSql = replaceSqlParams(api.getSqlContent(), params != null ? params : new HashMap<>());
            log.info("处理后的SQL: {}", processedSql);

            // 执行SQL查询
            QueryRequestDTO queryRequest = QueryRequestDTO.builder()
                    .datasourceId(api.getDatasourceId())
                    .query(processedSql)
                    .maxRows(1000)  // 正式调用返回更多数据
                    .build();

            QueryResultDTO result = datasourceService.executeQuery(queryRequest);

            // 记录调用日志（可选）
            log.info("API调用成功 - API ID: {}, 返回数据行数: {}",
                id, result.getRows() != null ? result.getRows().size() : 0);

            // 构建RESTful风格的JSON响应
            response.put("code", 200);
            response.put("message", "success");
            response.put("data", result.getRows());
            response.put("total", result.getRows() != null ? result.getRows().size() : 0);

            return response;
        } catch (Exception e) {
            log.error("调用API失败 - API ID: {}", id, e);
            response.put("code", 500);
            response.put("message", e.getMessage());
            response.put("data", null);
            return response;
        }
    }

    /**
     * 获取状态文本
     */
    private String getStatusText(Integer status) {
        if (status == null) return "未知";
        switch (status) {
            case 0: return "开发中";
            case 1: return "开发完成";
            case 2: return "已上线";
            case 3: return "已下线";
            default: return "未知";
        }
    }

    /**
     * 替换SQL中的参数占位符
     * 支持 #{param} 和 ${param} 两种格式
     */
    private String replaceSqlParams(String sql, Map<String, Object> params) {
        if (params == null || params.isEmpty()) {
            return sql;
        }

        String result = sql;

        // 替换 #{param} 格式（预编译参数，添加引号）
        Pattern pattern1 = Pattern.compile("#\\{([^}]+)\\}");
        Matcher matcher1 = pattern1.matcher(result);
        StringBuffer sb1 = new StringBuffer();
        while (matcher1.find()) {
            String paramName = matcher1.group(1).trim();
            Object value = params.get(paramName);
            String replacement = formatParamValue(value, true);
            matcher1.appendReplacement(sb1, Matcher.quoteReplacement(replacement));
        }
        matcher1.appendTail(sb1);
        result = sb1.toString();

        // 替换 ${param} 格式（直接替换，不添加引号）
        Pattern pattern2 = Pattern.compile("\\$\\{([^}]+)\\}");
        Matcher matcher2 = pattern2.matcher(result);
        StringBuffer sb2 = new StringBuffer();
        while (matcher2.find()) {
            String paramName = matcher2.group(1).trim();
            Object value = params.get(paramName);
            String replacement = formatParamValue(value, false);
            matcher2.appendReplacement(sb2, Matcher.quoteReplacement(replacement));
        }
        matcher2.appendTail(sb2);
        result = sb2.toString();

        // 移除 MyBatis 条件标签（简单处理）
        result = result.replaceAll("<if[^>]*>", "");
        result = result.replaceAll("</if>", "");
        result = result.replaceAll("<where>", " WHERE 1=1 ");
        result = result.replaceAll("</where>", "");
        result = result.replaceAll("<set>", " SET ");
        result = result.replaceAll("</set>", "");

        return result;
    }

    /**
     * 格式化参数值
     */
    private String formatParamValue(Object value, boolean addQuotes) {
        if (value == null) {
            return "NULL";
        }

        if (value instanceof Number) {
            return value.toString();
        }

        if (value instanceof Boolean) {
            return value.toString();
        }

        // 字符串类型
        String strValue = value.toString();
        if (addQuotes) {
            // 转义单引号
            strValue = strValue.replace("'", "''");
            return "'" + strValue + "'";
        }

        return strValue;
    }
}

