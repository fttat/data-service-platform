package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.SysConfig;
import com.dsp.mapper.SysConfigMapper;
import com.dsp.service.SysConfigService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class SysConfigServiceImpl extends ServiceImpl<SysConfigMapper, SysConfig> implements SysConfigService {

    @Override
    public Page<SysConfig> pageList(Page<SysConfig> page, String name, String key) {
        LambdaQueryWrapper<SysConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.like(StringUtils.hasText(name), SysConfig::getName, name);
        wrapper.like(StringUtils.hasText(key), SysConfig::getConfigKey, key);
        wrapper.orderByDesc(SysConfig::getCreatedAt);
        return this.page(page, wrapper);
    }

    @Override
    public String getValueByKey(String key) {
        LambdaQueryWrapper<SysConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SysConfig::getConfigKey, key);
        SysConfig config = this.getOne(wrapper);
        return config != null ? config.getConfigValue() : null;
    }
}

