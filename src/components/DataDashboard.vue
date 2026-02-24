<template>
  <div class="data-dashboard">
    <a-card v-if="!excelStore.currentData" :bordered="false">
      <a-empty description="请先导入 Excel 数据" />
    </a-card>

    <div v-else class="dashboard-content">
      <!-- 数据概览卡片 -->
      <a-row :gutter="[16, 16]" class="summary-cards">
        <a-col :xs="24" :sm="12" :md="6">
          <StatisticCard
            title="日数据统计"
            :value="excelStore.summary.daily.total"
            :avg="excelStore.summary.daily.avg"
            :max="excelStore.summary.daily.max"
            :min="excelStore.summary.daily.min"
            :count="excelStore.summary.daily.count"
            :max-user="excelStore.summary.daily.maxUser"
            :min-user="excelStore.summary.daily.minUser"
            type="daily"
            :icon="CalendarOutlined"
          />
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <StatisticCard
            title="周数据统计"
            :value="excelStore.summary.weekly.total"
            :avg="excelStore.summary.weekly.avg"
            :max="excelStore.summary.weekly.max"
            :min="excelStore.summary.weekly.min"
            :count="excelStore.summary.weekly.count"
            :max-user="excelStore.summary.weekly.maxUser"
            :min-user="excelStore.summary.weekly.minUser"
            type="weekly"
            :icon="BarChartOutlined"
          />
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <StatisticCard
            title="月数据统计"
            :value="excelStore.summary.monthly.total"
            :avg="excelStore.summary.monthly.avg"
            :max="excelStore.summary.monthly.max"
            :min="excelStore.summary.monthly.min"
            :count="excelStore.summary.monthly.count"
            :max-user="excelStore.summary.monthly.maxUser"
            :min-user="excelStore.summary.monthly.minUser"
            type="monthly"
            :icon="BarChartOutlined"
          />
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <StatisticCard
            title="年数据统计"
            :value="excelStore.summary.yearly.total"
            :avg="excelStore.summary.yearly.avg"
            :max="excelStore.summary.yearly.max"
            :min="excelStore.summary.yearly.min"
            :count="excelStore.summary.yearly.count"
            :max-user="excelStore.summary.yearly.maxUser"
            :min-user="excelStore.summary.yearly.minUser"
            type="yearly"
            :icon="LineChartOutlined"
          />
        </a-col>
      </a-row>

      <!-- 图表展示 -->
      <a-row :gutter="[16, 16]" class="chart-row">
        <a-col :xs="24" :lg="12">
          <a-card title="日数据趋势" :bordered="false">
            <div ref="dailyChartRef" class="chart-container"></div>
          </a-card>
        </a-col>

        <a-col :xs="24" :lg="12">
          <a-card title="周数据趋势" :bordered="false">
            <div ref="weeklyChartRef" class="chart-container"></div>
          </a-card>
        </a-col>

        <a-col :xs="24" :lg="12">
          <a-card title="月数据趋势" :bordered="false">
            <div ref="monthlyChartRef" class="chart-container"></div>
          </a-card>
        </a-col>

        <a-col :xs="24" :lg="12">
          <a-card title="年数据趋势" :bordered="false">
            <div ref="yearlyChartRef" class="chart-container"></div>
          </a-card>
        </a-col>

        <a-col :xs="24">
          <a-card title="数据对比分析" :bordered="false">
            <template #extra>
              <span style="font-size: 12px; color: #999;">
                显示前15名用户在日、周、月、年四个阶段的积分对比
              </span>
            </template>
            <div ref="compareChartRef" class="chart-container compare-chart"></div>
          </a-card>
        </a-col>
      </a-row>

      <!-- 数据表格 -->
      <a-row :gutter="[16, 16]" class="table-row">
        <a-col :xs="24" :lg="6">
          <a-card title="日数据详情" :bordered="false">
            <a-table
              :columns="columns"
              :data-source="sortedDailyData"
              :pagination="{
                current: dailyTablePage,
                pageSize: 10,
                showSizeChanger: false,
                showTotal: (total: number) => `共 ${total} 条`,
                onChange: (page: number) => { dailyTablePage = page },
              }"
              size="small"
              :scroll="{ y: 300 }"
            />
          </a-card>
        </a-col>

        <a-col :xs="24" :lg="6">
          <a-card title="周数据详情" :bordered="false">
            <a-table
              :columns="columns"
              :data-source="sortedWeeklyData"
              :pagination="{
                current: weeklyTablePage,
                pageSize: 10,
                showSizeChanger: false,
                showTotal: (total: number) => `共 ${total} 条`,
                onChange: (page: number) => { weeklyTablePage = page },
              }"
              size="small"
              :scroll="{ y: 300 }"
            />
          </a-card>
        </a-col>

        <a-col :xs="24" :lg="6">
          <a-card title="月数据详情" :bordered="false">
            <a-table
              :columns="columns"
              :data-source="sortedMonthlyData"
              :pagination="{
                current: monthlyTablePage,
                pageSize: 10,
                showSizeChanger: false,
                showTotal: (total: number) => `共 ${total} 条`,
                onChange: (page: number) => { monthlyTablePage = page },
              }"
              size="small"
              :scroll="{ y: 300 }"
            />
          </a-card>
        </a-col>

        <a-col :xs="24" :lg="6">
          <a-card title="年数据详情" :bordered="false">
            <a-table
              :columns="columns"
              :data-source="sortedYearlyData"
              :pagination="{
                current: yearlyTablePage,
                pageSize: 10,
                showSizeChanger: false,
                showTotal: (total: number) => `共 ${total} 条`,
                onChange: (page: number) => { yearlyTablePage = page },
              }"
              size="small"
              :scroll="{ y: 300 }"
            />
          </a-card>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onUnmounted, inject, onBeforeUnmount, type Ref } from 'vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  CalendarOutlined,
  BarChartOutlined,
  LineChartOutlined,
} from '@ant-design/icons-vue'
import { useExcelStore } from '@/stores/excel'
import StatisticCard from '@/components/StatisticCard.vue'
import type { ExcelSheetData } from '@/types'

