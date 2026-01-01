package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsPushLog;
import com.dsp.mapper.DsPushLogMapper;
import com.dsp.service.DsPushLogService;
import org.springframework.stereotype.Service;

/**
 * 数据推送日志服务实现
 */
@Service
public class DsPushLogServiceImpl extends ServiceImpl<DsPushLogMapper, DsPushLog> 
        implements DsPushLogService {

    @Override
    public Page<DsPushLog> pageList(Page<DsPushLog> page, Long taskId) {
        LambdaQueryWrapper<DsPushLog> wrapper = new LambdaQueryWrapper<>();
        
        if (taskId != null) {
            wrapper.eq(DsPushLog::getTaskId, taskId);
        }
        
        wrapper.orderByDesc(DsPushLog::getCreatedAt);
        return this.page(page, wrapper);
    }
}

