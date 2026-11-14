<script setup lang="ts">
import UiIcon from './UiIcon.vue'

withDefaults(defineProps<{
  label: string
  value: string | number
  caption?: string
  icon?: string
  tone?: 'green' | 'red' | 'amber' | 'blue' | 'neutral'
}>(), { icon: 'analytics', tone: 'neutral', caption: '' })
</script>

<template>
  <article class="metric-card" :class="`metric-card--${tone}`">
    <div class="metric-card__top">
      <span class="metric-card__label">{{ label }}</span>
      <span class="metric-card__icon"><UiIcon :name="icon" :size="19" /></span>
    </div>
    <strong class="metric-card__value">{{ value }}</strong>
    <span v-if="caption" class="metric-card__caption">{{ caption }}</span>
  </article>
</template>
