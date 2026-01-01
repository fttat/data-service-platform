package com.dsp.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.entity.DsApp;
import com.dsp.service.DsAppApiAuthService;
import com.dsp.service.DsAppService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 应用管理控制器
 */
@Tag(name = "应用管理", description = "应用的增删改查、授权管理")
@RestController
@RequestMapping("/app")
@RequiredArgsConstructor
public class DsAppController {

    private final DsAppService appService;
    private final DsAppApiAuthService appApiAuthService;

    @Operation(summary = "分页查询应用列表")
    @GetMapping("/page")
    public Result<PageResult<DsApp>> page(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Integer status) {
        
        Page<DsApp> page = new Page<>(current, size);
        Page<DsApp> result = appService.pageList(page, name, status);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取应用详情")
    @GetMapping("/{id}")
    public Result<DsApp> getById(@PathVariable Long id) {
        return Result.success(appService.getById(id));
    }

    @Operation(summary = "新增应用")
    @PostMapping
    public Result<DsApp> save(@RequestBody DsApp app) {
        appService.save(app);
        return Result.success(appService.generateCredentials(app.getId()));
    }

    @Operation(summary = "修改应用")
    @PutMapping
    public Result<Void> update(@RequestBody DsApp app) {
        appService.updateById(app);
        return Result.success();
    }

    @Operation(summary = "删除应用")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        appService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "重新生成凭证")
    @PostMapping("/{id}/regenerate")
    public Result<DsApp> regenerate(@PathVariable Long id) {
        DsApp app = appService.generateCredentials(id);
        return app != null ? Result.success(app) : Result.error("生成失败");
    }

    @Operation(summary = "获取应用已授权的API列表")
    @GetMapping("/{id}/apis")
    public Result<List<Long>> getAuthorizedApis(@PathVariable Long id) {
        return Result.success(appApiAuthService.listAuthorizedApiIds(id));
    }

    @Operation(summary = "授权API给应用")
    @PostMapping("/{id}/authorize")
    public Result<Void> authorizeApis(@PathVariable Long id, @RequestBody List<Long> apiIds) {
        appApiAuthService.authorizeApis(id, apiIds);
        return Result.success();
    }

    @Operation(summary = "取消API授权")
    @DeleteMapping("/{appId}/apis/{apiId}")
    public Result<Void> revokeAuth(@PathVariable Long appId, @PathVariable Long apiId) {
        appApiAuthService.revokeAuth(appId, apiId);
        return Result.success();
    }
}

