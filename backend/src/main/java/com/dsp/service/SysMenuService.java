package com.dsp.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.SysMenu;
import java.util.List;

public interface SysMenuService extends IService<SysMenu> {
    List<SysMenu> getTree(String name);
}

