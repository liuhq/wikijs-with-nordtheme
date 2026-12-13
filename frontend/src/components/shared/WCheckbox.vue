<template>
  <!-- sized via `size` (inline style): a font-size CLASS is defeated by Quasar's unlayered `.q-icon { font-size: inherit }` -->
  <button
    type="button"
    role="checkbox"
    :aria-checked="String(isOn)"
    :aria-label="label ? undefined : ariaLabel"
    :disabled="isDisabled"
    class="w-checkbox w-unstyled inline-flex flex-nowrap items-center gap-2 rounded outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary-ink"
    :class="isDisabled ? 'pointer-events-none opacity-60' : 'cursor-pointer'"
    @click="toggle">
    <span
      class="w-checkbox__box inline-flex size-5 shrink-0 items-center justify-center rounded-sm transition-colors motion-reduce:transition-none"
      :class="isOn ? 'w-checkbox__box--on text-white' : ''"
      :style="isOn ? { '--w-checkbox-fill': `var(--color-${color})` } : undefined">
      <!--
        Hidden rather than removed. With `v-if` the box was left empty when unchecked, and an empty
        inline-flex has no baseline of its own -- the browser synthesises one from its bottom margin
        edge, which sits lower against the label's baseline and made the line box 3.7px taller. So an
        unchecked row stood taller than a checked one, and ticking a box nudged everything below it
        up. `invisible` keeps the tick laid out, so both states measure the same.
      -->
      <w-icon :class="isOn ? '' : 'invisible'" name="mdi:check" size="0.9em" />
    </span>
    <!--
      Same treatment as the switch's label, down to the optical centring: `text-caption` rather than
      `text-body2`, and no colour of its own so it takes the surface's, as the switch's does. The two
      controls answer the same kind of question, so their labels should not be two different sizes.

      `pt-px` is the compensation WToggle and WInput both make -- Roboto's ascent exceeds its descent,
      so a line box centred by geometry sits above the middle of the control beside it.
    -->
    <span v-if="label" class="pt-px text-caption">{{ label }}</span>
  </button>
</template>

<script setup>
import { computed } from 'vue'

/**
 * Checkbox. Binds either a boolean, or a value within an array of selections via `val`.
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
  /** Required when there is no `label`. */
  ariaLabel: {
    type: String,
    default: null
  },
  color: {
    type: String,
    default: 'primary'
  },
  disable: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  /** The value this box contributes when `modelValue` is an array. */
  val: {
    type: null,
    default: undefined
  }
})

const emit = defineEmits(['update:modelValue'])

const isArrayModel = computed(() => Array.isArray(props.modelValue))
const isOn = computed(() =>
  isArrayModel.value ? props.modelValue.includes(props.val) : props.modelValue === true
)
const isDisabled = computed(() => props.disable || props.disabled)

function toggle() {
  if (isArrayModel.value) {
    emit(
      'update:modelValue',
      isOn.value
        ? props.modelValue.filter((v) => v !== props.val)
        : [...props.modelValue, props.val]
    )
  } else {
    emit('update:modelValue', !isOn.value)
  }
}
</script>

<style scoped>
.w-checkbox__box {
  border: 1px solid color-mix(in srgb, var(--nord-ink) 55%, var(--nord-panel));
  background-color: var(--w-checkbox-fill, var(--nord-panel));
}

.w-checkbox__box--on {
  border-color: transparent;
}

.w-checkbox:not(:disabled):hover .w-checkbox__box {
  background-color: color-mix(
    in srgb,
    var(--w-checkbox-fill, var(--nord-panel)),
    var(--nord-ink) 10%
  );
}

.w-checkbox:not(:disabled):active .w-checkbox__box {
  background-color: color-mix(
    in srgb,
    var(--w-checkbox-fill, var(--nord-panel)),
    var(--nord-ink) 18%
  );
}
</style>
