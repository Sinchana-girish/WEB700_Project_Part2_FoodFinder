const fs = require('fs');
const path = require('path');
const sequelize = require('../config/database');
const Recipe = require('../models/Recipe');

async function importRecipes() {
  try {
    await sequelize.authenticate();
    console.log('Connected to Neon PostgreSQL.');

    await sequelize.sync({ force: true });
    console.log("Synced 'recipes' table.");

    const filePath = path.join(__dirname, '../data/recipes.json');
    const recipes = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    await Recipe.bulkCreate(recipes);
    console.log(`Successfully imported ${recipes.length} recipes into Neon!`);
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

importRecipes();