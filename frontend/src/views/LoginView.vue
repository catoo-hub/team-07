<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import UiIcon from '@/components/UiIcon.vue'
import { isDemoMode } from '@/api/client'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const email = ref(isDemoMode ? 'manager@demo.ru' : '')
const password = ref(isDemoMode ? 'demo' : '')
const error = ref('')

async function submit(): Promise<void> {
  error.value = ''
  if (!email.value || !password.value) {
    error.value = 'Введите email и пароль'
    return
  }
  try {
    await auth.login({ email: email.value, password: password.value })
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/dashboard'
    await router.push(redirect)
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось войти'
  }
}

function useDemoAccount(role: 'manager' | 'employee'): void {
  email.value = role === 'manager' ? 'manager@demo.ru' : 'volkova@demo.ru'
  password.value = 'demo'
  error.value = ''
}
</script>

<template>
  <main class="login-page">
    <section class="login-intro">
      <div class="brand brand--login">
        <span class="brand__mark"><i /><i /><i /></span>
        <div><strong>Протокол</strong><span>контроль поручений</span></div>
      </div>
      <div class="login-intro__content">
        <span class="eyebrow eyebrow--light">Цифровой двойник совещания</span>
        <h1>Каждое решение<br />под контролем.</h1>
        <p>Превращаем протоколы в понятные задачи, связываем ответственных и помогаем доводить договорённости до результата.</p>
        <ul class="login-benefits">
          <li><span><UiIcon name="check" /></span><div><strong>Ничего не теряется</strong><small>Каждое поручение связано с источником</small></div></li>
          <li><span><UiIcon name="clock" /></span><div><strong>Сроки под контролем</strong><small>Просрочки и приёмка видны отдельно</small></div></li>
          <li><span><UiIcon name="analytics" /></span><div><strong>Команда в фокусе</strong><small>Прозрачная картина исполнения и загрузки</small></div></li>
        </ul>
      </div>
      <span class="login-intro__footer">Единый контур исполнения решений</span>
    </section>

    <section class="login-panel">
      <div class="login-form-wrap">
        <span class="eyebrow">Рабочее пространство</span>
        <h2>Добро пожаловать</h2>
        <p class="login-form__subtitle">Войдите, чтобы продолжить работу с поручениями</p>
        <form class="login-form" @submit.prevent="submit">
          <label class="field"><span>Электронная почта</span><input v-model="email" type="email" autocomplete="username" placeholder="name@company.ru" @input="error = ''" /></label>
          <label class="field"><span>Пароль</span><input v-model="password" type="password" autocomplete="current-password" placeholder="Введите пароль" @input="error = ''" /></label>
          <div v-if="error" class="inline-alert inline-alert--error" role="alert">{{ error }}</div>
          <button class="button button--primary button--large button--full" type="submit" :disabled="auth.loading">{{ auth.loading ? 'Вход…' : 'Войти в систему' }} <UiIcon v-if="!auth.loading" name="arrow" :size="18" /></button>
        </form>
        <div v-if="isDemoMode" class="demo-accounts">
          <span>Быстрый вход в демо · пароль <b>demo</b></span>
          <div><button type="button" @click="useDemoAccount('manager')"><UiIcon name="user" :size="17" /> Руководитель</button><button type="button" @click="useDemoAccount('employee')"><UiIcon name="employees" :size="17" /> Сотрудник</button></div>
        </div>
        <p class="login-help">Нет доступа? Обратитесь к администратору системы</p>
      </div>
    </section>
  </main>
</template>
