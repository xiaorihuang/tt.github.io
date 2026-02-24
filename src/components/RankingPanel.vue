<template>
  <div class="ranking-panel" :class="{ 'fullscreen': isFullscreen }" ref="panelRef">
    <div class="panel-header">
      <div class="header-left">
        <h2 class="title">当日积分排名</h2>
        <div class="time">{{ formattedTime }}</div>
      </div>
      <a-button
        type="text"
        class="fullscreen-btn"
        @click="toggleFullscreen"
      >
        <template #icon>
          <FullscreenOutlined v-if="!isFullscreen" />
          <FullscreenExitOutlined v-else />
        </template>
      </a-button>
    </div>

    <div class="top-three">
      <div
        v-for="(item, index) in topThree"
        :key="item.username"
        class="top-item"
        :class="`rank-${item.rank}`"
      >
        <div class="badge">{{ item.rank }}</div>
        <div class="avatar-wrapper">
          <div
            class="avatar"
            :style="{
              background: `linear-gradient(135deg, ${getAvatarColor(item.username)[0]} 0%, ${getAvatarColor(item.username)[1]} 100%)`,
            }"
          >
            {{ getInitials(item.realName) }}
          </div>
        </div>
        <div class="user-info">
          <div class="name">{{ item.username }}({{ item.realName || '' }})</div>
          <div class="level" :style="{ color: item.level.color }">
            {{ item.level.name }}
          </div>
          <div class="points-display">
            {{ item.totalPoints.toLocaleString() }} 分
          </div>
        </div>
      </div>
    </div>

    <div class="rank-list">
      <div
        v-for="item in rankList"
        :key="item.username"
        class="rank-item"
      >
        <div class="rank-number">{{ item.rank }}</div>
        <div
          class="avatar-small"
          :style="{
            background: `linear-gradient(135deg, ${getAvatarColor(item.username)[0]} 0%, ${getAvatarColor(item.username)[1]} 100%)`,
          }"
        >
          {{ getInitials(item.realName) }}
        </div>
        <div class="user-info-horizontal">
          <div class="name-horizontal">
            {{ item.realName }}({{ item.username }})
          </div>
          <div class="level-horizontal" :style="{ color: item.level.color }">
            {{ item.level.name }}
          </div>
        </div>
        <div class="points">{{ item.totalPoints.toLocaleString() }} 分</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted, onMounted } from 'vue'
import { FullscreenOutlined, FullscreenExitOutlined } from '@ant-design/icons-vue'
import { useExcelStore } from '@/stores/excel'
import { generateRanking, type RankItem } from '@/utils/rank'
import { getAvatarColor, getInitials } from '@/utils/avatar'
import { formatTimeWithWeekday } from '@/utils/format'

const excelStore = useExcelStore()
const panelRef = ref<HTMLDivElement>()
const isFullscreen = ref<boolean>(false)

// 切换全屏
const toggleFullscreen = (): void => {
  if (!panelRef.value) return

  if (isFullscreen.value) {
    // 退出全屏
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if ((document as any).webkitExitFullscreen) {
      ;(document as any).webkitExitFullscreen()
    } else if ((document as any).mozCancelFullScreen) {
      ;(document as any).mozCancelFullScreen()
    } else if ((document as any).msExitFullscreen) {
      ;(document as any).msExitFullscreen()
    }
  } else {
    // 进入全屏
    if (panelRef.value.requestFullscreen) {
      panelRef.value.requestFullscreen()
    } else if ((panelRef.value as any).webkitRequestFullscreen) {
      ;(panelRef.value as any).webkitRequestFullscreen()
    } else if ((panelRef.value as any).mozRequestFullScreen) {
      ;(panelRef.value as any).mozRequestFullScreen()
    } else if ((panelRef.value as any).msRequestFullscreen) {
      ;(panelRef.value as any).msRequestFullscreen()
    }
  }
}

// 监听全屏状态变化
const handleFullscreenChange = (): void => {
  isFullscreen.value = !!(
    document.fullscreenElement ||
    (document as any).webkitFullscreenElement ||
    (document as any).mozFullScreenElement ||
    (document as any).msFullscreenElement
  )
}

// 监听清空所有数据事件
const handleClearAllData = (): void => {
  // 清空排名数据（通过清空当前数据实现）
  excelStore.setCurrentData(null)
}

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('mozfullscreenchange', handleFullscreenChange)
  document.addEventListener('MSFullscreenChange', handleFullscreenChange)
  globalThis.addEventListener('clear-all-data', handleClearAllData)
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
  document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
  globalThis.removeEventListener('clear-all-data', handleClearAllData)
})

// 格式化时间：2026年01月20日星期二13:50
const formattedTime = computed(() => {
  if (!excelStore.currentData) {
    return ''
  }
  return formatTimeWithWeekday(excelStore.currentData.uploadTime)
})

// 生成排名
const ranking = computed<RankItem[]>(() => {
  if (!excelStore.currentData) {
    return []
  }

  return generateRanking(
    excelStore.currentData.dailyData,
    excelStore.currentData.weeklyData,
    excelStore.currentData.monthlyData,
    excelStore.currentData.yearlyData
  )
})

// 前三名
const topThree = computed(() => {
  return ranking.value.slice(0, 3)
})

// 4-10名
const rankList = computed(() => {
  return ranking.value.slice(3, 10)
})

