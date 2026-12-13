<template>
  <button
    type="button"
    role="tab"
    :aria-selected="String(isActive)"
    :tabindex="isActive ? 0 : -1"
    :disabled="disable || disabled"
    class="w-tab w-unstyled flex shrink-0 cursor-pointer items-center justify-center rounded-md font-medium transition-[background-color,color] motion-reduce:transition-none"
    :class="[
      tabs?.dense.value
        ? 'min-h-8 gap-1.5 px-3 py-1 text-[0.8125rem]'
        : 'min-h-10 gap-2 px-4 py-1.5 text-sm',
      tabs?.inlineLabel.value ? 'flex-row' : 'flex-col',
      tabs?.noCaps.value ? 'normal-case' : 'uppercase',
      { 'w-tab--active': isActive },
      tabs?.dark.value
        ? isActive
          ? 'bg-dark-2 text-white'
          : 'text-white/60 hover:text-white/80'
        : isActive
          ? 'bg-white text-black dark:bg-dark-2 dark:text-white'
          : 'text-black/60 hover:text-black/80 dark:text-white/60 dark:hover:text-white/80',
      disable || disabled ? 'pointer-events-none opacity-40' : ''
    ]"
    @click="tabs?.select(name)">
    <!--
      Sized explicitly: WIcon with no `size` inherits the font size, so a tab icon came out at the
      label's 14px. A tab icon is 24px, label beside it or above it, which is the metric the rest of
      the app's icon rows are drawn to -- 18px in a `dense` strip, beside its smaller label.
    -->
    <w-icon v-if="icon" :name="icon" :size="tabs?.dense.value ? `xs` : `sm`" />
    <span v-if="label">{{ label }}</span>
    <slot />
  </button>
</template>

<script setup>
import { computed, inject } from 'vue'
import WIcon from './WIcon.vue'

/** One tab within a `WTabs`. Identified by `name`, which is what the strip's model holds. */
const props = defineProps({
  name: {
    type: [String, Number],
    required: true
  },
  label: {
    type: String,
    default: null
  },
  icon: {
    type: String,
    default: null
  },
  disable: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const tabs = inject('wTabs', null)
const isActive = computed(() => tabs?.current.value === props.name)
</script>

<style scoped>
/*
  `uppercase` is set in CSS for the same reason as in WBtn: Quasar's normalize declares
  `button { text-transform: none }` unlayered, which beats any layered utility -- so the class
  alone would silently do nothing on a <button>.
*/
.w-tab {
  text-transform: uppercase;
}
.w-tab.normal-case {
  text-transform: none;
}

.w-tab--active {
  outline: 1px solid var(--w-control-border);
  outline-offset: -1px;
}

.w-tab:not(.w-tab--active, :disabled):hover {
  background-color: var(--w-control-hover);
}

.w-tab:not(:disabled):active {
  background-color: var(--w-control-pressed);
}

.w-tab:focus-visible {
  outline: 2px solid var(--color-primary-ink);
  outline-offset: -3px;
}
</style>
