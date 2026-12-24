<script setup lang="ts">
defineProps<{ text: string }>()
</script>

<template>
  <span class="hop-text">
    <span class="sr-only">{{ text }}</span>
    <span v-for="(char, index) in text" :key="index" class="hop-letter" :style="{ '--i': index }" aria-hidden="true">{{ char === ' ' ? ' ' : char }}</span>
  </span>
</template>
