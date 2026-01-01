package com.dsp.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.dsp.dto.QueryRequestDTO;
import com.dsp.dto.QueryResultDTO;
import com.dsp.entity.DsDatasource;

/**
 * 数据源服务接口
 */
public interface DatasourceService extends IService<DsDatasource> {

    /**
     * 分页查询数据源
     */
    Page<DsDatasource> pageList(Page<DsDatasource> page, String name, String type);

    /**
     * 测试数据源连接
     */
    boolean testConnection(DsDatasource datasource);

    /**
     * 执行查询
     */
    QueryResultDTO executeQuery(QueryRequestDTO request);

    /**
     * 预览数据（查询前N行）
     */
    QueryResultDTO previewData(Long datasourceId, String tableName, Integer maxRows);

    /**
     * 获取数据库表列表
     */
    java.util.List<java.util.Map<String, String>> getTables(Long datasourceId);

    /**
     * 获取表的字段列表
     */
    java.util.List<java.util.Map<String, String>> getTableColumns(Long datasourceId, String tableName);
}

