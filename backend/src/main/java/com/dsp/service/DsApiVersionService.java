package com.dsp.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsApiVersion;
import java.util.List;

/**
 * API版本服务接口
 */
public interface DsApiVersionService extends IService<DsApiVersion> {
    
    /**
     * 根据API ID获取版本列表
     */
    List<DsApiVersion> listByApiId(Long apiId);
    
    /**
     * 获取最新版本
     */
    DsApiVersion getLatestVersion(Long apiId);
    
    /**
     * 创建新版本
     */
    DsApiVersion createVersion(Long apiId, String apiContent, String reason);
}

