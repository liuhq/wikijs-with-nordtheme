<template>
  <!--
    `aria-orientation` is stated because the tabs are at the END of the bar and the arrow keys below
    move along it -- a reader on a screen reader is told which way the strip runs rather than inferring
    it from where the labels landed.

    Chrome, so in the interface's language and direction, as the breadcrumbs and the actions rail are.
    The direction is also what puts the tabs at the right end read left to right and at the left end
    read right to left, with Article nearest where the line starts either way.
  -->
  <div
    ref="listEl"
    class="page-view-tabs"
    :lang="commonStore.locale"
    :dir="dir"
    role="tablist"
    aria-orientation="horizontal"
    @keydown="onKeydown">
    <button
      v-for="tab of tabs"
      :key="tab.name"
      type="button"
      role="tab"
      class="page-view-tab"
      :class="{ 'is-active': tab.name === modelValue }"
      :aria-selected="String(tab.name === modelValue)"
      :tabindex="tab.name === modelValue ? 0 : -1"
      @click="emit('update:modelValue', tab.name)">
      <w-icon :name="tab.icon" size="sm" />
      <span>{{ tab.label }}</span>
      <!-- -> Only once there is something to count: a zero beside the tab says the same thing the
              empty talk page does, and says it on every page of the wiki -->
      <span class="page-view-tab-count" v-if="tab.count > 0">{{ tab.count }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCommonStore } from '@/stores/common'
import { usePageStore } from '@/stores/page'
import { useSiteStore } from '@/stores/site'

/**
 * Article / Talk / Links, above the content of a page that has more than one view of itself.
 *
 * The strip fills the width of the article column. An underline marks the selected view.
 *
 * The tabs are at the END of the line -- the right read left to right, the left read right to left:
 * the article's first heading is what a reader is here for and it starts at the other end, so the
 * switch stays out of the way of the column's own beginning.
 *
 * Which tabs there are is the caller's decision, not this component's -- each one is gated on things
 * only `pages/Index.vue` knows (the comments provider in use, the page's own switches, the rules this
 * reader holds here). Article is always the first, and the strip is not drawn at all when it is the
 * only one.
 */
const props = defineProps({
  /** Which view is on screen: `article`, `talk` or `links`. */
  modelValue: {
    type: String,
    required: true
  },
  /** Whether the built-in discussion is one of the views. */
  talk: {
    type: Boolean,
    default: false
  },
  /** Whether the list of pages linking here is one of the views. */
  links: {
    type: Boolean,
    default: false
  },
  /** Whether the page is an idea on a feedback board, whose article is the idea itself. */
  idea: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

// STORES

const commonStore = useCommonStore()
const pageStore = usePageStore()
const siteStore = useSiteStore()

// I18N

const { t } = useI18n()

// DATA

const listEl = ref(null)

// COMPUTED

const dir = computed(() => siteStore.localeDir(commonStore.locale))

const tabs = computed(() => [
  {
    name: 'article',
    icon: 'ri:file-text-line',
    label: props.idea ? t('common.feedback.tabIdea') : t('common.comments.tabArticle'),
    count: 0
  },
  ...(props.talk
    ? [
        {
          name: 'talk',
          icon: 'ri:chat-3-line',
          label: t('common.comments.tabTalk'),
          /*
            The count the page came with, not the length of a list this strip does not have: the badge
            has to be there before the discussion is ever opened, which is the whole reason it rides
            along on the page payload.
          */
          count: pageStore.commentsCount
        }
      ]
    : []),
  ...(props.links
    ? [
        {
          name: 'links',
          icon: 'ri:link',
          label: t('common.page.tabLinks'),
          /*
            No badge, and not for want of a number to put in one. What links here is filtered by what
            THIS reader may read, so a count that did not run the same filter would announce pages
            they cannot open -- and one that did would have to fetch the whole list on every page view
            to show a digit above a tab nobody has clicked. The list itself is a click away and says
            how many there are.
          */
          count: 0
        }
      ]
    : [])
])

// METHODS

/**
 * Arrow keys move between the tabs, which is what a tablist is expected to do. Selecting as it moves
 * (rather than requiring a second key) is the automatic-activation pattern, and is right here: the
 * strip has three tabs at most and each is a view of the page the reader is already on.
 */
function onKeydown(ev) {
  // -> Along the strip as it runs: read right to left, the next tab is the one to the LEFT
  const ahead = dir.value === 'rtl' ? -1 : 1
  const keys = { ArrowRight: ahead, ArrowLeft: -ahead, Home: 'first', End: 'last' }
  const move = keys[ev.key]
  if (move === undefined) {
    return
  }
  const btns = [...listEl.value.querySelectorAll('[role="tab"]')]
  if (btns.length === 0) {
    return
  }
  ev.preventDefault()
  const at = btns.indexOf(document.activeElement)
  const next =
    move === 'first'
      ? 0
      : move === 'last'
        ? btns.length - 1
        : (Math.max(at, 0) + move + btns.length) % btns.length
  btns[next].focus()
  emit('update:modelValue', tabs.value[next].name)
}
</script>

<style lang="scss">
.page-view-tabs {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 2px;
  height: 44px;
  padding-inline-end: 0.5rem;
  /* The gap outlines a site banner when it starts flush with the article. */
  margin-bottom: 1px;
  flex: none;
  background-color: $grey-2;

  @at-root .body--dark &, .w-dark-surface & {
    background-color: $dark-5;
  }

  @media (max-width: $breakpoint-xs-max) {
    height: 36px;
  }

  &::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    border-block-end: 1px solid var(--page-chrome-rule);
    pointer-events: none;
  }

  /* Join the rule to the article's side through the gap. */
  &:has(+ .page-article-col)::before {
    content: '';
    position: absolute;
    right: 0;
    bottom: -1px;
    width: 1px;
    height: 1px;
    background-color: var(--page-chrome-rule);

    .page-container--edge-left & {
      right: auto;
      left: 0;
    }
  }
}

.page-view-tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 36px;
  padding: 0 calc(1rem + 1px);
  border-radius: 4px 4px 0 0;
  color: var(--nord-muted);
  background-color: transparent;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.15s var(--ease-standard),
    color 0.15s var(--ease-standard);

  &:hover {
    color: var(--nord-ink);
    background-color: var(--w-control-hover);
  }

  &:active {
    background-color: var(--w-control-pressed);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary-ink);
    outline-offset: -4px;
  }

  &.is-active {
    z-index: 1;
    color: var(--nord-ink);

    &::after {
      content: '';
      position: absolute;
      inset-inline: 0;
      inset-block-end: 0;
      height: 2px;
      background-color: var(--color-primary-ink);
      pointer-events: none;
    }
  }

  @media (max-width: $breakpoint-xs-max) {
    height: 32px;
    padding-inline: calc(0.75rem + 1px);

    .w-icon {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.page-view-tab-count {
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background-color: var(--color-primary);
  color: #fff;
  font-size: 0.6875rem;
  font-weight: 600;
  line-height: 18px;
  text-align: center;
}

.page-view-tabs:has(+ .page-article-col.is-talk),
.page-view-tabs:has(+ .page-article-col.is-idea) {
  margin-bottom: 0;
}
</style>
