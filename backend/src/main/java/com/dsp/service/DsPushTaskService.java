package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsPushTask;

/**
 * 数据推送任务服务接口
 */
public interface DsPushTaskService extends IService<DsPushTask> {
    
    /**
     * 分页查询推送任务
     */
    Page<DsPushTask> pageList(Page<DsPushTask> page, String name, Integer status);
    
    /**
     * 执行推送任务
     */
    boolean executeTask(Long taskId);
    
    /**
     * 启用任务
     */
    boolean enableTask(Long taskId);
    
    /**
     * 禁用任务
     */
    boolean disableTask(Long taskId);
}

