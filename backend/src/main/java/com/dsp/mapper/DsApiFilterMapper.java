package com.dsp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dsp.entity.DsApiFilter;
import org.apache.ibatis.annotations.Mapper;

/**
 * API过滤器配置Mapper
 */
@Mapper
public interface DsApiFilterMapper extends BaseMapper<DsApiFilter> {
}

