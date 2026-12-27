declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent;
  export default component;
}

declare module "*/typedoc-sidebar.json" {
  const modules: { text: string; link: string }[];
  export default modules;
}
