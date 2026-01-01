package com.dsp.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dsp.common.PageResult;
import com.dsp.common.Result;
import com.dsp.entity.SysDictData;
import com.dsp.entity.SysDictType;
import com.dsp.service.SysDictDataService;
import com.dsp.service.SysDictTypeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "字典管理", description = "字典类型和字典数据的增删改查")
@RestController
@RequestMapping("/system/dict")
@RequiredArgsConstructor
public class SysDictController {

    private final SysDictTypeService sysDictTypeService;
    private final SysDictDataService sysDictDataService;

    // ========== 字典类型 ==========

    @Operation(summary = "分页查询字典类型")
    @GetMapping("/type/page")
    public Result<PageResult<SysDictType>> typePage(
            @RequestParam(defaultValue = "1") Integer current,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String name) {
        Page<SysDictType> page = new Page<>(current, size);
        Page<SysDictType> result = sysDictTypeService.pageList(page, name);
        return Result.success(PageResult.of(result));
    }

    @Operation(summary = "获取字典类型详情")
    @GetMapping("/type/{id}")
    public Result<SysDictType> getTypeById(@PathVariable Long id) {
        return Result.success(sysDictTypeService.getById(id));
    }

    @Operation(summary = "新增字典类型")
    @PostMapping("/type")
    public Result<Void> saveType(@RequestBody SysDictType dictType) {
        sysDictTypeService.save(dictType);
        return Result.success();
    }

    @Operation(summary = "修改字典类型")
    @PutMapping("/type")
    public Result<Void> updateType(@RequestBody SysDictType dictType) {
        sysDictTypeService.updateById(dictType);
        return Result.success();
    }

    @Operation(summary = "删除字典类型")
    @DeleteMapping("/type/{id}")
    public Result<Void> deleteType(@PathVariable Long id) {
        sysDictTypeService.removeById(id);
        return Result.success();
    }

    // ========== 字典数据 ==========

    @Operation(summary = "根据字典类型获取字典数据")
    @GetMapping("/data/list")
    public Result<List<SysDictData>> dataList(@RequestParam String dictType) {
        return Result.success(sysDictDataService.listByDictType(dictType));
    }

    @Operation(summary = "获取字典数据详情")
    @GetMapping("/data/{id}")
    public Result<SysDictData> getDataById(@PathVariable Long id) {
        return Result.success(sysDictDataService.getById(id));
    }

    @Operation(summary = "新增字典数据")
    @PostMapping("/data")
    public Result<Void> saveData(@RequestBody SysDictData dictData) {
        sysDictDataService.save(dictData);
        return Result.success();
    }

    @Operation(summary = "修改字典数据")
    @PutMapping("/data")
    public Result<Void> updateData(@RequestBody SysDictData dictData) {
        sysDictDataService.updateById(dictData);
        return Result.success();
    }

    @Operation(summary = "删除字典数据")
    @DeleteMapping("/data/{id}")
    public Result<Void> deleteData(@PathVariable Long id) {
        sysDictDataService.removeById(id);
        return Result.success();
    }
}

