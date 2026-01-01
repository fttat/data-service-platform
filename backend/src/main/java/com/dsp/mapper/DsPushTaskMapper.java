package com.dsp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dsp.entity.DsPushTask;
import org.apache.ibatis.annotations.Mapper;

/**
 * 数据推送任务Mapper
 */
@Mapper
public interface DsPushTaskMapper extends BaseMapper<DsPushTask> {
}

