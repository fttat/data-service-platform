package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.entity.SysUser;

/**
 * 用户服务接口
 */
public interface SysUserService extends IService<SysUser> {
    
    /**
     * 分页查询用户
     */
    Page<SysUser> pageList(Page<SysUser> page, String username, String phone, Integer status);
    
    /**
     * 根据用户名查询
     */
    SysUser getByUsername(String username);
    
    /**
     * 新增用户
     */
    boolean createUser(SysUser user);
    
    /**
     * 修改用户
     */
    boolean updateUser(SysUser user);
}

