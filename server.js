require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const { Op } = require('sequelize');
const sequelize = require('./config/database');
const Recipe = require('./models/Recipe');

const app = express();
const PORT = process.env.PORT || 3000;
const INTERACTION_FILE = path.join(__dirname, 'data', 'interaction-summary.json');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function parseListField(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    return val.split(',').map(s => s.trim()).filter(Boolean);
  }
  return [];
}

function matchesKeyword(recipe, keyword) {
  const searchable = [
    recipe.name,
    recipe.category,
    recipe.cuisine,
    recipe.difficulty,
    ...(recipe.ingredients || []),
    ...(recipe.tags || [])
  ].join(' ').toLowerCase();
  return searchable.includes(keyword.toLowerCase());
}

// 1. Home Page
app.get('/', async (req, res) => {
  try {
    const recipeCount = await Recipe.count();
    let interactionSummary = { totalInteractions: 705924 };
    if (fs.existsSync(INTERACTION_FILE)) {
      interactionSummary = JSON.parse(fs.readFileSync(INTERACTION_FILE, 'utf8'));
    }
    res.render('index', { recipeCount, interactionSummary });
  } catch (err) {
    console.error('HOME ERROR:', err.message);
    res.status(500).send(`<h3>Error loading home page:</h3><pre>${err.message}</pre>`);
  }
});

