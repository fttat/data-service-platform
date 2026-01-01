package com.dsp.controller;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.entity.ApiDefinition;
import com.dsp.service.ApiDefinitionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
/**
 * API管理控制器
 */
@Tag(name = "API管理", description = "API的增删改查和发布管理")
@RestController
@RequestMapping("/api-definition")
@RequiredArgsConstructor
public class ApiDefinitionController {

    private final ApiDefinitionService apiDefinitionService;

    @Operation(summary = "分页查询API")
    @GetMapping("/page")
    public Result<PageResult<ApiDefinition>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String nameCn,
            @RequestParam(required = false) String nameEn,
            @RequestParam(required = false) Long businessLineId,
            @RequestParam(required = false) Integer status) {
        
        Page<ApiDefinition> page = new Page<>(current, size);
        Page<ApiDefinition> result = apiDefinitionService.pageList(page, nameCn, nameEn, businessLineId, status);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取API详情")
    @GetMapping("/{id}")
    public Result<ApiDefinition> getById(@PathVariable Long id) {
        return Result.success(apiDefinitionService.getById(id));
    }

    @Operation(summary = "新增API")
    @PostMapping
    public Result<Void> save(@RequestBody ApiDefinition apiDefinition) {
        // 自动生成API路径
        if (apiDefinition.getApiPath() == null || apiDefinition.getApiPath().isEmpty()) {
            apiDefinition.setApiPath("/dataservice/api/v1/fetchData/" + apiDefinition.getNameEn());
        }
        apiDefinitionService.save(apiDefinition);
        return Result.success();
    }

    @Operation(summary = "修改API")
    @PutMapping
    public Result<Void> update(@RequestBody ApiDefinition apiDefinition) {
        apiDefinitionService.updateById(apiDefinition);
        return Result.success();
    }

    @Operation(summary = "删除API")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        apiDefinitionService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "批量删除API")
    @DeleteMapping("/batch")
    public Result<Void> deleteBatch(@RequestBody List<Long> ids) {
        apiDefinitionService.removeByIds(ids);
        return Result.success();
    }

    @Operation(summary = "发布API")
    @PostMapping("/{id}/publish")
    public Result<Void> publish(@PathVariable Long id) {
        apiDefinitionService.publish(id);
        return Result.success("发布成功", null);
    }

    @Operation(summary = "取消发布API")
    @PostMapping("/{id}/unpublish")
    public Result<Void> unpublish(@PathVariable Long id) {
        apiDefinitionService.unpublish(id);
        return Result.success("已下线", null);
    }
}

