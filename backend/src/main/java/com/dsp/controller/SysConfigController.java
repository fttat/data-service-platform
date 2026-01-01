package com.dsp.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.entity.SysConfig;
import com.dsp.service.SysConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "参数配置", description = "系统参数配置的增删改查")
@RestController
@RequestMapping("/system/config")
@RequiredArgsConstructor
public class SysConfigController {

    private final SysConfigService sysConfigService;

    @Operation(summary = "分页查询参数配置")
    @GetMapping("/page")
    public Result<PageResult<SysConfig>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String key) {
        Page<SysConfig> page = new Page<>(current, size);
        Page<SysConfig> result = sysConfigService.pageList(page, name, key);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取参数配置详情")
    @GetMapping("/{id}")
    public Result<SysConfig> getById(@PathVariable Long id) {
        return Result.success(sysConfigService.getById(id));
    }

    @Operation(summary = "根据键名获取参数值")
    @GetMapping("/key/{key}")
    public Result<String> getByKey(@PathVariable String key) {
        return Result.success(sysConfigService.getValueByKey(key));
    }

    @Operation(summary = "新增参数配置")
    @PostMapping
    public Result<Void> save(@RequestBody SysConfig config) {
        sysConfigService.save(config);
        return Result.success();
    }

    @Operation(summary = "修改参数配置")
    @PutMapping
    public Result<Void> update(@RequestBody SysConfig config) {
        sysConfigService.updateById(config);
        return Result.success();
    }

    @Operation(summary = "删除参数配置")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        sysConfigService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "刷新缓存")
    @PostMapping("/refresh")
    public Result<Void> refresh() {
        // 刷新缓存逻辑
        return Result.success();
    }
}

