package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsApp;
import com.dsp.mapper.DsAppMapper;
import com.dsp.service.DsAppService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.UUID;

/**
 * 应用服务实现
 */
@Service
public class DsAppServiceImpl extends ServiceImpl<DsAppMapper, DsApp> 
        implements DsAppService {

    @Override
    public Page<DsApp> pageList(Page<DsApp> page, String name, Integer status) {
        LambdaQueryWrapper<DsApp> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(name)) {
            wrapper.like(DsApp::getName, name);
        }
        if (status != null) {
            wrapper.eq(DsApp::getStatus, status);
        }
        
        wrapper.orderByDesc(DsApp::getCreatedAt);
        return this.page(page, wrapper);
    }

    @Override
    public DsApp getByAppKey(String appKey) {
        LambdaQueryWrapper<DsApp> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApp::getAppKey, appKey);
        return this.getOne(wrapper);
    }

    @Override
    public DsApp generateCredentials(Long appId) {
        DsApp app = this.getById(appId);
        if (app == null) {
            return null;
        }
        
        app.setAppKey(generateAppKey());
        app.setAppSecret(generateAppSecret());
        this.updateById(app);
        return app;
    }

    @Override
    public boolean validateCredentials(String appKey, String appSecret) {
        DsApp app = this.getByAppKey(appKey);
        if (app == null || app.getStatus() != 1) {
            return false;
        }
        return app.getAppSecret().equals(appSecret);
    }
    
    private String generateAppKey() {
        return "ak_" + UUID.randomUUID().toString().replace("-", "").substring(0, 24);
    }
    
    private String generateAppSecret() {
        return UUID.randomUUID().toString().replace("-", "") + 
               UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }
}

