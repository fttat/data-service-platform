package com.dsp.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.dto.QueryRequestDTO;
import com.dsp.dto.QueryResultDTO;
import com.dsp.entity.DsDatasource;
import com.dsp.service.DatasourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 数据源管理控制器
 */
@Tag(name = "数据源管理", description = "数据源的增删改查")
@RestController
@RequestMapping("/datasource")
@RequiredArgsConstructor
public class DatasourceController {

    private final DatasourceService datasourceService;

    @Operation(summary = "分页查询数据源")
    @GetMapping("/page")
    public Result<PageResult<DsDatasource>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String type) {
        
        Page<DsDatasource> page = new Page<>(current, size);
        Page<DsDatasource> result = datasourceService.pageList(page, name, type);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取所有数据源")
    @GetMapping("/list")
    public Result<List<DsDatasource>> list() {
        return Result.success(datasourceService.list());
    }

    @Operation(summary = "获取数据源详情")
    @GetMapping("/{id}")
    public Result<DsDatasource> getById(@PathVariable Long id) {
        return Result.success(datasourceService.getById(id));
    }

    @Operation(summary = "新增数据源")
    @PostMapping
    public Result<Void> save(@RequestBody DsDatasource datasource) {
        datasourceService.save(datasource);
        return Result.success();
    }

    @Operation(summary = "修改数据源")
    @PutMapping
    public Result<Void> update(@RequestBody DsDatasource datasource) {
        datasourceService.updateById(datasource);
        return Result.success();
    }

    @Operation(summary = "删除数据源")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        datasourceService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "批量删除数据源")
    @DeleteMapping("/batch")
    public Result<Void> deleteBatch(@RequestBody List<Long> ids) {
        datasourceService.removeByIds(ids);
        return Result.success();
    }

    @Operation(summary = "测试数据源连接")
    @PostMapping("/test")
    public Result<Boolean> testConnection(@RequestBody DsDatasource datasource) {
        boolean result = datasourceService.testConnection(datasource);
        return result ? Result.success("连接成功", true) : Result.error("连接失败");
    }

    @Operation(summary = "执行查询")
    @PostMapping("/query")
    public Result<QueryResultDTO> executeQuery(@RequestBody QueryRequestDTO request) {
        QueryResultDTO result = datasourceService.executeQuery(request);
        if (result.getSuccess()) {
            return Result.success(result);
        } else {
            return Result.error(result.getErrorMessage());
        }
    }

    @Operation(summary = "预览数据")
    @GetMapping("/preview")
    public Result<QueryResultDTO> previewData(
            @RequestParam Long datasourceId,
            @RequestParam String tableName,
            @RequestParam(defaultValue = "100") Integer maxRows) {
        QueryResultDTO result = datasourceService.previewData(datasourceId, tableName, maxRows);
        if (result.getSuccess()) {
            return Result.success(result);
        } else {
            return Result.error(result.getErrorMessage());
        }
    }

    @Operation(summary = "获取数据库表列表")
    @GetMapping("/{id}/tables")
    public Result<List<java.util.Map<String, String>>> getTables(@PathVariable Long id) {
        return Result.success(datasourceService.getTables(id));
    }

    @Operation(summary = "获取表字段列表")
    @GetMapping("/{id}/tables/{tableName}/columns")
    public Result<List<java.util.Map<String, String>>> getTableColumns(
            @PathVariable Long id,
            @PathVariable String tableName) {
        return Result.success(datasourceService.getTableColumns(id, tableName));
    }
}

