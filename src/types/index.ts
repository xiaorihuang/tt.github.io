/**
 * Excel 数据相关类型定义
 */

export interface ExcelSheetData {
  username: string // 用户名
  realName: string // 姓名
  points: number // 积分
}

export interface ExcelData {
  dailyData: ExcelSheetData[]
  weeklyData: ExcelSheetData[]
  monthlyData: ExcelSheetData[]
  yearlyData: ExcelSheetData[]
}

export interface StoredExcelData {
  id: number
  fileName: string
  uploadTime: number
  dailyData: ExcelSheetData[]
  weeklyData: ExcelSheetData[]
  monthlyData: ExcelSheetData[]
  yearlyData: ExcelSheetData[]
}

export interface DataStatistics {
  total: number
  count: number
  avg: number
  max: number
  min: number
  maxUser: string // 最大值对应的姓名
  minUser: string // 最小值对应的姓名
}

export interface SummaryData {
  daily: DataStatistics
  weekly: DataStatistics
  monthly: DataStatistics
  yearly: DataStatistics
}

