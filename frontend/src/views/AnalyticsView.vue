<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MetricCard from '@/components/MetricCard.vue'
import UiIcon from '@/components/UiIcon.vue'
import { getAnalytics } from '@/api/analytics'
import type { AnalyticsData } from '@/types/api'

const data = ref<AnalyticsData | null>(null)
const loading = ref(true)
const error = ref('')
const maxActive = computed(() => Math.max(1, ...(data.value?.employees.map((item) => item.active) || [1])))
const maxDynamics = computed(() => Math.max(1, ...(data.value?.dynamics.flatMap((item) => [item.created, item.completed]) || [1])))
const completionRate = computed(() => data.value?.summary.total ? Math.round(data.value.summary.completed / data.value.summary.total * 100) : 0)
const onTimeRate = computed(() => data.value?.summary.completed ? Math.round(data.value.summary.completed_on_time / data.value.summary.completed * 100) : 0)

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    data.value = await getAnalytics()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить аналитику'
  } finally {
    loading.value = false
  }
}

function barHeight(value: number): string {
  return `${Math.max(value > 0 ? 8 : 2, value / maxDynamics.value * 100)}%`
}

onMounted(load)
</script>

<template>
  <div class="analytics-page">
    <section class="page-intro page-intro--compact"><div><span class="eyebrow">Аналитика исполнения</span><h2>Результаты и загрузка команды</h2><p>Показатели помогают увидеть проблемные места, а не только количество задач.</p></div><button class="button button--secondary" @click="load"><UiIcon name="refresh" :size="16" /> Обновить</button></section>
    <div v-if="error" class="inline-alert inline-alert--error">{{ error }}</div>
    <div v-if="loading" class="metrics-grid"><span v-for="index in 4" :key="index" class="skeleton skeleton--metric" /></div>
    <template v-else-if="data">
      <section class="metrics-grid"><MetricCard label="Выполнено вовремя" :value="`${data.summary.completed_on_time}`" :caption="`${onTimeRate}% всех выполненных`" icon="check" tone="green" /><MetricCard label="С опозданием" :value="data.summary.completed_late" caption="Перенос срока не скрывает факт" icon="clock" tone="amber" /><MetricCard label="Текущие просрочки" :value="data.summary.overdue" caption="Незавершённые после срока" icon="alert" tone="red" /><MetricCard label="Ожидание приёмки" :value="`${data.summary.average_acceptance_hours} ч`" :caption="`${data.summary.pending_acceptance} задач сейчас на проверке`" icon="analytics" tone="blue" /></section>
      <div class="analytics-grid">
        <section class="card completion-card"><header class="card__header"><div><h3>Исполнение поручений</h3><p>Общий результат реестра</p></div></header><div class="completion-content"><div class="completion-ring" :style="{ '--rate': `${completionRate * 3.6}deg` }"><div><strong>{{ completionRate }}%</strong><span>выполнено</span></div></div><div class="completion-facts"><div><span>Всего поручений</span><strong>{{ data.summary.total }}</strong></div><div><span>Активные</span><strong>{{ data.summary.active }}</strong></div><div><span>Завершены</span><strong>{{ data.summary.completed }}</strong></div></div></div></section>
        <section class="card dynamics-card"><header class="card__header"><div><h3>Динамика исполнения</h3><p>Создание и завершение по неделям</p></div><div class="chart-legend"><span><i class="legend-dot legend-dot--gray" />Создано</span><span><i class="legend-dot legend-dot--green" />Завершено</span></div></header><div class="dynamics-chart"><div v-for="point in data.dynamics" :key="point.period" class="dynamics-column"><div class="dynamics-bars"><i class="bar-created" :style="{ height: barHeight(point.created) }" :title="`Создано: ${point.created}`" /><i class="bar-completed" :style="{ height: barHeight(point.completed) }" :title="`Завершено: ${point.completed}`" /></div><span>{{ point.period }}</span></div></div></section>
      </div>
      <section class="card workload-card"><header class="card__header"><div><h3>Нагрузка по сотрудникам</h3><p>Количество назначенных поручений и их текущее состояние</p></div><span class="status-badge status-badge--pending">Предварительная оценка</span></header><div class="inline-alert inline-alert--info"><UiIcon name="alert" :size="17" /><span>Данные о трудоёмкости и приоритетах отсутствуют. Небольшое количество задач не означает свободную ёмкость сотрудника.</span></div><div class="workload-table table-wrap"><table class="data-table"><thead><tr><th>Сотрудник</th><th>Активные задачи</th><th>Всего</th><th>Выполнено</th><th>Просрочено</th><th>На приёмке</th></tr></thead><tbody><tr v-for="item in data.employees" :key="item.employee.id"><td><div class="employee-name"><span class="avatar avatar--small">{{ item.employee.full_name.split(' ').map((part) => part[0]).slice(0, 2).join('') }}</span><div><strong>{{ item.employee.full_name }}</strong><span>{{ item.employee.position }}</span></div></div></td><td><div class="active-workload"><div><i :style="{ width: `${item.active / maxActive * 100}%` }" /></div><strong>{{ item.active }}</strong></div></td><td>{{ item.total }}</td><td>{{ item.completed }}</td><td><span :class="{ 'text-danger': item.overdue }">{{ item.overdue }}</span></td><td>{{ item.pending_acceptance }}</td></tr></tbody></table></div></section>
      <section class="card meeting-stats"><header class="card__header"><div><h3>Исполнение по протоколам</h3><p>Сводная картина каждого совещания</p></div></header><div class="meeting-stats__grid"><article v-for="meeting in data.meetings" :key="meeting.meeting_id"><div class="meeting-stats__top"><span class="meeting-number">Протокол № {{ meeting.meeting_number }}</span><strong>{{ meeting.total ? Math.round(meeting.completed / meeting.total * 100) : 0 }}%</strong></div><h4>{{ meeting.topic }}</h4><div class="linear-progress"><i :style="{ width: `${meeting.total ? meeting.completed / meeting.total * 100 : 0}%` }" /></div><footer><span>{{ meeting.completed }} из {{ meeting.total }} выполнено</span><span :class="{ 'text-danger': meeting.overdue }">{{ meeting.overdue }} просрочено</span></footer></article></div></section>
    </template>
  </div>
</template>
