<script setup lang="ts">
import CertificationPage from './components/CertificationPage.vue'
import ContactSection from './components/ContactSection.vue'
import CursorEffects from './components/CursorEffects.vue'
import EducationPage from './components/EducationPage.vue'
import ExperiencePage from './components/ExperiencePage.vue'
import HeroSection from './components/HeroSection.vue'
import ProjectsPage from './components/ProjectsPage.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteNav from './components/SiteNav.vue'
import SkillsPage from './components/SkillsPage.vue'
</script>

<template>
  <CursorEffects />
  <SiteNav />
  <main>
    <HeroSection />
    <ProjectsPage />
    <ExperiencePage />
    <SkillsPage />
    <EducationPage />
    <CertificationPage />
    <ContactSection />
  </main>
  <SiteFooter />
</template>
