package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsAppApiAuth;
import com.dsp.mapper.DsAppApiAuthMapper;
import com.dsp.service.DsAppApiAuthService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 应用API授权服务实现
 */
@Service
public class DsAppApiAuthServiceImpl extends ServiceImpl<DsAppApiAuthMapper, DsAppApiAuth> 
        implements DsAppApiAuthService {

    @Override
    public List<Long> listAuthorizedApiIds(Long appId) {
        LambdaQueryWrapper<DsAppApiAuth> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsAppApiAuth::getAppId, appId);
        wrapper.and(w -> w.isNull(DsAppApiAuth::getExpireTime)
                .or().gt(DsAppApiAuth::getExpireTime, LocalDateTime.now()));
        
        return this.list(wrapper).stream()
                .map(DsAppApiAuth::getApiId)
                .collect(Collectors.toList());
    }

    @Override
    public boolean authorizeApi(Long appId, Long apiId) {
        // 检查是否已授权
        if (this.hasPermission(appId, apiId)) {
            return true;
        }
        
        DsAppApiAuth auth = new DsAppApiAuth();
        auth.setAppId(appId);
        auth.setApiId(apiId);
        return this.save(auth);
    }

    @Override
    @Transactional
    public boolean authorizeApis(Long appId, List<Long> apiIds) {
        for (Long apiId : apiIds) {
            this.authorizeApi(appId, apiId);
        }
        return true;
    }

    @Override
    public boolean revokeAuth(Long appId, Long apiId) {
        LambdaQueryWrapper<DsAppApiAuth> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsAppApiAuth::getAppId, appId);
        wrapper.eq(DsAppApiAuth::getApiId, apiId);
        return this.remove(wrapper);
    }

    @Override
    public boolean hasPermission(Long appId, Long apiId) {
        LambdaQueryWrapper<DsAppApiAuth> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsAppApiAuth::getAppId, appId);
        wrapper.eq(DsAppApiAuth::getApiId, apiId);
        wrapper.and(w -> w.isNull(DsAppApiAuth::getExpireTime)
                .or().gt(DsAppApiAuth::getExpireTime, LocalDateTime.now()));
        
        return this.count(wrapper) > 0;
    }
}

