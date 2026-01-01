package com.dsp.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsAppApiAuth;
import java.util.List;

/**
 * 应用API授权服务接口
 */
public interface DsAppApiAuthService extends IService<DsAppApiAuth> {
    
    /**
     * 获取应用已授权的API列表
     */
    List<Long> listAuthorizedApiIds(Long appId);
    
    /**
     * 授权API给应用
     */
    boolean authorizeApi(Long appId, Long apiId);
    
    /**
     * 批量授权API给应用
     */
    boolean authorizeApis(Long appId, List<Long> apiIds);
    
    /**
     * 取消授权
     */
    boolean revokeAuth(Long appId, Long apiId);
    
    /**
     * 检查应用是否有API访问权限
     */
    boolean hasPermission(Long appId, Long apiId);
}

