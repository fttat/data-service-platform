package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.SysRole;

public interface SysRoleService extends IService<SysRole> {
    Page<SysRole> pageList(Page<SysRole> page, String name);
}

