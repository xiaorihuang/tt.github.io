import { openDB } from 'idb'
import type { DBSchema, IDBPDatabase } from 'idb'
import type { ExcelSheetData } from '@/types'

// 定义数据库结构
interface ExcelDB extends DBSchema {
  excelData: {
    key: number
    value: {
      id?: number // 使用 autoIncrement 时，添加时 id 是可选的
      fileName: string
      uploadTime: number
      dailyData: ExcelSheetData[]
      weeklyData: ExcelSheetData[]
      monthlyData: ExcelSheetData[]
      yearlyData: ExcelSheetData[]
    }
    indexes: { 'by-uploadTime': number }
  }
}

// 数据库名称和版本
const DB_NAME = 'excel-data-db'
const DB_VERSION = 1

// 打开数据库
export async function openDatabase(): Promise<IDBPDatabase<ExcelDB>> {
  return openDB<ExcelDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // 创建对象存储
      const excelStore = db.createObjectStore('excelData', {
        keyPath: 'id',
        autoIncrement: true,
      })
      // 创建索引
      excelStore.createIndex('by-uploadTime', 'uploadTime')
    },
  })
}

// 保存 Excel 数据
export async function saveExcelData(data: {
  fileName: string
  dailyData: ExcelSheetData[]
  weeklyData: ExcelSheetData[]
  monthlyData: ExcelSheetData[]
  yearlyData: ExcelSheetData[]
}): Promise<number> {
  const db = await openDatabase()
  // 由于使用了 autoIncrement，id 会自动生成，不需要手动添加
  const result = await db.add('excelData', {
    fileName: data.fileName,
    uploadTime: Date.now(),
    dailyData: data.dailyData,
    weeklyData: data.weeklyData,
    monthlyData: data.monthlyData,
    yearlyData: data.yearlyData,
  })
  return result
}

// 获取所有 Excel 数据
export async function getAllExcelData(): Promise<
  Array<ExcelDB['excelData']['value'] & { id: number }>
> {
  const db = await openDatabase()
  const data = await db.getAll('excelData')
  // 确保所有数据都有 id（autoIncrement 保证）
  return data.filter((item): item is ExcelDB['excelData']['value'] & { id: number } => 
    item.id !== undefined
  )
}

// 根据 ID 获取 Excel 数据
export async function getExcelDataById(
  id: number
): Promise<(ExcelDB['excelData']['value'] & { id: number }) | undefined> {
  const db = await openDatabase()
  const data = await db.get('excelData', id)
  if (!data?.id) {
    return undefined
  }
  return data as ExcelDB['excelData']['value'] & { id: number }
}

// 删除 Excel 数据
export async function deleteExcelData(id: number): Promise<void> {
  const db = await openDatabase()
  await db.delete('excelData', id)
}

// 清空所有数据
export async function clearAllData(): Promise<void> {
  const db = await openDatabase()
  await db.clear('excelData')
}

