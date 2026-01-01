package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsPushLog;

/**
 * 数据推送日志服务接口
 */
public interface DsPushLogService extends IService<DsPushLog> {
    
    /**
     * 分页查询推送日志
     */
    Page<DsPushLog> pageList(Page<DsPushLog> page, Long taskId);
}

