import type { MenuModule } from '../types'

const menu: MenuModule = {
  order: 20,
  key: 'infra',
  name: '基础设施',
  subGroups: [
    {
      key: 'log',
      name: 'API 日志',
      menus: [
        {
          key: 'accessLog',
          name: '访问日志',
          icon: 'list',
          iconColor: '#3378f6',
          url: '/pages-infra/api-access-log/index',
          permission: 'infra:api-access-log:query',
        },
        {
          key: 'errorLog',
          name: '错误日志',
          icon: 'exclamation-circle',
          iconColor: '#e6586b',
          url: '/pages-infra/api-error-log/index',
          permission: 'infra:api-error-log:query',
        },
      ],
    },
    {
      key: 'config',
      name: '配置与工具',
      menus: [
        {
          key: 'config',
          name: '配置管理',
          icon: 'settings',
          iconColor: '#119b88',
          url: '/pages-infra/config/index',
          permission: 'infra:config:query',
        },
        {
          key: 'dataSourceConfig',
          name: '数据源配置',
          icon: 'storage',
          iconColor: '#e88a22',
          url: '/pages-infra/data-source-config/index',
          permission: 'infra:data-source-config:query',
        },
        {
          key: 'file',
          name: '文件列表',
          icon: 'folder',
          iconColor: '#8356ed',
          url: '/pages-infra/file/index',
          permissions: ['infra:file:query', 'infra:file-config:query'],
        },
        {
          key: 'job',
          name: '定时任务',
          icon: 'clock-circle',
          iconColor: '#3378f6',
          url: '/pages-infra/job/index',
          permission: 'infra:job:query',
        },
      ],
    },
    {
      key: 'dev',
      name: '开发工具',
      menus: [
        {
          key: 'codegen',
          name: '代码生成',
          icon: 'code',
          iconColor: '#8356ed',
          url: '/pages-infra/codegen/index',
          permission: 'infra:codegen:query',
        },
      ],
    },
    {
      key: 'monitor',
      name: '监控中心',
      menus: [
        {
          key: 'redis',
          name: 'Redis 监控',
          icon: 'folder',
          iconColor: '#119b88',
          url: '/pages-statistics/infra/redis/index',
          permission: 'infra:redis:get-monitor-info',
        },
      ],
    },
  ],
}

export default menu
