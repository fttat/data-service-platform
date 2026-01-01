package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsApp;

/**
 * 应用服务接口
 */
public interface DsAppService extends IService<DsApp> {
    
    /**
     * 分页查询应用列表
     */
    Page<DsApp> pageList(Page<DsApp> page, String name, Integer status);
    
    /**
     * 根据AppKey获取应用
     */
    DsApp getByAppKey(String appKey);
    
    /**
     * 生成新的AppKey和AppSecret
     */
    DsApp generateCredentials(Long appId);
    
    /**
     * 验证应用凭证
     */
    boolean validateCredentials(String appKey, String appSecret);
}

