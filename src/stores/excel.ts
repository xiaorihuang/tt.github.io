import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ExcelData, StoredExcelData, SummaryData } from '@/types'
import {
  saveExcelData,
  getAllExcelData,
  deleteExcelData,
  clearAllData,
} from '@/utils/db'

export const useExcelStore = defineStore('excel', () => {
  const dataList = ref<StoredExcelData[]>([])
  const currentData = ref<StoredExcelData | null>(null)

  // 加载所有数据
  const loadAllData = async (): Promise<void> => {
    dataList.value = await getAllExcelData()
  }

  // 保存数据
  const saveData = async (fileName: string, data: ExcelData): Promise<number> => {
    const id = await saveExcelData({
      fileName,
      ...data,
    })
    await loadAllData()
    return id
  }

  // 删除数据
  const removeData = async (id: number): Promise<void> => {
    await deleteExcelData(id)
    await loadAllData()
    if (currentData.value?.id === id) {
      currentData.value = null
    }
  }

  // 清空所有数据
  const clearData = async (): Promise<void> => {
    await clearAllData()
    dataList.value = []
    currentData.value = null
  }

  // 设置当前数据
  const setCurrentData = (data: StoredExcelData | null): void => {
    currentData.value = data
  }

  // 计算属性：汇总数据
  const summary = computed<SummaryData>(() => {
    if (!currentData.value) {
      return {
        daily: { total: 0, count: 0, avg: 0, max: 0, min: 0, maxUser: '', minUser: '' },
        weekly: { total: 0, count: 0, avg: 0, max: 0, min: 0, maxUser: '', minUser: '' },
        monthly: { total: 0, count: 0, avg: 0, max: 0, min: 0, maxUser: '', minUser: '' },
        yearly: { total: 0, count: 0, avg: 0, max: 0, min: 0, maxUser: '', minUser: '' },
      }
    }

    const calculateStats = (data: StoredExcelData['dailyData']) => {
      if (data.length === 0) {
        return { total: 0, count: 0, avg: 0, max: 0, min: 0, maxUser: '', minUser: '' }
      }
      const values = data.map((item) => item.points)
      const total = values.reduce((sum, val) => sum + val, 0)
      const count = values.length
      const avg = total / count
      const max = Math.max(...values)
      const min = Math.min(...values)
      
      // 找到最大值和最小值对应的用户
      const maxItem = data.find((item) => item.points === max)
      const minItem = data.find((item) => item.points === min)
      
      return {
        total,
        count,
        avg,
        max,
        min,
        maxUser: maxItem?.realName || maxItem?.username || '',
        minUser: minItem?.realName || minItem?.username || '',
      }
    }

    return {
      daily: calculateStats(currentData.value.dailyData),
      weekly: calculateStats(currentData.value.weeklyData),
      monthly: calculateStats(currentData.value.monthlyData),
      yearly: calculateStats(currentData.value.yearlyData),
    }
  })

  return {
    dataList,
    currentData,
    summary,
    loadAllData,
    saveData,
    removeData,
    clearData,
    setCurrentData,
  }
})

