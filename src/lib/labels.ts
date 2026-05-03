// 字段中文映射 — 集中管理，方便维护

export const statusLabelMap: Record<string, string> = {
  new: '待跟进',
  contacted: '已联系',
  converted: '已转化',
  lost: '无效线索',
}

export const scoreLevelLabelMap: Record<string, string> = {
  high: '高意向',
  medium: '中意向',
  low: '低意向',
}

export const contactTypeLabelMap: Record<string, string> = {
  wechat: '微信',
  phone: '手机号',
}

export const conversationStatusLabelMap: Record<string, string> = {
  active: '进行中',
  captured: '已留资',
  closed: '已结束',
}

export const sourceLabelMap: Record<string, string> = {
  qrcode: '扫码',
  link: '链接',
  wechat: '微信',
  douyin: '抖音',
}

export const aiPersonalityLabelMap: Record<string, string> = {
  friendly: '亲和友好',
  professional: '专业严谨',
  strict: '严格正式',
}

export const faqCategoryLabelMap: Record<string, string> = {
  general: '综合问题',
  price: '价格相关',
  schedule: '上课安排',
  refund: '退费政策',
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
