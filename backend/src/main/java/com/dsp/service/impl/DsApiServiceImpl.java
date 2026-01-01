package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.entity.DsApi;
import com.dsp.entity.DsWorkflow;
import com.dsp.mapper.DsApiMapper;
import com.dsp.service.DsApiService;
import com.dsp.service.DsWorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 数据服务API服务实现
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DsApiServiceImpl extends ServiceImpl<DsApiMapper, DsApi>
        implements DsApiService {

    private final DsWorkflowService workflowService;

    @Override
    public Page<DsApi> pageList(Page<DsApi> page, String name, Long workflowId, Integer status) {
        LambdaQueryWrapper<DsApi> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(name)) {
            wrapper.like(DsApi::getName, name);
        }
        if (workflowId != null) {
            wrapper.eq(DsApi::getWorkflowId, workflowId);
        }
        if (status != null) {
            wrapper.eq(DsApi::getStatus, status);
        }

        wrapper.orderByDesc(DsApi::getCreatedAt);
        Page<DsApi> result = this.page(page, wrapper);

        // 填充 workflowName
        if (result.getRecords() != null && !result.getRecords().isEmpty()) {
            List<DsWorkflow> workflows = workflowService.list();
            Map<Long, String> workflowMap = workflows.stream()
                .collect(Collectors.toMap(DsWorkflow::getId, DsWorkflow::getName));

            result.getRecords().forEach(api -> {
                if (api.getWorkflowId() != null) {
                    api.setWorkflowName(workflowMap.get(api.getWorkflowId()));
                }
            });
        }

        return result;
    }

    @Override
    public DsApi getByPath(String apiPath) {
        LambdaQueryWrapper<DsApi> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DsApi::getApiPath, apiPath);
        return this.getOne(wrapper);
    }

    @Override
    public boolean publishApi(Long apiId, String reason) {
        DsApi api = this.getById(apiId);
        if (api == null) {
            return false;
        }
        
        api.setStatus(1);
        api.setVersion(api.getVersion() + 1);
        api.setPublishedAt(LocalDateTime.now());
        return this.updateById(api);
    }

    @Override
    public boolean offlineApi(Long apiId) {
        DsApi api = this.getById(apiId);
        if (api == null) {
            return false;
        }
        
        api.setStatus(2);
        return this.updateById(api);
    }

    @Override
    public DsApi cloneApi(Long apiId, String newName, String newPath) {
        DsApi source = this.getById(apiId);
        if (source == null) {
            return null;
        }
        
        DsApi clone = new DsApi();
        clone.setWorkflowId(source.getWorkflowId());
        clone.setName(newName);
        clone.setApiPath(newPath);
        clone.setProtocol(source.getProtocol());
        clone.setRequestMethod(source.getRequestMethod());
        clone.setApiMode(source.getApiMode());
        clone.setDatasourceId(source.getDatasourceId());
        clone.setTableName(source.getTableName());
        clone.setSqlContent(source.getSqlContent());
        clone.setReturnType(source.getReturnType());
        clone.setIsPaging(source.getIsPaging());
        clone.setPageSizeLimit(source.getPageSizeLimit());
        clone.setTimeout(source.getTimeout());
        clone.setVisibleRange(source.getVisibleRange());
        clone.setDescription(source.getDescription());
        clone.setTags(source.getTags());
        clone.setStatus(0);
        clone.setVersion(1);
        
        this.save(clone);
        return clone;
    }
}

