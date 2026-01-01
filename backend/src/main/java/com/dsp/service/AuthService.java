package com.dsp.service;

import com.dsp.dto.LoginRequest;
import com.dsp.vo.LoginVO;

/**
 * 认证服务接口
 */
public interface AuthService {
    
    /**
     * 用户登录
     */
    LoginVO login(LoginRequest request);
    
    /**
     * 用户登出
     */
    void logout();
}

