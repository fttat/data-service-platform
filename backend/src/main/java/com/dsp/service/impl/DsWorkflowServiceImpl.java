package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsWorkflow;
import com.dsp.mapper.DsWorkflowMapper;
import com.dsp.service.DsWorkflowService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 业务流程服务实现
 */
@Service
public class DsWorkflowServiceImpl extends ServiceImpl<DsWorkflowMapper, DsWorkflow> 
        implements DsWorkflowService {

    @Override
    public List<DsWorkflow> getTree() {
        LambdaQueryWrapper<DsWorkflow> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByAsc(DsWorkflow::getSortOrder);
        return this.list(wrapper);
    }

    @Override
    public List<DsWorkflow> listByParentId(Long parentId) {
        LambdaQueryWrapper<DsWorkflow> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsWorkflow::getParentId, parentId);
        wrapper.orderByAsc(DsWorkflow::getSortOrder);
        return this.list(wrapper);
    }
}

