package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsPushTask;
import com.dsp.mapper.DsPushTaskMapper;
import com.dsp.service.DsPushTaskService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

/**
 * 数据推送任务服务实现
 */
@Slf4j
@Service
public class DsPushTaskServiceImpl extends ServiceImpl<DsPushTaskMapper, DsPushTask> 
        implements DsPushTaskService {

    @Override
    public Page<DsPushTask> pageList(Page<DsPushTask> page, String name, Integer status) {
        LambdaQueryWrapper<DsPushTask> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(name)) {
            wrapper.like(DsPushTask::getName, name);
        }
        if (status != null) {
            wrapper.eq(DsPushTask::getStatus, status);
        }
        
        wrapper.orderByDesc(DsPushTask::getCreatedAt);
        return this.page(page, wrapper);
    }

    @Override
    public boolean executeTask(Long taskId) {
        DsPushTask task = this.getById(taskId);
        if (task == null) {
            return false;
        }
        
        // TODO: 实现推送逻辑
        log.info("执行推送任务: {}", task.getName());
        return true;
    }

    @Override
    public boolean enableTask(Long taskId) {
        DsPushTask task = this.getById(taskId);
        if (task == null) {
            return false;
        }
        
        task.setStatus(1);
        return this.updateById(task);
    }

    @Override
    public boolean disableTask(Long taskId) {
        DsPushTask task = this.getById(taskId);
        if (task == null) {
            return false;
        }
        
        task.setStatus(0);
        return this.updateById(task);
    }
}