</script>

<style scoped lang="less">
.ranking-panel {
  background: #353e90;
  border-radius: 12px;
  padding: 24px;
  color: #fff;
  min-height: 400px;

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;

    .header-left {
      flex: 1;
      text-align: center;

      .title {
        font-size: 28px;
        font-weight: 600;
        margin: 0 0 12px 0;
        color: #fff;
      }

      .time {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.8);
      }
    }

    .fullscreen-btn {
      color: rgba(255, 255, 255, 0.8);
      font-size: 18px;
      padding: 4px 8px;

      &:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.1);
      }
    }
  }

  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
    border-radius: 0;
  }

  .top-three {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: 24px;
    margin-bottom: 32px;
    flex-wrap: wrap;

    .top-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
      min-width: 120px;
      flex: 0 0 auto;

      .badge {
        position: absolute;
        top: -20px;
        left: 50%;
        transform: translateX(-50%);
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        font-weight: bold;
        z-index: 10;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      }

      &.rank-1 .badge {
        background: linear-gradient(135deg, #ffd700, #ffed4e);
        color: #8b6914;
      }

      &.rank-2 .badge {
        background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
        color: #5a5a5a;
      }

      &.rank-3 .badge {
        background: linear-gradient(135deg, #cd7f32, #e6a85c);
        color: #8b4513;
      }

      .avatar-wrapper {
        margin-top: 30px;
        margin-bottom: 12px;

        .avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: bold;
          color: #fff;
          border: 3px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }
      }

      .user-info {
        text-align: center;

        .name {
          font-size: 16px;
          font-weight: 500;
          margin-bottom: 8px;
          white-space: nowrap;
        }

        .level {
          font-size: 14px;
          font-weight: 600;
        }

        .points-display {
          font-size: 20px;
          font-weight: 700;
          color: #ffd700;
          text-shadow: 0 2px 8px rgba(255, 215, 0, 0.5);
          margin-top: 8px;
          letter-spacing: 1px;
          animation: pulse 2s ease-in-out infinite;
        }
      }

      // 第二名和第三名稍微小一点
      &.rank-2,
      &.rank-3 {
        transform: scale(0.9);
        opacity: 0.95;
      }
    }
  }

  .rank-list {
    display: flex;
    flex-direction: column;
    gap: 10px;

    .rank-item {
      display: flex;
      align-items: center;
      padding: 14px 18px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      gap: 18px;
      transition: all 0.3s;
      border: 1px solid rgba(255, 255, 255, 0.1);

      &:hover {
        background: rgba(255, 255, 255, 0.12);
        transform: translateX(4px);
        border-color: rgba(255, 255, 255, 0.2);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }

      .rank-number {
        font-size: 18px;
        font-weight: bold;
        color: rgba(255, 255, 255, 0.7);
        min-width: 30px;
        text-align: center;
      }

      .avatar-small {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        font-weight: bold;
        color: #fff;
        flex-shrink: 0;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      }

      .user-info-horizontal {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 16px;

        .name-horizontal {
          font-size: 16px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .level-horizontal {
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
        }
      }

      .points {
        font-size: 18px;
        font-weight: bold;
        color: #ffd700;
        min-width: 80px;
        text-align: right;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .ranking-panel {
    padding: 16px;

    .panel-header {
      .title {
        font-size: 20px;
      }

      .time {
        font-size: 14px;
      }
    }

    .top-three {
      gap: 16px;

      .top-item {
        min-width: 100px;

        .avatar-wrapper .avatar {
          width: 60px;
          height: 60px;
          font-size: 24px;
        }

        .user-info {
          .name {
            font-size: 14px;
          }

          .level {
            font-size: 12px;
          }

          .points-display {
            font-size: 16px;
            margin-top: 6px;
          }
        }
      }
    }

    .rank-list {
      .rank-item {
        padding: 10px 12px;
        gap: 12px;

        .rank-number {
          font-size: 16px;
          min-width: 24px;
        }

        .avatar-small {
          width: 32px;
          height: 32px;
          font-size: 14px;
        }

        .user-info-horizontal {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;

          .name-horizontal {
            font-size: 14px;
          }

          .level-horizontal {
            font-size: 12px;
          }
        }

        .points {
          font-size: 16px;
          min-width: 60px;
        }
      }
    }
  }
}

// 大屏显示优化
@media (min-width: 1920px) {
  .ranking-panel {
    padding: 40px;

    .panel-header {
      .title {
        font-size: 36px;
      }

      .time {
        font-size: 20px;
      }
    }

    .top-three {
      gap: 40px;

      .top-item {
        min-width: 160px;

        .avatar-wrapper .avatar {
          width: 100px;
          height: 100px;
          font-size: 40px;
        }

        .user-info {
          .name {
            font-size: 20px;
          }

          .level {
            font-size: 18px;
          }
        }
      }
    }

    .rank-list {
      gap: 16px;

      .rank-item {
        padding: 16px 24px;

        .rank-number {
          font-size: 22px;
        }

        .avatar-small {
          width: 50px;
          height: 50px;
          font-size: 20px;
        }

        .user-info-horizontal {
          .name-horizontal {
            font-size: 20px;
          }

          .level-horizontal {
            font-size: 16px;
          }
        }

        .points {
          font-size: 22px;
        }
      }
    }
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.9;
  }
}
</style>

