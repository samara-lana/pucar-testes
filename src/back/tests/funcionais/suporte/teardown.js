const { derrubarAmbiente } = require('./ambiente');

module.exports = async () => {
  await derrubarAmbiente();
};
