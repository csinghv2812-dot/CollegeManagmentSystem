require("dotenv").config();
const { Sequelize } = require("sequelize");
const path = require("path");

let sequelize;

const createMySQL = () => {
  return new Sequelize(
    process.env.DB_NAME || "college_erp",
    process.env.DB_USER || "root",
    process.env.DB_PASSWORD || "",
    {
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 3306,
      dialect: "mysql",
      logging: false,
    }
  );
};

const createSQLite = () => {
  const storagePath = path.resolve(__dirname, '..', 'database.sqlite');
  return new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false,
  });
};

// Prefer explicit env var to force sqlite for local development
if (process.env.DB_FALLBACK_SQLITE === 'true') {
  sequelize = createSQLite();
  console.log('ℹ️ Using SQLite database (DB_FALLBACK_SQLITE=true)');
} else {
  sequelize = createMySQL();
  sequelize.authenticate()
    .then(() => console.log('✅ MySQL Connected Successfully'))
    .catch((err) => {
      console.error('❌ Database Connection Failed:', err);
      console.warn('⚠️ Falling back to SQLite for local development');
      sequelize = createSQLite();
      // attempt to authenticate sqlite (should succeed)
      sequelize.authenticate()
        .then(() => console.log('✅ SQLite ready'))
        .catch((e) => console.error('❌ SQLite failed to initialize:', e));
    });
}

module.exports = sequelize;