<template>
  <button
    type="button"
    role="switch"
    :aria-checked="String(isOn)"
    :aria-label="label ? undefined : ariaLabel"
    :disabled="isDisabled"
    class="w-toggle w-unstyled inline-flex flex-nowrap items-center gap-2 rounded outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary-ink"
    :class="[
      isDisabled ? 'w-toggle--disabled pointer-events-none' : 'cursor-pointer',
      { 'w-dark-surface': dark }
    ]"
    @click="toggle">
    <span
      class="w-toggle__track relative inline-flex shrink-0 items-center rounded-full"
      :class="dense ? 'h-5 w-10' : 'h-6 w-12'">
      <span
        class="w-toggle__knob relative inline-flex items-center justify-center rounded-full"
        :class="[dense ? 'size-4' : 'size-5', knobOffset]">
        <w-icon
          :name="isOn ? 'mdi:check' : 'mdi:close'"
          :size="dense ? '11px' : '13px'" />
      </span>
    </span>
    <span v-if="label" class="w-toggle__label pt-px text-caption">{{ label }}</span>
  </button>
</template>

<script setup>
import { computed } from 'vue'

/**
 * On/off switch.
 *
 * Position, status colour and a glyph show the switch state. A disabled switch uses neutral tones.
 *
 * The label's `pt-px` is optical centring, the same compensation WInput makes: Roboto's ascent
 * exceeds its descent, so a line box centred by geometry renders its glyphs above the middle of
 * the track beside it.
 *
 * There is no `color` prop and no per-call-site glyphs: the switch says the same thing everywhere,
 * in one place, rather than each caller picking a tint and a pair of icons. A toggle that needs to
 * signal danger should say so in its label.
 */
const props = defineProps({
  modelValue: {
    type: [Boolean, Array],
    default: false
  },
  label: {
    type: String,
    default: null
  },
  /** Required when there is no `label`, so the control is still announced. */
  ariaLabel: {
    type: String,
    default: null
  },
  dense: {
    type: Boolean,
    default: false
  },
  /**
   * Draws the switch for a dark surface whatever the app theme -- for one sitting on a dark panel
   * in light mode, which the `body--dark` rule below cannot know about.
   */
  dark: {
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
  /**
   * Present only when `modelValue` is an array: the value this toggle contributes to it. Lets a set
   * of toggles bind to one array of selected values.
   */
  val: {
    type: null,
    default: undefined
  }
})

const emit = defineEmits(['update:modelValue'])

// COMPUTED

const isArrayModel = computed(() => Array.isArray(props.modelValue))

const isOn = computed(() =>
  isArrayModel.value ? props.modelValue.includes(props.val) : props.modelValue === true
)

const isDisabled = computed(() => props.disable || props.disabled)

const knobOffset = computed(() => {
  if (!isOn.value) {
    return 'translate-x-0.5 rtl:-translate-x-0.5'
  }
  return props.dense
    ? 'translate-x-5.5 rtl:-translate-x-5.5'
    : 'translate-x-6.5 rtl:-translate-x-6.5'
})

// METHODS

function toggle() {
  if (isArrayModel.value) {
    const next = isOn.value
      ? props.modelValue.filter((v) => v !== props.val)
      : [...props.modelValue, props.val]
    emit('update:modelValue', next)
  } else {
    emit('update:modelValue', !isOn.value)
  }
}
</script>

<style scoped>
.w-toggle {
  --w-toggle-status: var(--color-negative);
  --w-toggle-track: var(--nord-well);
}

.w-toggle[aria-checked='true'] {
  --w-toggle-status: var(--color-positive);
  --w-toggle-track: color-mix(in srgb, var(--w-toggle-status) 18%, var(--nord-well));
}

.w-toggle__track {
  outline: 1px solid color-mix(in srgb, var(--nord-ink) 52%, var(--nord-well));
  outline-offset: -1px;
  background-color: var(--w-toggle-track);
}

.w-toggle:not(:disabled):hover .w-toggle__track {
  background-color: color-mix(in srgb, var(--w-toggle-status) 26%, var(--nord-well));
}

.w-toggle:not(:disabled):active .w-toggle__track {
  background-color: color-mix(in srgb, var(--w-toggle-status) 36%, var(--nord-well));
}

.w-toggle__knob {
  color: var(--color-white);
  background-color: var(--w-toggle-status);
  transition:
    translate 0.2s var(--ease-standard),
    background-color 0.2s var(--ease-standard);
}

.w-toggle--disabled {
  --w-toggle-track: var(--nord-well);
  opacity: 0.6;
}

.w-toggle--disabled .w-toggle__knob {
  color: var(--nord-muted);
  background-color: var(--nord-panel);
}

@media (prefers-reduced-motion: reduce) {
  .w-toggle__knob {
    transition: none;
  }
}
</style>
