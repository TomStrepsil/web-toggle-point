---
layout: home
title: Web Toggle Point
titleTemplate: false
hero:
  name: Web Toggle Point
  text: Vary code without conditionals
  tagline: Toggle or branch web application code at runtime, by adding a file rather than an if statement
  image:
    src: /logo.svg
    alt: ""
  actions:
    - theme: brand
      text: Get started
      link: /introduction
    - theme: alt
      text: Examples
      link: /examples/
    - theme: alt
      text: API reference
      link: /api/
features:
  - title: webpack
    details: Finds variants during a build using a filesystem convention, and injects a toggle point where they apply
    link: /packages/webpack/
  - title: features
    details: Stores the state of feature toggles, globally, for each request, or in a React context
    link: /packages/features/
  - title: react-pointcuts
    details: Chooses between a React component or hook and its variants, based on active features
    link: /packages/react-pointcuts/
  - title: ssr
    details: Passes state from the server to the browser, for server-rendered applications
    link: /packages/ssr/
---

## Add a variant, not a branch

Put a variant next to the module it varies, in a folder named after the feature. The base module and everything that imports it stay the same.

```bash
src
├── Checkout.jsx                # used by default
└── __variants__
    └── one-page-checkout       # a feature
        └── variant-1           # a variant of that feature
            └── Checkout.jsx    # used when the feature is active
```

A webpack plugin finds the variants, and links them to a toggle point:

::: code-group

```js [webpack.config.js]
import { TogglePointInjection } from "@web-toggle-point/webpack/plugins";

export default {
  plugins: [
    new TogglePointInjection({
      pointCuts: [
        {
          name: "experiments",
          togglePointModule: "/src/withTogglePoint.js"
        }
      ]
    })
  ]
};
```

```js [src/withTogglePoint.js]
import { withTogglePointFactory } from "@web-toggle-point/react-pointcuts";
import { getFeatures } from "./featuresStore";

export default withTogglePointFactory({ getActiveFeatures: getFeatures });
```

```js [src/featuresStore.js]
import globalFeaturesStoreFactory from "@web-toggle-point/features/storeFactories/globalFeaturesStoreFactory";

export const { getFeatures, setValue } = globalFeaturesStoreFactory({
  toggleType: "experiments"
});

setValue({ value: { "one-page-checkout": { bucket: "variant-1" } } });
```

:::

To accept a variant, move it over the base module. To reject it, delete the folder.
