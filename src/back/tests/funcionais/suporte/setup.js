const { subirAmbiente } = require('./ambiente');

module.exports = async () => {
  await subirAmbiente();
};
