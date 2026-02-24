<template>
  <a-card :bordered="false" :class="['summary-card', type]">
    <a-statistic :title="title" :value="value" :precision="2">
      <template #prefix>
        <component :is="icon" />
      </template>
      <template #suffix>
        <div class="stat-details">
          <div>平均值：{{ avg.toFixed(2) }}</div>
          <div>
            最大值：{{ max.toFixed(2) }}
            <span v-if="maxUser" class="user-name">({{ maxUser }})</span>
          </div>
          <div>
            最小值：{{ min.toFixed(2) }}
            <span v-if="minUser" class="user-name">({{ minUser }})</span>
          </div>
          <div>数量：{{ count }}</div>
        </div>
      </template>
    </a-statistic>
  </a-card>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

interface Props {
  title: string
  value: number
  avg: number
  max: number
  min: number
  count: number
  maxUser?: string
  minUser?: string
  type: 'daily' | 'weekly' | 'monthly' | 'yearly'
  icon: Component
}

defineProps<Props>()
</script>

<style scoped lang="less">
.summary-card {
  border-radius: 8px;
  transition: all 0.3s ease;
  height: 100%;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &.daily {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;

    :deep(.ant-statistic-title) {
      color: rgba(255, 255, 255, 0.9);
    }

    :deep(.ant-statistic-content) {
      color: #fff;
    }
  }

  &.weekly {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: #fff;

    :deep(.ant-statistic-title) {
      color: rgba(255, 255, 255, 0.9);
    }

    :deep(.ant-statistic-content) {
      color: #fff;
    }
  }

  &.monthly {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    color: #fff;

    :deep(.ant-statistic-title) {
      color: rgba(255, 255, 255, 0.9);
    }

    :deep(.ant-statistic-content) {
      color: #fff;
    }
  }

  &.yearly {
    background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
    color: #fff;

    :deep(.ant-statistic-title) {
      color: rgba(255, 255, 255, 0.9);
    }

    :deep(.ant-statistic-content) {
      color: #fff;
    }
  }

  .stat-details {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.85);
    margin-top: 8px;
    line-height: 1.6;

    .user-name {
      font-size: 11px;
      opacity: 0.8;
    }
  }
}
</style>

