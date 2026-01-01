package com.dsp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dsp.entity.DsApiCallLog;
import org.apache.ibatis.annotations.Mapper;

/**
 * 数据服务API调用日志Mapper
 */
@Mapper
public interface DsApiCallLogMapper extends BaseMapper<DsApiCallLog> {
}

