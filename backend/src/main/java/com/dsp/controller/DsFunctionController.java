package com.dsp.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.entity.DsFunction;
import com.dsp.service.DsFunctionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 函数管理控制器
 */
@Tag(name = "函数管理", description = "函数的增删改查")
@RestController
@RequestMapping("/function")
@RequiredArgsConstructor
public class DsFunctionController {

    private final DsFunctionService functionService;

    @Operation(summary = "分页查询函数列表")
    @GetMapping("/page")
    public Result<PageResult<DsFunction>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Long workflowId) {
        
        Page<DsFunction> page = new Page<>(current, size);
        Page<DsFunction> result = functionService.pageList(page, name, workflowId);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取已发布的函数列表")
    @GetMapping("/published")
    public Result<List<DsFunction>> listPublished() {
        return Result.success(functionService.listPublished());
    }

    @Operation(summary = "获取函数详情")
    @GetMapping("/{id}")
    public Result<DsFunction> getById(@PathVariable Long id) {
        return Result.success(functionService.getById(id));
    }

    @Operation(summary = "新增函数")
    @PostMapping
    public Result<Void> save(@RequestBody DsFunction function) {
        functionService.save(function);
        return Result.success();
    }

    @Operation(summary = "修改函数")
    @PutMapping
    public Result<Void> update(@RequestBody DsFunction function) {
        functionService.updateById(function);
        return Result.success();
    }

    @Operation(summary = "删除函数")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        functionService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "发布函数")
    @PostMapping("/{id}/publish")
    public Result<Void> publish(@PathVariable Long id) {
        boolean success = functionService.publishFunction(id);
        return success ? Result.success() : Result.error("发布失败");
    }
}

