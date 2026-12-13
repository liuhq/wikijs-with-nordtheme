<template>
  <div class="w-btn-group inline-flex flex-nowrap align-middle">
    <slot />
  </div>
</template>

<script setup>
/**
 * Joins adjacent `WBtn`s into one control: the outer corners stay rounded, the inner ones square
 * up, and the seam between two buttons is a single hairline rather than two adjacent edges.
 */
defineProps({
  /** Accepted by callers that explicitly request a group without elevation. */
  unelevated: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
/*
  `:deep` because the buttons come from the consumer's slot content and carry that component's
  scope attribute rather than this one's.
*/
/* -> Logical sides throughout, so a group read right to left joins its buttons the same way */
.w-btn-group :deep(> .w-btn:not(:first-child)) {
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}

.w-btn-group :deep(> .w-btn:not(:last-child)) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
  border-inline-end: 1px solid rgb(0 0 0 / 0.12);
}

:global(body.body--dark .w-btn-group > .w-btn:not(:last-child)),
:global(.w-dark-surface .w-btn-group > .w-btn:not(:last-child)) {
  border-inline-end-color: rgb(255 255 255 / 0.15);
}

.w-btn-group :deep(> .w-btn:focus-visible) {
  z-index: 1;
}
</style>
