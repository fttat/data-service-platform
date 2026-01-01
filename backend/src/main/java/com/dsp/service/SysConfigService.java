package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.SysConfig;

public interface SysConfigService extends IService<SysConfig> {
    Page<SysConfig> pageList(Page<SysConfig> page, String name, String key);
    String getValueByKey(String key);
}

