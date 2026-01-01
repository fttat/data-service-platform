package com.dsp.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsWorkflow;
import java.util.List;

/**
 * 业务流程服务接口
 */
public interface DsWorkflowService extends IService<DsWorkflow> {
    
    /**
     * 获取业务流程树形结构
     */
    List<DsWorkflow> getTree();
    
    /**
     * 根据父ID获取子节点
     */
    List<DsWorkflow> listByParentId(Long parentId);
}

