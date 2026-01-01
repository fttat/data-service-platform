package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsApiParam;
import com.dsp.mapper.DsApiParamMapper;
import com.dsp.service.DsApiParamService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * API参数服务实现
 */
@Service
public class DsApiParamServiceImpl extends ServiceImpl<DsApiParamMapper, DsApiParam> 
        implements DsApiParamService {

    @Override
    public List<DsApiParam> listRequestParams(Long apiId) {
        LambdaQueryWrapper<DsApiParam> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApiParam::getApiId, apiId);
        wrapper.eq(DsApiParam::getParamPosition, "REQUEST");
        wrapper.orderByAsc(DsApiParam::getSortOrder);
        return this.list(wrapper);
    }

    @Override
    public List<DsApiParam> listResponseParams(Long apiId) {
        LambdaQueryWrapper<DsApiParam> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApiParam::getApiId, apiId);
        wrapper.eq(DsApiParam::getParamPosition, "RESPONSE");
        wrapper.orderByAsc(DsApiParam::getSortOrder);
        return this.list(wrapper);
    }

    @Override
    public boolean deleteByApiId(Long apiId) {
        LambdaQueryWrapper<DsApiParam> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApiParam::getApiId, apiId);
        return this.remove(wrapper);
    }

    @Override
    @Transactional
    public boolean saveParams(Long apiId, List<DsApiParam> params) {
        // 先删除原有参数
        this.deleteByApiId(apiId);

        // 设置API ID并保存
        if (params != null && !params.isEmpty()) {
            for (int i = 0; i < params.size(); i++) {
                DsApiParam param = params.get(i);
                param.setApiId(apiId);
                param.setSortOrder(i);
            }
            return this.saveBatch(params);
        }
        return true;
    }
}

