package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsApi;

/**
 * 数据服务API服务接口
 */
public interface DsApiService extends IService<DsApi> {
    
    /**
     * 分页查询API列表
     */
    Page<DsApi> pageList(Page<DsApi> page, String name, Long workflowId, Integer status);
    
    /**
     * 根据路径获取API
     */
    DsApi getByPath(String apiPath);
    
    /**
     * 发布API
     */
    boolean publishApi(Long apiId, String reason);
    
    /**
     * 下线API
     */
    boolean offlineApi(Long apiId);
    
    /**
     * 克隆API
     */
    DsApi cloneApi(Long apiId, String newName, String newPath);
}

