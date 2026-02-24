<template>
  <div class="home-page">
    <a-layout>
      <a-layout-header class="header">
        <h1>Excel 数据分析大屏</h1>
      </a-layout-header>
      <a-layout-content class="content">
        <a-tabs v-model:activeKey="activeTab" type="card" class="main-tabs">
          <a-tab-pane key="import" tab="数据导入">
            <a-row :gutter="[16, 16]">
              <a-col :xs="24" :lg="12">
                <ExcelUpload />
              </a-col>
              <a-col :xs="24" :lg="12">
                <RankingPanel />
              </a-col>
            </a-row>
          </a-tab-pane>
          <a-tab-pane key="statistics" tab="数据统计">
            <DataDashboard />
          </a-tab-pane>
        </a-tabs>
      </a-layout-content>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
import { ref, provide } from 'vue'
import ExcelUpload from '@/components/ExcelUpload.vue'
import DataDashboard from '@/components/DataDashboard.vue'
import RankingPanel from '@/components/RankingPanel.vue'

const activeTab = ref<string>('import')

// 提供 activeTab 给子组件，用于缓存管理
provide('activeTab', activeTab)
</script>

<style scoped lang="less">
.home-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .header {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    padding: 0 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    h1 {
      color: #ffffff;
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }
  }

  .content {
    padding: 24px;
    min-height: calc(100vh - 64px);
    overflow-y: auto;
    max-height: calc(100vh - 64px);
  }

  .main-tabs {
    :deep(.ant-tabs-content-holder) {
      padding-top: 16px;
    }

    :deep(.ant-tabs-tab) {
      font-size: 16px;
      font-weight: 500;
    }
  }
}

@keyframes shimmer {
  0% {
    background-position: 0% center;
  }
  100% {
    background-position: 200% center;
  }
}

@keyframes glow {
  0% {
    filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.5));
  }
  100% {
    filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.8))
      drop-shadow(0 0 30px rgba(147, 197, 253, 0.6));
  }
}
</style>
