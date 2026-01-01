package com.dsp.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.DsApiParam;
import java.util.List;

/**
 * API参数服务接口
 */
public interface DsApiParamService extends IService<DsApiParam> {
    
    /**
     * 根据API ID获取请求参数
     */
    List<DsApiParam> listRequestParams(Long apiId);
    
    /**
     * 根据API ID获取返回参数
     */
    List<DsApiParam> listResponseParams(Long apiId);
    
    /**
     * 根据API ID删除所有参数
     */
    boolean deleteByApiId(Long apiId);
    
    /**
     * 批量保存参数
     */
    boolean saveParams(Long apiId, List<DsApiParam> params);
}

