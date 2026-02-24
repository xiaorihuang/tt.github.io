/**
 * 头像相关工具函数
 */

// 预定义的颜色列表（美观的渐变色）
const AVATAR_COLORS = [
  ['#667eea', '#764ba2'], // 紫色渐变
  ['#f093fb', '#f5576c'], // 粉红渐变
  ['#4facfe', '#00f2fe'], // 蓝色渐变
  ['#43e97b', '#38f9d7'], // 绿色渐变
  ['#fa709a', '#fee140'], // 粉黄渐变
  ['#30cfd0', '#330867'], // 青紫渐变
  ['#a8edea', '#fed6e3'], // 青粉渐变
  ['#ff9a9e', '#fecfef'], // 粉红渐变
  ['#ffecd2', '#fcb69f'], // 橙黄渐变
  ['#ff8a80', '#ea4c89'], // 红粉渐变
  ['#84fab0', '#8fd3f4'], // 青蓝渐变
  ['#a1c4fd', '#c2e9fb'], // 浅蓝渐变
]

/**
 * 根据用户名生成随机但稳定的颜色
 */
export function getAvatarColor(username: string): string[] {
  // 使用用户名的哈希值来选择颜色，确保同一用户总是得到相同颜色
  let hash = 0
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length
  const color = AVATAR_COLORS[index]
  if (color) {
    return color
  }
  // 如果数组为空（不应该发生），返回默认颜色
  return AVATAR_COLORS[0] || ['#667eea', '#764ba2']
}

/**
 * 获取姓名首字符（用于头像显示）
 */
export function getInitials(name: string | undefined): string {
  if (!name || name.length === 0) return '?'
  // 取第一个字符
  const firstChar = name.charAt(0)
  return firstChar || '?'
}

