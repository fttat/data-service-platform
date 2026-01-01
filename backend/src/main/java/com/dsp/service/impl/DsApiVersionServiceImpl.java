package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsApiVersion;
import com.dsp.mapper.DsApiVersionMapper;
import com.dsp.service.DsApiVersionService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * API版本服务实现
 */
@Service
public class DsApiVersionServiceImpl extends ServiceImpl<DsApiVersionMapper, DsApiVersion> 
        implements DsApiVersionService {

    @Override
    public List<DsApiVersion> listByApiId(Long apiId) {
        LambdaQueryWrapper<DsApiVersion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApiVersion::getApiId, apiId);
        wrapper.orderByDesc(DsApiVersion::getVersion);
        return this.list(wrapper);
    }

    @Override
    public DsApiVersion getLatestVersion(Long apiId) {
        LambdaQueryWrapper<DsApiVersion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApiVersion::getApiId, apiId);
        wrapper.orderByDesc(DsApiVersion::getVersion);
        wrapper.last("LIMIT 1");
        return this.getOne(wrapper);
    }

    @Override
    public DsApiVersion createVersion(Long apiId, String apiContent, String reason) {
        DsApiVersion latest = this.getLatestVersion(apiId);
        int newVersion = (latest != null) ? latest.getVersion() + 1 : 1;
        
        DsApiVersion version = new DsApiVersion();
        version.setApiId(apiId);
        version.setVersion(newVersion);
        version.setApiContent(apiContent);
        version.setStatus(0);
        version.setPublishReason(reason);
        
        this.save(version);
        return version;
    }
}