const excelStore = useExcelStore()
const activeTab = inject<Ref<string>>('activeTab', ref('import'))

// 图表缓存
const chartCache = ref<Map<string, EChartsOption>>(new Map())
const isVisible = ref<boolean>(true)

const dailyChartRef = ref<HTMLDivElement>()
const weeklyChartRef = ref<HTMLDivElement>()
const monthlyChartRef = ref<HTMLDivElement>()
const yearlyChartRef = ref<HTMLDivElement>()
const compareChartRef = ref<HTMLDivElement>()

let dailyChart: echarts.ECharts | null = null
let weeklyChart: echarts.ECharts | null = null
let monthlyChart: echarts.ECharts | null = null
let yearlyChart: echarts.ECharts | null = null
let compareChart: echarts.ECharts | null = null

interface TableColumn {
  title: string
  dataIndex?: keyof ExcelSheetData | string
  key: string
  align?: 'left' | 'right' | 'center'
  width?: number
  customRender?: (params: { text?: any; record?: ExcelSheetData; index: number }) => any
  render?: (value: number) => string
}

const columns: TableColumn[] = [
  {
    title: '排名',
    dataIndex: 'rank',
    key: 'rank',
    align: 'center',
    width: 80,
  },
  {
    title: '用户名',
    dataIndex: 'username',
    key: 'username',
  },
  {
    title: '姓名',
    dataIndex: 'realName',
    key: 'realName',
  },
  {
    title: '积分',
    dataIndex: 'points',
    key: 'points',
    align: 'right',
    customRender: ({ text }: { text?: number }): string => (text || 0).toLocaleString(),
  },
]

// 对数据进行排序（按积分从高到低）并添加排名
interface RankedData extends ExcelSheetData {
  rank: number
}