// 2. JSON API: Read All Recipes (Sequelize findAll)
app.get(['/api/recipes', '/api/items'], async (req, res) => {
  try {
    const recipes = await Recipe.findAll({ order: [['id', 'ASC']] });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. JSON API & Form: Create New Recipe (Sequelize create)
app.post(['/api/recipes', '/api/items', '/recipes'], async (req, res) => {
  try {
    const {
      name,
      category,
      cuisine,
      prepTimeMinutes,
      cookTimeMinutes,
      difficulty,
      imageUrl,
      nutrition,
      ingredients,
      instructions,
      tags
    } = req.body;

    if (!name || !String(name).trim() || !category || !String(category).trim()) {
      return res.status(400).json({ message: 'Fields "name" and "category" are required.' });
    }

    const count = await Recipe.count();
    const newId = req.body.id || `recipe-${String(count + 1).padStart(3, '0')}`;

    const created = await Recipe.create({
      id: newId,
      name: String(name).trim(),
      category: String(category).trim(),
      cuisine: cuisine ? String(cuisine).trim() : 'International',
      prepTimeMinutes: Number(prepTimeMinutes) || 15,
      cookTimeMinutes: Number(cookTimeMinutes) || 20,
      difficulty: difficulty ? String(difficulty).trim() : 'Easy',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
      nutrition: nutrition || { calories: 400, protein: '15g', carbs: '45g' },
      ingredients: parseListField(ingredients),
      instructions: parseListField(instructions),
      tags: parseListField(tags)
    });

    if (req.path === '/recipes') {
      return res.redirect('/recipes');
    }
    return res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. JSON API: Single Recipe by ID (Sequelize findByPk)
app.get(['/api/recipes/:id', '/api/items/:id'], async (req, res) => {
  try {
    const recipe = await Recipe.findByPk(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: `Recipe with ID '${req.params.id}' was not found.` });
    }
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Update Recipe Operation (Sequelize update)
app.put(['/api/recipes/:id', '/api/items/:id'], async (req, res) => {
  try {
    const recipe = await Recipe.findByPk(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: `Recipe with ID '${req.params.id}' was not found.` });
    }

    const {
      name,
      category,
      cuisine,
      prepTimeMinutes,
      cookTimeMinutes,
      difficulty,
      imageUrl,
      nutrition,
      ingredients,
      instructions,
      tags
    } = req.body;

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ message: 'Field "name" cannot be empty.' });
    }
    if (category !== undefined && !String(category).trim()) {
      return res.status(400).json({ message: 'Field "category" cannot be empty.' });
    }

    await Recipe.update(
      {
        name: name !== undefined ? String(name).trim() : recipe.name,
        category: category !== undefined ? String(category).trim() : recipe.category,
        cuisine: cuisine !== undefined ? String(cuisine).trim() : recipe.cuisine,
        prepTimeMinutes: prepTimeMinutes !== undefined ? Number(prepTimeMinutes) : recipe.prepTimeMinutes,
        cookTimeMinutes: cookTimeMinutes !== undefined ? Number(cookTimeMinutes) : recipe.cookTimeMinutes,
        difficulty: difficulty !== undefined ? String(difficulty).trim() : recipe.difficulty,
        imageUrl: imageUrl !== undefined ? imageUrl : recipe.imageUrl,
        nutrition: nutrition !== undefined ? nutrition : recipe.nutrition,
        ingredients: ingredients !== undefined ? parseListField(ingredients) : recipe.ingredients,
        instructions: instructions !== undefined ? parseListField(instructions) : recipe.instructions,
        tags: tags !== undefined ? parseListField(tags) : recipe.tags
      },
      { where: { id: req.params.id } }
    );

    const updated = await Recipe.findByPk(req.params.id);
    return res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Form-compatible POST Update Route
app.post('/recipes/:id/update', async (req, res) => {
  try {
    const recipe = await Recipe.findByPk(req.params.id);
    if (!recipe) {
      return res.status(404).send('<h1>404 - Recipe Not Found</h1><p><a href="/recipes">Back to Recipes</a></p>');
    }
    const { name, category, cuisine, difficulty } = req.body;
    if (!name || !category) {
      return res.status(400).send('<h3>Name and category are required.</h3>');
    }
    await Recipe.update(
      {
        name: String(name).trim(),
        category: String(category).trim(),
        cuisine: cuisine ? String(cuisine).trim() : recipe.cuisine,
        difficulty: difficulty ? String(difficulty).trim() : recipe.difficulty
      },
      { where: { id: req.params.id } }
    );
    return res.redirect('/recipes');
  } catch (err) {
    res.status(500).send(`<h3>Error updating recipe:</h3><pre>${err.message}</pre>`);
  }
});

// 6. Delete Recipe Operation (Sequelize destroy)
app.delete(['/api/recipes/:id', '/api/items/:id'], async (req, res) => {
  try {
    const deletedCount = await Recipe.destroy({ where: { id: req.params.id } });
    if (!deletedCount) {
      return res.status(404).json({ message: `Recipe with ID '${req.params.id}' was not found.` });
    }
    return res.json({ message: `Recipe '${req.params.id}' deleted successfully.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Form-compatible POST Delete Route
app.post('/recipes/:id/delete', async (req, res) => {
  try {
    const deletedCount = await Recipe.destroy({ where: { id: req.params.id } });
    if (!deletedCount) {
      return res.status(404).send('<h1>404 - Recipe Not Found</h1><p><a href="/recipes">Back to Recipes</a></p>');
    }
    return res.redirect('/recipes');
  } catch (err) {
    res.status(500).send(`<h3>Error deleting recipe:</h3><pre>${err.message}</pre>`);
  }
});

// 7. JSON API: Search Query (Sequelize Op.iLike + JSONB matching)
app.get('/api/search', async (req, res) => {
  try {
    const keyword = String(req.query.keyword || '').trim();
    if (!keyword) {
      return res.status(400).json({ message: 'Please provide ?keyword=value.' });
    }
    if (keyword.length < 2) {
      return res.status(400).json({ message: 'Keyword must be at least 2 characters long.' });
    }

    const pattern = `%${keyword}%`;
    const sqlMatches = await Recipe.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: pattern } },
          { category: { [Op.iLike]: pattern } },
          { cuisine: { [Op.iLike]: pattern } },
          { difficulty: { [Op.iLike]: pattern } }
        ]
      },
      order: [['id', 'ASC']]
    });

    const allRecipes = await Recipe.findAll({ order: [['id', 'ASC']] });
    const mergedMap = new Map();
    [...sqlMatches, ...allRecipes.filter(r => matchesKeyword(r, keyword))].forEach(r => mergedMap.set(r.id, r));

    res.json([...mergedMap.values()]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8. EJS Recipe Gallery
app.get(['/recipes', '/items'], async (req, res) => {
  try {
    const recipes = await Recipe.findAll({ order: [['id', 'ASC']] });
    res.render('items', { recipes, title: 'Explore Recipes', keyword: '' });
  } catch (err) {
    console.error('RECIPES ERROR:', err.message);
    res.status(500).send(`<h3>Error loading recipes:</h3><pre>${err.message}</pre>`);
  }
});

// 9. EJS Search Form
app.get('/search', async (req, res) => {
  try {
    const recipes = await Recipe.findAll({ attributes: ['category'], order: [['category', 'ASC']] });
    const categories = [...new Set(recipes.map(r => r.category))].sort();
    res.render('search', {
      keyword: '',
      category: 'All',
      categories,
      results: null,
      error: null,
      message: null
    });
  } catch (err) {
    res.status(500).send(`<h3>Error loading search page:</h3><pre>${err.message}</pre>`);
  }
});

// 10. Process Search Form
app.post('/search', async (req, res) => {
  try {
    const keyword = String(req.body.keyword || '').trim();
    const category = String(req.body.category || 'All').trim();
    const recipes = await Recipe.findAll({ order: [['id', 'ASC']] });
    const categories = [...new Set(recipes.map(r => r.category))].sort();

    if (!keyword) {
      return res.status(400).render('search', {
        keyword: '',
        category,
        categories,
        results: [],
        error: 'Please enter a search keyword.',
        message: null
      });
    }

    if (keyword.length < 2) {
      return res.status(400).render('search', {
        keyword,
        category,
        categories,
        results: [],
        error: 'Search keyword must be at least 2 characters long.',
        message: null
      });
    }

    const results = recipes.filter(
      recipe => matchesKeyword(recipe, keyword) && (category === 'All' || recipe.category === category)
    );

    res.render('search', {
      keyword,
      category,
      categories,
      results,
      error: null,
      message: results.length
        ? `Found ${results.length} matching recipe(s).`
        : `No recipes found for "${keyword}". Try another keyword or category.`
    });
  } catch (err) {
    res.status(500).send(`<h3>Error searching:</h3><pre>${err.message}</pre>`);
  }
});

// 11. 404 Handler
app.use((req, res) => {
  res.status(404).send('<h1>404 - Page Not Found</h1><p><a href="/">Return Home</a></p>');
});

// 12. Sync Database & Start Server (Local + Vercel Serverless)
let isSynced = false;
async function ensureDbSynced() {
  if (!isSynced) {
    await sequelize.sync();
    isSynced = true;
    console.log('Connected to Neon PostgreSQL & synced models.');
  }
}

if (require.main === module) {
  ensureDbSynced()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`FoodFinder running at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Database connection failed:', err.message);
    });
} else {
  ensureDbSynced().catch((err) => {
    console.error('Serverless DB sync failed:', err.message);
  });
}

module.exports = app;