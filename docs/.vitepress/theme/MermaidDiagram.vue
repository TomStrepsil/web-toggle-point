<script setup lang="ts">
import { onMounted, ref, useId, useTemplateRef, watch } from "vue";
import { useData } from "vitepress";

const { code } = defineProps<{ code: string }>();
const { isDark } = useData();
const id = `mermaid-${useId()}`;
const diagram = ref("");
const dialog = useTemplateRef<HTMLDialogElement>("dialog");

const render = async () => {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    sequence: { useMaxWidth: false },
    theme: isDark.value ? "dark" : "neutral"
  });
  diagram.value = (await mermaid.render(id, decodeURIComponent(code))).svg;
};

onMounted(render);
watch(isDark, render);
</script>

<template>
  <figure v-if="diagram" class="mermaid-diagram">
    <div v-html="diagram" />
    <button type="button" @click="dialog?.showModal()">View full size</button>
    <dialog ref="dialog" aria-label="Diagram">
      <form method="dialog"><button>Close</button></form>
      <div v-html="diagram" />
    </dialog>
  </figure>
</template>

<style scoped>
.mermaid-diagram {
  margin: 16px 0;
}

.mermaid-diagram > div :deep(svg) {
  width: 100%;
  height: auto;
}

button {
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  font-size: 14px;
}

button:hover {
  border-color: var(--vp-c-brand-1);
}

dialog {
  width: 96vw;
  max-width: none;
  height: 94vh;
  max-height: none;
  margin: auto;
  padding: 16px;
  overflow: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

dialog::backdrop {
  background: rgb(0 0 0 / 60%);
}

dialog form {
  position: sticky;
  top: 0;
  left: 0;
  width: max-content;
}
</style>
