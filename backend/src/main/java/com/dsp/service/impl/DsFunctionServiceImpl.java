package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsFunction;
import com.dsp.mapper.DsFunctionMapper;
import com.dsp.service.DsFunctionService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

/**
 * 函数服务实现
 */
@Service
public class DsFunctionServiceImpl extends ServiceImpl<DsFunctionMapper, DsFunction> 
        implements DsFunctionService {

    @Override
    public Page<DsFunction> pageList(Page<DsFunction> page, String name, Long workflowId) {
        LambdaQueryWrapper<DsFunction> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(name)) {
            wrapper.like(DsFunction::getName, name);
        }
        if (workflowId != null) {
            wrapper.eq(DsFunction::getWorkflowId, workflowId);
        }
        
        wrapper.orderByDesc(DsFunction::getCreatedAt);
        return this.page(page, wrapper);
    }

    @Override
    public List<DsFunction> listPublished() {
        LambdaQueryWrapper<DsFunction> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsFunction::getStatus, 1);
        wrapper.orderByAsc(DsFunction::getName);
        return this.list(wrapper);
    }

    @Override
    public boolean publishFunction(Long functionId) {
        DsFunction function = this.getById(functionId);
        if (function == null) {
            return false;
        }
        
        function.setStatus(1);
        return this.updateById(function);
    }
}

