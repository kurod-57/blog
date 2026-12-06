<script setup lang="ts">
import type { NuxtError } from '#app';

defineProps<{ error: NuxtError }>();
</script>

<template>
  <div class="layout">
    <main class="error">
      <h1>{{ error.statusCode === 404 ? 'ページが見つかりません' : 'エラーが発生しました' }}</h1>
      <p><a href="/">トップへ戻る</a></p>
    </main>
  </div>
</template>
