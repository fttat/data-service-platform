package com.dsp.controller;

import com.dsp.common.Result;
import com.dsp.entity.SysDept;
import com.dsp.service.SysDeptService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "部门管理", description = "部门的增删改查")
@RestController
@RequestMapping("/system/dept")
@RequiredArgsConstructor
public class SysDeptController {

    private final SysDeptService sysDeptService;

    @Operation(summary = "获取部门树")
    @GetMapping("/tree")
    public Result<List<SysDept>> tree(@RequestParam(required = false) String name) {
        return Result.success(sysDeptService.getTree(name));
    }

    @Operation(summary = "获取部门详情")
    @GetMapping("/{id}")
    public Result<SysDept> getById(@PathVariable Long id) {
        return Result.success(sysDeptService.getById(id));
    }

    @Operation(summary = "新增部门")
    @PostMapping
    public Result<Void> save(@RequestBody SysDept dept) {
        sysDeptService.save(dept);
        return Result.success();
    }

    @Operation(summary = "修改部门")
    @PutMapping
    public Result<Void> update(@RequestBody SysDept dept) {
        sysDeptService.updateById(dept);
        return Result.success();
    }

    @Operation(summary = "删除部门")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        sysDeptService.removeById(id);
        return Result.success();
    }
}

