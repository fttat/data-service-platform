package com.dsp.controller;

import com.dsp.common.Result;
import com.dsp.entity.*;
import com.dsp.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@Tag(name = "数据修复")
@RestController
@RequestMapping("/system/fix")
@RequiredArgsConstructor
public class DataFixController {

    private final SysRoleService roleService;
    private final SysDeptService deptService;
    private final SysMenuService menuService;
    private final SysUserService userService;
    private final JdbcTemplate jdbcTemplate;

    @Operation(summary = "修复数据库结构和中文数据")
    @PostMapping("/all")
    public Result<String> fixAll() {
        fixDbSchema();
        fixAllChineseData();
        return Result.success("数据库结构和数据修复完成");
    }

    @Operation(summary = "修复数据库结构")
    @PostMapping("/schema")
    public Result<String> fixDbSchema() {
        // 添加 ds_workflow 表的 sort_order 列
        try {
            jdbcTemplate.execute("ALTER TABLE ds_workflow ADD COLUMN sort_order INT DEFAULT 0");
        } catch (Exception e) {
            // 列可能已存在
        }
        return Result.success("数据库结构修复完成");
    }

    @Operation(summary = "修复所有中文数据")
    @PostMapping("/chinese")
    public Result<String> fixAllChineseData() {
        fixRoles();
        fixDepts();
        fixUsers();
        fixMenus();
        fixDictTypes();
        fixDictData();
        fixConfigs();
        return Result.success("数据修复完成");
    }

    private void fixRoles() {
        SysRole role1 = roleService.getById(1L);
        if (role1 != null) {
            role1.setName("超级管理员");
            role1.setDescription("拥有所有权限");
            roleService.updateById(role1);
        }
        SysRole role2 = roleService.getById(2L);
        if (role2 != null) {
            role2.setName("系统管理员");
            role2.setDescription("系统管理权限");
            roleService.updateById(role2);
        }
        SysRole role3 = roleService.getById(3L);
        if (role3 != null) {
            role3.setName("API开发者");
            role3.setDescription("API开发和管理权限");
            roleService.updateById(role3);
        }
        SysRole role4 = roleService.getById(4L);
        if (role4 != null) {
            role4.setName("普通用户");
            role4.setDescription("基本访问权限");
            roleService.updateById(role4);
        }
    }

    private void fixDepts() {
        SysDept dept1 = deptService.getById(1L);
        if (dept1 != null) {
            dept1.setName("总公司");
            dept1.setLeader("管理员");
            deptService.updateById(dept1);
        }
        SysDept dept2 = deptService.getById(2L);
        if (dept2 != null) {
            dept2.setName("技术部");
            dept2.setLeader("技术总监");
            deptService.updateById(dept2);
        }
        SysDept dept3 = deptService.getById(3L);
        if (dept3 != null) {
            dept3.setName("市场部");
            dept3.setLeader("市场总监");
            deptService.updateById(dept3);
        }
        SysDept dept4 = deptService.getById(4L);
        if (dept4 != null) {
            dept4.setName("财务部");
            dept4.setLeader("财务总监");
            deptService.updateById(dept4);
        }
        SysDept dept5 = deptService.getById(5L);
        if (dept5 != null) {
            dept5.setName("研发中心");
            dept5.setLeader("研发经理");
            deptService.updateById(dept5);
        }
    }

    private void fixUsers() {
        SysUser user1 = userService.getById(1L);
        if (user1 != null) {
            user1.setNickname("超级管理员");
            userService.updateById(user1);
        }
        SysUser user2 = userService.getById(2L);
        if (user2 != null) {
            user2.setNickname("开发者");
            userService.updateById(user2);
        }
        SysUser user3 = userService.getById(3L);
        if (user3 != null) {
            user3.setNickname("普通用户");
            userService.updateById(user3);
        }
    }

    private void fixMenus() {
        jdbcTemplate.update("UPDATE sys_menu SET name='工作台' WHERE id=1");
        jdbcTemplate.update("UPDATE sys_menu SET name='数据源管理' WHERE id=2");
        jdbcTemplate.update("UPDATE sys_menu SET name='API管理' WHERE id=3");
        jdbcTemplate.update("UPDATE sys_menu SET name='权限管理' WHERE id=4");
        jdbcTemplate.update("UPDATE sys_menu SET name='用户管理' WHERE id=5");
        jdbcTemplate.update("UPDATE sys_menu SET name='角色管理' WHERE id=6");
        jdbcTemplate.update("UPDATE sys_menu SET name='部门管理' WHERE id=7");
        jdbcTemplate.update("UPDATE sys_menu SET name='系统设置' WHERE id=8");
        jdbcTemplate.update("UPDATE sys_menu SET name='菜单管理' WHERE id=9");
        jdbcTemplate.update("UPDATE sys_menu SET name='字典管理' WHERE id=10");
        jdbcTemplate.update("UPDATE sys_menu SET name='参数设置' WHERE id=11");
        jdbcTemplate.update("UPDATE sys_menu SET name='数据服务' WHERE id=12");
    }

    private void fixDictTypes() {
        jdbcTemplate.update("UPDATE sys_dict_type SET name='性别', remark='用户性别' WHERE code='gender'");
        jdbcTemplate.update("UPDATE sys_dict_type SET name='API状态', remark='API发布状态' WHERE code='api_status'");
        jdbcTemplate.update("UPDATE sys_dict_type SET name='请求方式', remark='HTTP请求方式' WHERE code='request_method'");
        jdbcTemplate.update("UPDATE sys_dict_type SET name='参数类型', remark='API参数类型' WHERE code='param_type'");
    }

    private void fixDictData() {
        jdbcTemplate.update("UPDATE sys_dict_data SET label='男' WHERE type_code='gender' AND value='1'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='女' WHERE type_code='gender' AND value='2'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='未知' WHERE type_code='gender' AND value='0'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='开发中' WHERE type_code='api_status' AND value='0'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='已发布' WHERE type_code='api_status' AND value='1'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='已下线' WHERE type_code='api_status' AND value='2'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='字符串' WHERE type_code='param_type' AND value='STRING'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='整数' WHERE type_code='param_type' AND value='INTEGER'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='长整数' WHERE type_code='param_type' AND value='LONG'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='浮点数' WHERE type_code='param_type' AND value='DOUBLE'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='布尔值' WHERE type_code='param_type' AND value='BOOLEAN'");
        jdbcTemplate.update("UPDATE sys_dict_data SET label='日期' WHERE type_code='param_type' AND value='DATE'");
    }

    private void fixConfigs() {
        jdbcTemplate.update("UPDATE sys_config SET name='系统名称', remark='系统显示名称' WHERE config_key='sys.name'");
        jdbcTemplate.update("UPDATE sys_config SET name='API基础路径', remark='API访问基础路径' WHERE config_key='api.base.path'");
        jdbcTemplate.update("UPDATE sys_config SET name='分页默认大小', remark='列表分页默认条数' WHERE config_key='page.default.size'");
        jdbcTemplate.update("UPDATE sys_config SET name='Token过期时间', remark='JWT Token过期时间(小时)' WHERE config_key='token.expire.hours'");
    }
}

