package com.dsp.controller;

import com.dsp.common.Result;
import com.dsp.entity.DsWorkflow;
import com.dsp.service.DsWorkflowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 业务流程管理控制器
 */
@Tag(name = "业务流程管理", description = "业务流程的增删改查")
@RestController
@RequestMapping("/workflow")
@RequiredArgsConstructor
public class DsWorkflowController {

    private final DsWorkflowService workflowService;

    @Operation(summary = "获取业务流程树")
    @GetMapping("/tree")
    public Result<List<DsWorkflow>> tree() {
        return Result.success(workflowService.getTree());
    }

    @Operation(summary = "获取所有业务流程")
    @GetMapping("/list")
    public Result<List<DsWorkflow>> list() {
        return Result.success(workflowService.list());
    }

    @Operation(summary = "根据父ID获取子节点")
    @GetMapping("/children/{parentId}")
    public Result<List<DsWorkflow>> children(@PathVariable Long parentId) {
        return Result.success(workflowService.listByParentId(parentId));
    }

    @Operation(summary = "获取业务流程详情")
    @GetMapping("/{id}")
    public Result<DsWorkflow> getById(@PathVariable Long id) {
        return Result.success(workflowService.getById(id));
    }

    @Operation(summary = "新增业务流程")
    @PostMapping
    public Result<Void> save(@RequestBody DsWorkflow workflow) {
        workflowService.save(workflow);
        return Result.success();
    }

    @Operation(summary = "修改业务流程")
    @PutMapping
    public Result<Void> update(@RequestBody DsWorkflow workflow) {
        workflowService.updateById(workflow);
        return Result.success();
    }

    @Operation(summary = "删除业务流程")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        workflowService.removeById(id);
        return Result.success();
    }
}

