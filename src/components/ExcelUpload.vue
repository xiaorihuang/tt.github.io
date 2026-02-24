<template>
  <div class="excel-upload">
    <a-card title="Excel 数据导入" :bordered="false">
      <a-collapse v-model:activeKey="activeKeys" :bordered="false">
        <a-collapse-panel key="upload" :showArrow="false">
          <template #header>
            <span>上传 Excel 文件</span>
          </template>
          <a-upload
            :file-list="fileList"
            :before-upload="beforeUpload"
            @remove="handleRemove"
            accept=".xlsx,.xls"
            :max-count="1"
          >
            <a-button type="primary">
              <template #icon>
                <UploadOutlined />
              </template>
              选择 Excel 文件
            </a-button>
          </a-upload>
          <div class="upload-tip">
            <p style="margin-bottom: 8px; font-weight: 500;">Excel 文件格式要求：</p>
            <ul style="margin: 0; padding-left: 20px;">
              <li>包含"日数据"、"周数据"、"月数据"、"年数据"四个工作表</li>
              <li>每个工作表包含三列：<strong>用户名</strong>、<strong>姓名</strong>、<strong>积分</strong></li>
              <li>第一行为表头，从第二行开始为数据</li>
            </ul>
          </div>
        </a-collapse-panel>

        <a-collapse-panel key="history" :showArrow="false">
          <template #header>
            <span>导入历史</span>
          </template>
          <div class="upload-history">
        <div class="history-header">
          <h3>导入历史</h3>
          <a-popconfirm
            title="确定要清空所有导入历史吗？"
            @confirm="handleClearAll"
          >
            <a-button
              type="link"
              danger
              :disabled="excelStore.dataList.length === 0"
            >
              清空所有
            </a-button>
          </a-popconfirm>
        </div>

        <a-list
          :data-source="excelStore.dataList"
          :loading="loading"
          item-layout="horizontal"
        >
          <template #renderItem="{ item }">
            <a-list-item>
              <template #actions>
                <a-button
                  :type="excelStore.currentData?.id === item.id ? 'primary' : 'default'"
                  @click="handleSelect(item)"
                >
                  查看
                </a-button>
                <a-popconfirm
                  title="确定要删除这条记录吗？"
                  @confirm="handleDelete(item.id)"
                >
                  <a-button type="link" danger>删除</a-button>
                </a-popconfirm>
              </template>
              <a-list-item-meta>
                <template #title>
                  {{ item.fileName }}
                </template>
                <template #description>
                  <span>上传时间：{{ formatTime(item.uploadTime) }}</span>
                  <a-divider type="vertical" />
                  <span>{{ EXCEL_SHEET_NAMES.DAILY }}：{{ item.dailyData.length }} 条</span>
                  <a-divider type="vertical" />
                  <span>{{ EXCEL_SHEET_NAMES.WEEKLY }}：{{ item.weeklyData.length }} 条</span>
                  <a-divider type="vertical" />
                  <span>{{ EXCEL_SHEET_NAMES.MONTHLY }}：{{ item.monthlyData.length }} 条</span>
                  <a-divider type="vertical" />
                  <span>{{ EXCEL_SHEET_NAMES.YEARLY }}：{{ item.yearlyData.length }} 条</span>
                  <a-divider type="vertical" />
                  <span>总用户：{{ getUniqueUsers(item) }} 人</span>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </template>
        </a-list>
          </div>
        </a-collapse-panel>
      </a-collapse>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { message, type UploadFile } from 'ant-design-vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import { useExcelStore } from '@/stores/excel'
import { parseExcelFile } from '@/utils/excel'
import { formatTime } from '@/utils/format'
import type { StoredExcelData } from '@/types'
import { EXCEL_SHEET_NAMES } from '@/constants'

const excelStore = useExcelStore()
const fileList = ref<UploadFile[]>([])
const loading = ref<boolean>(false)
const activeKeys = ref<string[]>([]) // 默认折叠

// 获取唯一用户数
const getUniqueUsers = (item: StoredExcelData): number => {
  const users = new Set<string>()
  item.dailyData.forEach((d) => users.add(d.username))
  item.weeklyData.forEach((d) => users.add(d.username))
  item.monthlyData.forEach((d) => users.add(d.username))
  item.yearlyData.forEach((d) => users.add(d.username))
  return users.size
}

// 上传前处理
const beforeUpload = async (file: File): Promise<boolean> => {
  const isExcel =
    file.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.type === 'application/vnd.ms-excel' ||
    file.name.endsWith('.xlsx') ||
    file.name.endsWith('.xls')

  if (!isExcel) {
    message.error('只能上传 Excel 文件！')
    return false
  }

  try {
    loading.value = true
    message.loading('正在解析 Excel 文件...', 0)

    const data = await parseExcelFile(file)

    // 验证数据
    if (
      data.dailyData.length === 0 &&
      data.weeklyData.length === 0 &&
      data.monthlyData.length === 0 &&
      data.yearlyData.length === 0
    ) {
      message.destroy()
      message.error('Excel 文件中没有有效数据！')
      return false
    }

    // 保存到 IndexedDB
    const id = await excelStore.saveData(file.name, data)

    message.destroy()
    message.success('Excel 文件导入成功！')

    // 自动设置为当前数据
    await excelStore.loadAllData()
    const savedData = excelStore.dataList.find((item) => item.id === id)
    if (savedData) {
      excelStore.setCurrentData(savedData)
    }

    // 清空文件列表
    fileList.value = []

    return false // 阻止自动上传
  } catch (error: unknown) {
    message.destroy()
    const errorMessage =
      error instanceof Error ? error.message : '文件解析失败，请检查文件格式'
    message.error(errorMessage)
    return false
  } finally {
    loading.value = false
  }
}

// 移除文件
const handleRemove = (): void => {
  fileList.value = []
}

// 选择数据
const handleSelect = (item: StoredExcelData): void => {
  excelStore.setCurrentData(item)
  const time = formatTime(item.uploadTime)
  message.success(`${item.fileName}（${time}）`)
}

// 删除数据
const handleDelete = async (id: number): Promise<void> => {
  try {
    await excelStore.removeData(id)
    message.success('删除成功')
  } catch (error: unknown) {
    console.error('删除数据失败:', error)
    message.error('删除失败')
  }
}

// 清空导入历史数据（清空所有数据，包括图表和排名）
const handleClearAll = async (): Promise<void> => {
  try {
    await excelStore.clearData()
    // 触发子组件清空缓存
    globalThis.dispatchEvent(new CustomEvent('clear-all-data'))
    message.success('已清空所有导入历史')
  } catch (error: unknown) {
    console.error('清空数据失败:', error)
    message.error('清空数据失败')
  }
}

// 初始化加载数据
onMounted(async (): Promise<void> => {
  loading.value = true
  try {
    await excelStore.loadAllData()
  } catch (error: unknown) {
    console.error('加载数据失败:', error)
    message.error('加载数据失败')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="less">
.excel-upload {
  .upload-history {
    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 500;
      }
    }
  }

  .upload-tip {
    margin-top: 16px;
    padding: 12px;
    background: #f0f2f5;
    border-radius: 4px;
    font-size: 13px;
    color: #666;
  }
}
</style>