const getSortedData = (data: ExcelSheetData[]): RankedData[] => {
  const sorted = [...data].sort((a, b) => b.points - a.points)
  return sorted.map((item, index) => ({
    ...item,
    rank: index + 1,
  }))
}

// 计算属性：获取排序后的数据（包含排名）
// 表格分页状态
const dailyTablePage = ref(1)
const weeklyTablePage = ref(1)
const monthlyTablePage = ref(1)
const yearlyTablePage = ref(1)

const sortedDailyData = computed<RankedData[]>(() => {
  if (!excelStore.currentData) return []
  return getSortedData(excelStore.currentData.dailyData)
})

const sortedWeeklyData = computed<RankedData[]>(() => {
  if (!excelStore.currentData) return []
  return getSortedData(excelStore.currentData.weeklyData)
})

const sortedMonthlyData = computed<RankedData[]>(() => {
  if (!excelStore.currentData) return []
  return getSortedData(excelStore.currentData.monthlyData)
})

const sortedYearlyData = computed<RankedData[]>(() => {
  if (!excelStore.currentData) return []
  return getSortedData(excelStore.currentData.yearlyData)
})

// 监听数据变化，重置分页
watch(
  () => excelStore.currentData?.id,
  () => {
    dailyTablePage.value = 1
    weeklyTablePage.value = 1
    monthlyTablePage.value = 1
    yearlyTablePage.value = 1
  }
)

