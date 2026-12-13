<template>
  <!--
    `w-fit`: as a flex item -- the admin rows put one in a column-flex section -- the group is
    blockified and stretched across the row. A definite width keeps the group as wide as its segments.
  -->
  <div
    class="w-btn-toggle inline-flex w-fit flex-nowrap overflow-hidden align-middle"
    :class="[
      isDisabled ? 'pointer-events-none opacity-60' : '',
      depth ? 'w-btn-toggle--depth' : push ? 'w-btn-toggle--push' : 'w-btn-toggle--framed'
    ]"
    role="radiogroup"
    :aria-label="ariaLabel">
    <button
      v-for="(opt, idx) of options"
      :key="idx"
      type="button"
      role="radio"
      :aria-checked="String(opt.value === modelValue)"
      :aria-label="opt.ariaLabel || undefined"
      :disabled="opt.disable || undefined"
      class="w-btn-toggle__segment w-unstyled relative"
      :class="[
        noCaps ? 'normal-case' : 'uppercase',
        opt.disable ? 'cursor-not-allowed' : 'cursor-pointer',
        opt.value !== modelValue && opt.disable ? 'opacity-50' : '',
        depth && opt.label === undefined ? 'w-btn-toggle__segment--icon' : ''
      ]"
      :style="segmentStyle(opt)"
      @click="$emit('update:modelValue', opt.value)">
      <!--
        `mr-1` is the gutter between the icon and the label, so it belongs to segments that HAVE a
        label. Applied unconditionally it also padded an icon-only segment on one side, which against
        the segment's symmetric `px-3` left the icon sitting 4px left of centre.
      -->
      <w-icon
        v-if="opt.icon"
        :name="opt.icon"
        class="align-middle"
        :class="opt.label !== undefined ? 'mr-1' : ''" />
      <span v-if="opt.label !== undefined">{{ opt.label }}</span>
      <!--
        Inside the segment, so WTooltip's climb to `closest('button, ...)` lands on THIS segment and
        not on the group -- a tooltip per option is the only kind worth having on a segmented control.
      -->
      <w-tooltip v-if="opt.tooltip">{{ opt.tooltip }}</w-tooltip>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

/**
 * Segmented single-choice control.
 *
 * `options` is `[{ label, value, icon? }]`, the same shape the templates already build.
 *
 * The four colour props are kept, because the admin toolbars flip all of them on the theme rather
 * than relying on a `dark:` variant.
 */
const props = defineProps({
  modelValue: {
    type: null,
    default: null
  },
  /**
   * `[{ label, value, icon?, ariaLabel?, tooltip?, disable? }]`
   *
   * `ariaLabel` names a segment that has only an icon to go on -- an ascending/descending pair, say.
   * Omit it wherever the label is the name, or it would be read out in place of it.
   *
   * `tooltip` is the same idea for the pointer: a line explaining what the segment does, for a
   * control whose label is an icon or a word too short to say it. It appears on hover and on focus.
   *
   * `disable` takes one segment out of reach while the rest stay usable -- a choice the user may not
   * make. A selected segment that is disabled still reads as selected; it just cannot be picked
   * again once left. Say why somewhere visible: a disabled button shows no tooltip.
   */
  options: {
    type: Array,
    default: () => []
  },
  /** Colour of the selected segment. */
  toggleColor: {
    type: String,
    default: 'primary'
  },
  /** Text colour of the selected segment. Defaults to white. */
  toggleTextColor: {
    type: String,
    default: null
  },
  /** Background of the unselected segments. Transparent when omitted. */
  color: {
    type: String,
    default: null
  },
  /** Text colour of the unselected segments. */
  textColor: {
    type: String,
    default: null
  },
  /** Larger outer corners. */
  push: {
    type: Boolean,
    default: false
  },
  /** Larger segments with a neutral surface when unselected. */
  depth: {
    type: Boolean,
    default: false
  },
  /** Leave labels cased as written. */
  noCaps: {
    type: Boolean,
    default: false
  },
  disable: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  ariaLabel: {
    type: String,
    default: null
  }
})

defineEmits(['update:modelValue'])

const isDisabled = computed(() => props.disable || props.disabled)

function segmentStyle(opt) {
  const selected = opt.value === props.modelValue
  const ink = selected ? props.toggleTextColor : props.textColor
  const fill = selected ? props.toggleColor : props.depth ? null : props.color

  return {
    '--w-segment-fill': fill ? `var(--color-${fill})` : undefined,
    color: ink ? `var(--color-${ink})` : undefined
  }
}
</script>

<style scoped>
.w-btn-toggle {
  border-radius: 4px;
}

.w-btn-toggle--framed {
  border: 1px solid var(--w-control-border);
}

.w-btn-toggle--push,
.w-btn-toggle--depth {
  outline: 1px solid var(--w-control-border);
  outline-offset: -1px;
}

.w-btn-toggle--push {
  border-radius: 7px;
}

.w-btn-toggle--depth {
  border-radius: 8px;
}

.w-btn-toggle__segment {
  padding: 6px 12px;
  color: var(--nord-ink);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.25rem;
  background-color: var(--w-segment-fill, transparent);
  transition: background-color 0.15s var(--ease-standard);
}

.w-btn-toggle__segment[aria-checked='true'] {
  color: var(--color-white);
}

.w-btn-toggle__segment + .w-btn-toggle__segment[aria-checked='false']::before {
  content: '';
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  width: 1px;
  background-color: var(--w-control-border);
  pointer-events: none;
}

.w-btn-toggle--depth .w-btn-toggle__segment {
  --w-segment-fill: var(--nord-panel);

  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 15px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.005em;
  white-space: nowrap;
  text-align: center;
}

.w-btn-toggle--depth .w-btn-toggle__segment--icon {
  padding-inline: 12px;
}

:where(.w-btn-toggle__segment--icon) .w-icon {
  font-size: 17px;
}

.w-btn-toggle__segment:not(:disabled):hover {
  background-color: color-mix(in srgb, var(--w-segment-fill, transparent), var(--nord-ink) 10%);
}

.w-btn-toggle__segment:not(:disabled):active {
  background-color: color-mix(in srgb, var(--w-segment-fill, transparent), var(--nord-ink) 18%);
}

.w-btn-toggle__segment:focus-visible {
  z-index: 1;
  outline: 2px solid currentColor;
  outline-offset: -3px;
}

@media (prefers-reduced-motion: reduce) {
  .w-btn-toggle__segment {
    transition: none;
  }
}
</style>
