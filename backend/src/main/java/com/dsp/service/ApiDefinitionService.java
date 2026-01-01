package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.ApiDefinition;

/**
 * API定义服务接口
 */
public interface ApiDefinitionService extends IService<ApiDefinition> {
    
    /**
     * 分页查询API
     */
    Page<ApiDefinition> pageList(Page<ApiDefinition> page, String nameCn, String nameEn, 
                                  Long businessLineId, Integer status);
    
    /**
     * 发布API
     */
    void publish(Long id);
    
    /**
     * 取消发布API
     */
    void unpublish(Long id);
}

