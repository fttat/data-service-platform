package com.dsp.config;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dsp.entity.SysUser;
import com.dsp.mapper.SysUserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * 数据初始化器
 * 在应用启动时初始化必要的数据
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final SysUserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        log.info("========================================");
        log.info("开始初始化数据...");
        log.info("========================================");
        
        initAdminUser();
        
        log.info("========================================");
        log.info("数据初始化完成");
        log.info("========================================");
    }

    /**
     * 初始化管理员用户
     */
    private void initAdminUser() {
        // 检查admin用户是否存在
        SysUser existingUser = userMapper.selectOne(
            new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, "admin")
        );

        if (existingUser != null) {
            // 如果用户存在但状态为禁用，则启用它
            if (existingUser.getStatus() != 1) {
                existingUser.setStatus(1);
                userMapper.updateById(existingUser);
                log.info("✓ 管理员用户状态已更新为启用: username={}, nickname={}",
                    existingUser.getUsername(),
                    existingUser.getNickname());
            } else {
                log.info("✓ 管理员用户已存在: username={}, nickname={}, status={}",
                    existingUser.getUsername(),
                    existingUser.getNickname(),
                    existingUser.getStatus());
            }
            return;
        }

        // 创建admin用户
        SysUser adminUser = new SysUser();
        adminUser.setUsername("admin");
        // 密码: 123456
        adminUser.setPassword(passwordEncoder.encode("123456"));
        adminUser.setNickname("超级管理员");
        adminUser.setEmail("admin@example.com");
        adminUser.setStatus(1);

        userMapper.insert(adminUser);
        log.info("✓ 创建管理员用户成功: username=admin, password=123456");
    }
}

