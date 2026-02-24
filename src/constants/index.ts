/**
 * 公共常量定义
 */

// Excel 列头名称
export const EXCEL_COLUMNS = {
  USERNAME: '用户名',
  REAL_NAME: '姓名',
  POINTS: '积分',
} as const

// Excel 工作表名称
export const EXCEL_SHEET_NAMES = {
  DAILY: '日数据',
  WEEKLY: '周数据',
  MONTHLY: '月数据',
  YEARLY: '年数据',
} as const

// 工作表名称映射（支持中英文）
export const SHEET_NAME_KEYWORDS = {
  DAILY: ['日', 'daily', 'day'],
  WEEKLY: ['周', 'weekly', 'week'],
  MONTHLY: ['月', 'month', 'monthly'],
  YEARLY: ['年', 'year', 'yearly'],
} as const

