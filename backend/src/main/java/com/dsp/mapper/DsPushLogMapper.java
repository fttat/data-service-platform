package com.dsp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dsp.entity.DsPushLog;
import org.apache.ibatis.annotations.Mapper;

/**
 * 数据推送日志Mapper
 */
@Mapper
public interface DsPushLogMapper extends BaseMapper<DsPushLog> {
}

