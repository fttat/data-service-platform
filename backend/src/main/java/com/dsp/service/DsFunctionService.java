package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsFunction;
import java.util.List;

/**
 * 函数服务接口
 */
public interface DsFunctionService extends IService<DsFunction> {
    
    /**
     * 分页查询函数列表
     */
    Page<DsFunction> pageList(Page<DsFunction> page, String name, Long workflowId);
    
    /**
     * 获取已发布的函数列表
     */
    List<DsFunction> listPublished();
    
    /**
     * 发布函数
     */
    boolean publishFunction(Long functionId);
}

