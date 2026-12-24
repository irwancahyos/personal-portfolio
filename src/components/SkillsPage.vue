<script setup lang="ts">
import RopeDivider from './RopeDivider.vue'

const categories = [
  { label: 'Frontend & Frameworks', skills: ['AngularJS', 'Angular', 'ReactJS', 'Vue.js', 'Next.js', 'Vite'] },
  { label: 'UI & Interaction', skills: ['Angular Material', 'Materialize UI', 'Bootstrap', 'SCSS', 'HTML', 'CSS', 'Tailwind CSS', 'Shadcn UI', 'Ant Design', 'Framer Motion', 'TanStack Table', 'Ag-Grid', 'dnd-kit', 'React Hook Form', 'Zod', 'Slate.js', 'TipTap'] },
  { label: 'State & Data', skills: ['RxJS', 'BehaviorSubject', 'Zustand', 'Redux', 'SWR', 'TanStack Query'] },
  { label: 'API & Realtime', skills: ['REST API', 'GraphQL Client', 'WebSocket', 'SSE', 'Postman', 'Swagger'] },
  { label: 'Testing & Quality', skills: ['Cypress', 'Playwright', 'Jest'] },
  { label: 'Backend & Cloud', skills: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'Supabase', 'Cloudflare Pages', 'Cloudflare Workers', 'Cloudflare R2', 'Cloudinary', 'Docker', 'Docker Compose', 'Git', 'GitHub', 'GitLab', 'Jira', 'Trello', 'YouTrack', 'Google Apps Script'] },
]
</script>

<template>
  <section id="skills" aria-labelledby="skills-title" class="scroll-mt-14 px-6 py-24 sm:px-12 lg:px-16">
    <div class="mx-auto max-w-6xl">
      <h2 id="skills-title" class="section-title">Skills</h2>

      <!-- Each divider is a rope tied across the full width; its knots can be pulled -->
      <ul class="mt-10">
        <template v-for="category in categories" :key="category.label">
          <RopeDivider />
          <li class="grid gap-x-12 gap-y-2 py-4 lg:grid-cols-[14rem_1fr]">
            <h3 class="text-base font-semibold text-ink">{{ category.label }}</h3>
            <p class="text-base leading-7 text-ink-2">{{ category.skills.join(' · ') }}</p>
          </li>
        </template>
        <RopeDivider />
      </ul>
    </div>
  </section>
</template>

