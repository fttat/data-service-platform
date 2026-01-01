package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.SysDictType;

public interface SysDictTypeService extends IService<SysDictType> {
    Page<SysDictType> pageList(Page<SysDictType> page, String name);
}

