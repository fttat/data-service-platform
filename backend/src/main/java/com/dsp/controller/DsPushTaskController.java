package com.dsp.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.entity.DsPushLog;
import com.dsp.entity.DsPushTask;
import com.dsp.service.DsPushLogService;
import com.dsp.service.DsPushTaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * 数据推送任务管理控制器
 */
@Tag(name = "数据推送任务管理", description = "推送任务的增删改查")
@RestController
@RequestMapping("/push-task")
@RequiredArgsConstructor
public class DsPushTaskController {

    private final DsPushTaskService pushTaskService;
    private final DsPushLogService pushLogService;

    @Operation(summary = "分页查询推送任务")
    @GetMapping("/page")
    public Result<PageResult<DsPushTask>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Integer status) {
        
        Page<DsPushTask> page = new Page<>(current, size);
        Page<DsPushTask> result = pushTaskService.pageList(page, name, status);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取推送任务详情")
    @GetMapping("/{id}")
    public Result<DsPushTask> getById(@PathVariable Long id) {
        return Result.success(pushTaskService.getById(id));
    }

    @Operation(summary = "新增推送任务")
    @PostMapping
    public Result<Void> save(@RequestBody DsPushTask task) {
        pushTaskService.save(task);
        return Result.success();
    }

    @Operation(summary = "修改推送任务")
    @PutMapping
    public Result<Void> update(@RequestBody DsPushTask task) {
        pushTaskService.updateById(task);
        return Result.success();
    }

    @Operation(summary = "删除推送任务")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        pushTaskService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "执行推送任务")
    @PostMapping("/{id}/execute")
    public Result<Void> execute(@PathVariable Long id) {
        boolean success = pushTaskService.executeTask(id);
        return success ? Result.success() : Result.error("执行失败");
    }

    @Operation(summary = "启用推送任务")
    @PostMapping("/{id}/enable")
    public Result<Void> enable(@PathVariable Long id) {
        boolean success = pushTaskService.enableTask(id);
        return success ? Result.success() : Result.error("启用失败");
    }

    @Operation(summary = "禁用推送任务")
    @PostMapping("/{id}/disable")
    public Result<Void> disable(@PathVariable Long id) {
        boolean success = pushTaskService.disableTask(id);
        return success ? Result.success() : Result.error("禁用失败");
    }

    @Operation(summary = "获取推送日志")
    @GetMapping("/{id}/logs")
    public Result<PageResult<DsPushLog>> logs(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size) {
        
        Page<DsPushLog> page = new Page<>(current, size);
        Page<DsPushLog> result = pushLogService.pageList(page, id);
        return Result.success(PageResult.of(result));
    }
}

