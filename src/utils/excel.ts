import * as XLSX from 'xlsx'
import type { ExcelSheetData, ExcelData } from '@/types'
import {
  SHEET_NAME_KEYWORDS,
  EXCEL_SHEET_NAMES,
} from '@/constants'

/**
 * 解析 Excel 文件
 * @param file Excel 文件
 * @returns 解析后的数据
 */
export async function parseExcelFile(file: File): Promise<ExcelData> {
  try {
    // 使用 Blob.arrayBuffer() 替代 FileReader（更现代的方式）
    const arrayBuffer = await file.arrayBuffer()
    const data = new Uint8Array(arrayBuffer)
    const workbook = XLSX.read(data, { type: 'array' })

    // 获取工作表名称
    const sheetNames = workbook.SheetNames

    // 查找工作表（支持多种命名方式）
    const findSheet = (keywords: readonly string[]): string | undefined => {
      return sheetNames.find((name: string) => {
        const lowerName = name.toLowerCase().replace(/\s+/g, '')
        return keywords.some((keyword: string) => lowerName.includes(keyword))
      })
    }

    const dailySheet =
      findSheet(SHEET_NAME_KEYWORDS.DAILY) || sheetNames[0]
    const weeklySheet =
      findSheet(SHEET_NAME_KEYWORDS.WEEKLY) || sheetNames[1] || sheetNames[0]
    const monthlySheet =
      findSheet(SHEET_NAME_KEYWORDS.MONTHLY) || sheetNames[2] || sheetNames[0]
    const yearlySheet =
      findSheet(SHEET_NAME_KEYWORDS.YEARLY) || sheetNames[3] || sheetNames[0]

    if (!dailySheet || !weeklySheet || !monthlySheet || !yearlySheet) {
      throw new Error(
        `Excel 文件必须包含至少一个工作表。建议工作表名称包含"${EXCEL_SHEET_NAMES.DAILY}"、"${EXCEL_SHEET_NAMES.WEEKLY}"、"${EXCEL_SHEET_NAMES.MONTHLY}"、"${EXCEL_SHEET_NAMES.YEARLY}"关键字`
      )
    }

    // 获取工作表对象并验证
    const dailySheetObj = workbook.Sheets[dailySheet]
    const weeklySheetObj = workbook.Sheets[weeklySheet]
    const monthlySheetObj = workbook.Sheets[monthlySheet]
    const yearlySheetObj = workbook.Sheets[yearlySheet]

    if (!dailySheetObj || !weeklySheetObj || !monthlySheetObj || !yearlySheetObj) {
      throw new Error('无法读取工作表数据，请检查 Excel 文件格式')
    }

    // 解析各个工作表
    const dailyData = parseSheet(dailySheetObj)
    const weeklyData = parseSheet(weeklySheetObj)
    const monthlyData = parseSheet(monthlySheetObj)
    const yearlyData = parseSheet(yearlySheetObj)

    return {
      dailyData,
      weeklyData,
      monthlyData,
      yearlyData,
    }
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : '解析 Excel 文件时发生未知错误'
    throw new Error(errorMessage)
  }
}

/**
 * 解析单个工作表
 * @param sheet 工作表对象
 * @returns 解析后的数据数组
 */
function parseSheet(sheet: XLSX.WorkSheet): ExcelSheetData[] {
  const jsonData = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
  }) as unknown[][]

  if (jsonData.length < 2) {
    return []
  }

  // 假设第一行是表头，从第二行开始读取数据
  // 第一列是用户名，第二列是姓名，第三列是积分
  const result: ExcelSheetData[] = []

  for (let i = 1; i < jsonData.length; i++) {
    const row = jsonData[i]
    if (row && Array.isArray(row) && row.length >= 3) {
      const usernameValue = row[0]
      const realNameValue = row[1]
      const pointsValue = row[2]

      const username =
        usernameValue !== null && usernameValue !== undefined
          ? String(usernameValue).trim()
          : ''
      const realName =
        realNameValue !== null && realNameValue !== undefined
          ? String(realNameValue).trim()
          : ''
      const points =
        pointsValue !== null && pointsValue !== undefined
          ? Number.parseFloat(String(pointsValue))
          : 0

      if (
        username &&
        realName &&
        Number.isFinite(points) &&
        !Number.isNaN(points)
      ) {
        result.push({ username, realName, points })
      }
    }
  }

  return result
}

