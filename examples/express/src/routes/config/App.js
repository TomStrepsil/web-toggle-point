import featuresStore from "./featuresStore.js";
import PropTypes from "prop-types";
import Component from "./Component.jsx";
import Controls from "./Controls.jsx";
import { useState } from "react";
import "./app.css";

const FeaturesProvider = featuresStore.providerFactory();

const App = ({ config }) => {
  const [state, setConfig] = useState(config);
  return (
    <FeaturesProvider value={state}>
      <Component />
      <Controls setConfig={setConfig} />
    </FeaturesProvider>
  );
};

App.propTypes = {
  config: PropTypes.object.isRequired
};

export default App;
