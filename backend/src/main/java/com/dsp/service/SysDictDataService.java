package com.dsp.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.SysDictData;
import java.util.List;

public interface SysDictDataService extends IService<SysDictData> {
    List<SysDictData> listByDictType(String dictType);
}

