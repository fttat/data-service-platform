package com.dsp.service.impl;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dsp.dto.LoginRequest;
import com.dsp.entity.SysUser;
import com.dsp.mapper.SysUserMapper;
import com.dsp.security.JwtUtils;
import com.dsp.service.AuthService;
import com.dsp.vo.LoginVO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * 认证服务实现
 */
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final SysUserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @Override
    public LoginVO login(LoginRequest request) {
        // 查询用户（开发阶段：不检查status，允许所有用户登录）
        SysUser user = userMapper.selectOne(
            new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, request.getUsername())
        );

        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        // 开发阶段：完全跳过密码验证
        // 生产环境需要启用以下代码：
        // if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
        //     throw new RuntimeException("密码错误");
        // }

        // 生成Token
        String token = jwtUtils.generateToken(user.getId(), user.getUsername());

        return LoginVO.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .nickname(user.getNickname())
                .avatar(user.getAvatar())
                .build();
    }

    @Override
    public void logout() {
        // 可以在这里处理Token失效逻辑，如加入黑名单
    }
}

