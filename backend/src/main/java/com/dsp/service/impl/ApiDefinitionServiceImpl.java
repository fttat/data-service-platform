package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.ApiDefinition;
import com.dsp.mapper.ApiDefinitionMapper;
import com.dsp.service.ApiDefinitionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;

/**
 * API定义服务实现
 */
@Slf4j
@Service
public class ApiDefinitionServiceImpl extends ServiceImpl<ApiDefinitionMapper, ApiDefinition> 
        implements ApiDefinitionService {

    @Override
    public Page<ApiDefinition> pageList(Page<ApiDefinition> page, String nameCn, String nameEn, 
                                         Long businessLineId, Integer status) {
        LambdaQueryWrapper<ApiDefinition> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(nameCn)) {
            wrapper.like(ApiDefinition::getNameCn, nameCn);
        }
        if (StringUtils.hasText(nameEn)) {
            wrapper.like(ApiDefinition::getNameEn, nameEn);
        }
        if (businessLineId != null) {
            wrapper.eq(ApiDefinition::getBusinessLineId, businessLineId);
        }
        if (status != null) {
            wrapper.eq(ApiDefinition::getStatus, status);
        }
        
        wrapper.orderByDesc(ApiDefinition::getCreatedAt);
        
        return this.page(page, wrapper);
    }

    @Override
    public void publish(Long id) {
        ApiDefinition api = this.getById(id);
        if (api == null) {
            throw new RuntimeException("API不存在");
        }
        
        api.setStatus(1); // 已发布
        api.setPublishedAt(LocalDateTime.now());
        this.updateById(api);
        
        log.info("API [{}] 已发布", api.getNameCn());
    }

    @Override
    public void unpublish(Long id) {
        ApiDefinition api = this.getById(id);
        if (api == null) {
            throw new RuntimeException("API不存在");
        }
        
        api.setStatus(2); // 已下线
        this.updateById(api);
        
        log.info("API [{}] 已下线", api.getNameCn());
    }
}