// 初始化图表
const initCharts = async (): Promise<void> => {
  await nextTick()

  // 如果不在统计 tab，不初始化图表
  if (activeTab.value !== 'statistics') {
    return
  }

  if (!excelStore.currentData) {
    // 销毁所有图表
    dailyChart?.dispose()
    weeklyChart?.dispose()
    monthlyChart?.dispose()
    yearlyChart?.dispose()
    compareChart?.dispose()
    dailyChart = null
    weeklyChart = null
    monthlyChart = null
    yearlyChart = null
    compareChart = null
    return
  }

  // 确保图表容器存在
  if (
    !dailyChartRef.value ||
    !weeklyChartRef.value ||
    !monthlyChartRef.value ||
    !yearlyChartRef.value ||
    !compareChartRef.value
  ) {
    return
  }

  // 日数据图表
  if (dailyChartRef.value) {
    if (dailyChart) {
      dailyChart.dispose()
    }
    dailyChart = echarts.init(dailyChartRef.value)
    const dailyOption: EChartsOption = {
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        type: 'category',
        data: excelStore.currentData.dailyData.map((item) => item.realName),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          data: excelStore.currentData.dailyData.map((item) => item.points),
          type: 'line',
          smooth: true,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
              { offset: 1, color: 'rgba(24, 144, 255, 0.1)' },
            ]),
          },
          itemStyle: {
            color: '#1890ff',
          },
        },
      ],
    }
    dailyChart.setOption(dailyOption)
  }

  // 周数据图表
  if (weeklyChartRef.value) {
    if (weeklyChart) {
      weeklyChart.dispose()
    }
    weeklyChart = echarts.init(weeklyChartRef.value)
    const weeklyOption: EChartsOption = {
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        type: 'category',
        data: excelStore.currentData.weeklyData.map((item) => item.realName),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          data: excelStore.currentData.weeklyData.map((item) => item.points),
          type: 'bar',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#52c41a' },
              { offset: 1, color: '#73d13d' },
            ]),
          },
        },
      ],
    }
    weeklyChart.setOption(weeklyOption)
  }

  // 月数据图表
  if (monthlyChartRef.value) {
    if (monthlyChart) {
      monthlyChart.dispose()
    }
    monthlyChart = echarts.init(monthlyChartRef.value)
    const monthlyOption: EChartsOption = {
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        type: 'category',
        data: excelStore.currentData.monthlyData.map((item) => item.realName),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          data: excelStore.currentData.monthlyData.map((item) => item.points),
          type: 'bar',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#52c41a' },
              { offset: 1, color: '#73d13d' },
            ]),
          },
        },
      ],
    }
    monthlyChart.setOption(monthlyOption)
  }

  // 年数据图表
  if (yearlyChartRef.value) {
    if (yearlyChart) {
      yearlyChart.dispose()
    }
    yearlyChart = echarts.init(yearlyChartRef.value)
    const yearlyOption: EChartsOption = {
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        type: 'category',
        data: excelStore.currentData.yearlyData.map((item) => item.realName),
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          data: excelStore.currentData.yearlyData.map((item) => item.points),
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#faad14',
          },
          lineStyle: {
            width: 3,
          },
        },
      ],
    }
    yearlyChart.setOption(yearlyOption)
  }

  // 对比图表 - 优化为多维度对比（显示每个用户在四个阶段的积分）
  if (compareChartRef.value) {
    if (compareChart) {
      compareChart.dispose()
    }
    compareChart = echarts.init(compareChartRef.value)

    // 获取所有用户（从日数据中获取，因为排名基于日数据）
    const allUsers = new Map<
      string,
      { realName: string; daily: number; weekly: number; monthly: number; yearly: number }
    >()

    // 收集日数据
    excelStore.currentData.dailyData.forEach((item) => {
      allUsers.set(item.username, {
        realName: item.realName,
        daily: item.points,
        weekly: 0,
        monthly: 0,
        yearly: 0,
      })
    })

    // 更新周数据
    excelStore.currentData.weeklyData.forEach((item) => {
      const user = allUsers.get(item.username)
      if (user) {
        user.weekly = item.points
      } else {
        allUsers.set(item.username, {
          realName: item.realName,
          daily: 0,
          weekly: item.points,
          monthly: 0,
          yearly: 0,
        })
      }
    })

    // 更新月数据
    excelStore.currentData.monthlyData.forEach((item) => {
      const user = allUsers.get(item.username)
      if (user) {
        user.monthly = item.points
      } else {
        allUsers.set(item.username, {
          realName: item.realName,
          daily: 0,
          weekly: 0,
          monthly: item.points,
          yearly: 0,
        })
      }
    })

    // 更新年数据
    excelStore.currentData.yearlyData.forEach((item) => {
      const user = allUsers.get(item.username)
      if (user) {
        user.yearly = item.points
      } else {
        allUsers.set(item.username, {
          realName: item.realName,
          daily: 0,
          weekly: 0,
          monthly: 0,
          yearly: item.points,
        })
      }
    })

    // 转换为数组并按日数据积分排序（取前15名，避免图表过于拥挤）
    const userArray = Array.from(allUsers.values())
      .sort((a, b) => b.daily - a.daily)
      .slice(0, 15)

    const userNames = userArray.map((u) => u.realName)
    const dailyPoints = userArray.map((u) => u.daily)
    const weeklyPoints = userArray.map((u) => u.weekly)
    const monthlyPoints = userArray.map((u) => u.monthly)
    const yearlyPoints = userArray.map((u) => u.yearly)

    const compareOption: EChartsOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: (params: any) => {
          if (!Array.isArray(params)) return ''
          let result = `${params[0].axisValue}<br/>`
          params.forEach((param: any) => {
            result += `${param.marker}${param.seriesName}: ${param.value.toLocaleString()} 分<br/>`
          })
          return result
        },
      },
      legend: {
        data: ['日数据', '周数据', '月数据', '年数据'],
        top: 10,
        textStyle: {
          color: '#333',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: userNames,
        axisLabel: {
          rotate: 45,
          interval: 0,
          fontSize: 11,
        },
        axisLine: {
          lineStyle: {
            color: '#666',
          },
        },
      },
      yAxis: {
        type: 'value',
        name: '积分',
        nameTextStyle: {
          color: '#666',
        },
        axisLine: {
          lineStyle: {
            color: '#666',
          },
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#e0e0e0',
          },
        },
      },
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100,
        },
        {
          type: 'slider',
          start: 0,
          end: 100,
          height: 20,
          bottom: 10,
        },
      ],
      series: [
        {
          name: '日数据',
          type: 'bar',
          data: dailyPoints,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#1890ff' },
              { offset: 1, color: '#40a9ff' },
            ]),
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#096dd9' },
                { offset: 1, color: '#1890ff' },
              ]),
            },
          },
          barWidth: '20%',
        },
        {
          name: '周数据',
          type: 'bar',
          data: weeklyPoints,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#52c41a' },
              { offset: 1, color: '#73d13d' },
            ]),
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#389e0d' },
                { offset: 1, color: '#52c41a' },
              ]),
            },
          },
          barWidth: '20%',
        },
        {
          name: '月数据',
          type: 'bar',
          data: monthlyPoints,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#faad14' },
              { offset: 1, color: '#ffc53d' },
            ]),
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#d48806' },
                { offset: 1, color: '#faad14' },
              ]),
            },
          },
          barWidth: '20%',
        },
        {
          name: '年数据',
          type: 'bar',
          data: yearlyPoints,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#ff4d4f' },
              { offset: 1, color: '#ff7875' },
            ]),
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#cf1322' },
                { offset: 1, color: '#ff4d4f' },
              ]),
            },
          },
          barWidth: '20%',
        },
      ],
    }
    compareChart.setOption(compareOption)
  }
}

