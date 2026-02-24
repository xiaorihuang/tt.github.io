import type { ExcelSheetData } from '@/types'

/**
 * 等级系统配置（类似王者荣耀）
 */
export interface RankLevel {
  name: string
  minPoints: number
  maxPoints: number
  color: string
}

export const RANK_LEVELS: RankLevel[] = [
  { name: '青铜', minPoints: 0, maxPoints: 10000, color: '#8B7355' },
  { name: '白银', minPoints: 10000, maxPoints: 30000, color: '#C0C0C0' },
  { name: '黄金', minPoints: 30000, maxPoints: 60000, color: '#FFD700' },
  { name: '铂金', minPoints: 60000, maxPoints: 100000, color: '#E5E4E2' },
  { name: '钻石', minPoints: 100000, maxPoints: 150000, color: '#B9F2FF' },
  { name: '星耀', minPoints: 150000, maxPoints: 220000, color: '#9370DB' },
  { name: '王者', minPoints: 220000, maxPoints: 320000, color: '#FF6347' },
  { name: '荣耀王者', minPoints: 320000, maxPoints: Infinity, color: '#FF1493' },
]

/**
 * 根据积分获取等级
 */
export function getRankByPoints(points: number): RankLevel {
  for (const level of RANK_LEVELS) {
    if (points >= level.minPoints && points < level.maxPoints) {
      return level
    }
  }
  // 如果超过最高等级，返回最高等级
  const lastLevel = RANK_LEVELS[RANK_LEVELS.length - 1]
  if (lastLevel) {
    return lastLevel
  }
  // 如果数组为空，返回默认等级（这种情况不应该发生）
  return {
    name: '青铜',
    minPoints: 0,
    maxPoints: 10000,
    color: '#8B7355',
  }
}

/**
 * 计算日数据积分（用于排名）
 */
export function calculateDailyPoints(
  dailyData: ExcelSheetData[]
): Map<string, number> {
  const pointsMap = new Map<string, number>()

  // 只使用日数据计算排名积分
  for (const item of dailyData) {
    const currentPoints = pointsMap.get(item.username) || 0
    pointsMap.set(item.username, currentPoints + item.points)
  }

  return pointsMap
}

/**
 * 计算等级积分（优先使用年数据，没有则使用日数据）
 */
export function calculateLevelPoints(
  dailyData: ExcelSheetData[],
  yearlyData: ExcelSheetData[]
): Map<string, number> {
  const pointsMap = new Map<string, number>()

  // 优先使用年数据
  if (yearlyData.length > 0) {
    for (const item of yearlyData) {
      const currentPoints = pointsMap.get(item.username) || 0
      pointsMap.set(item.username, currentPoints + item.points)
    }
  } else {
    // 如果年数据为空，使用日数据
    for (const item of dailyData) {
      const currentPoints = pointsMap.get(item.username) || 0
      pointsMap.set(item.username, currentPoints + item.points)
    }
  }

  return pointsMap
}

/**
 * 生成排名数据
 */
export interface RankItem {
  rank: number
  username: string
  realName: string
  totalPoints: number
  level: RankLevel
}

export function generateRanking(
  dailyData: ExcelSheetData[],
  weeklyData: ExcelSheetData[],
  monthlyData: ExcelSheetData[],
  yearlyData: ExcelSheetData[]
): RankItem[] {
  // 排名积分：只使用日数据
  const rankPointsMap = calculateDailyPoints(dailyData)
  // 等级积分：优先使用年数据，没有则使用日数据
  const levelPointsMap = calculateLevelPoints(dailyData, yearlyData)
  
  const rankItems: RankItem[] = []

  // 创建排名项（基于日数据积分）
  for (const [username, rankPoints] of rankPointsMap.entries()) {
    // 找到对应的姓名（优先从日数据中找）
    const userData =
      dailyData.find((d) => d.username === username) ||
      weeklyData.find((d) => d.username === username) ||
      monthlyData.find((d) => d.username === username) ||
      yearlyData.find((d) => d.username === username)

    if (userData && userData.realName) {
      // 获取等级积分（用于等级划分）
      const levelPoints = levelPointsMap.get(username) || 0
      
      rankItems.push({
        rank: 0, // 稍后排序
        username,
        realName: userData.realName,
        totalPoints: rankPoints, // 排名使用日数据积分
        level: getRankByPoints(levelPoints), // 等级使用年数据或日数据积分
      })
    }
  }

  // 按日数据积分降序排序
  rankItems.sort((a, b) => b.totalPoints - a.totalPoints)

  // 分配排名
  rankItems.forEach((item, index) => {
    item.rank = index + 1
  })

  return rankItems
}

