require('dotenv').config();

const app = require('./app');
const sequelize = require('./config/db');
require('./models');

async function start() {
  await sequelize.authenticate();
  await sequelize.sync();

  const port = Number(process.env.PORT || 3000);
  const server = app.listen(port, () => {
    console.log(`API disponível na porta ${port}.`);
  });

  const shutdown = async () => {
    server.close(async (error) => {
      if (error) {
        console.error(error);
        process.exitCode = 1;
      }
      await sequelize.close();
    });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('Não foi possível iniciar a API:', error);
  process.exitCode = 1;
});