// 监听 tab 切换
watch(
  () => activeTab.value,
  (newTab) => {
    if (newTab === 'statistics') {
      // 切换到统计 tab 时，延迟初始化图表，确保 DOM 已渲染
      nextTick(() => {
        setTimeout(() => {
          initCharts()
        }, 100)
      })
    }
  },
  { immediate: true }
)

// 监听数据变化，更新图表
watch(
  () => excelStore.currentData,
  () => {
    if (activeTab.value === 'statistics') {
      initCharts()
    }
  },
  { deep: true }
)

// 窗口大小变化时重新调整图表
const handleResize = (): void => {
  if (activeTab.value === 'statistics') {
    dailyChart?.resize()
    weeklyChart?.resize()
    monthlyChart?.resize()
    yearlyChart?.resize()
    compareChart?.resize()
  }
}

// 监听清空所有数据事件
const handleClearAllData = (): void => {
  // 销毁所有图表
  dailyChart?.dispose()
  weeklyChart?.dispose()
  monthlyChart?.dispose()
  yearlyChart?.dispose()
  compareChart?.dispose()
  dailyChart = null
  weeklyChart = null
  monthlyChart = null
  yearlyChart = null
  compareChart = null
}

onMounted((): void => {
  // 只在统计 tab 时初始化
  if (activeTab.value === 'statistics') {
    nextTick(() => {
      setTimeout(() => {
        initCharts()
      }, 100)
    })
  }
  globalThis.addEventListener('resize', handleResize)
  globalThis.addEventListener('clear-all-data', handleClearAllData)
})

onUnmounted((): void => {
  globalThis.removeEventListener('resize', handleResize)
  globalThis.removeEventListener('clear-all-data', handleClearAllData)
  dailyChart?.dispose()
  weeklyChart?.dispose()
  monthlyChart?.dispose()
  yearlyChart?.dispose()
  compareChart?.dispose()
})
</script>

<style scoped lang="less">
.data-dashboard {
  height: 100%;
  overflow-y: auto;

  .dashboard-content {
    min-height: 100%;
  }

  .summary-cards {
    margin-bottom: 16px;
  }

  .chart-row {
    margin-bottom: 16px;
  }

  .chart-container {
    width: 100%;
    height: 400px;
    min-height: 300px;
  }

  .compare-chart {
    height: 500px;
    min-height: 450px;
  }

  .table-row {
    margin-top: 16px;
  }
}
</style>

