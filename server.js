require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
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

// 2. JSON API: All Recipes
app.get(['/api/recipes', '/api/items'], async (req, res) => {
  try {
    const recipes = await Recipe.findAll({ order: [['id', 'ASC']] });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. JSON API: Create New Recipe (Phase 1 POST Verification)
app.post(['/api/recipes', '/api/items'], async (req, res) => {
  try {
    const { name, category, cuisine, prepTimeMinutes, cookTimeMinutes, difficulty, imageUrl, nutrition, ingredients, instructions, tags } = req.body;
    if (!name || !category) {
      return res.status(400).json({ message: 'Fields "name" and "category" are required.' });
    }
    const count = await Recipe.count();
    const newId = req.body.id || `recipe-${String(count + 1).padStart(3, '0')}`;

    const created = await Recipe.create({
      id: newId,
      name,
      category,
      cuisine: cuisine || 'International',
      prepTimeMinutes: prepTimeMinutes || 15,
      cookTimeMinutes: cookTimeMinutes || 20,
      difficulty: difficulty || 'Easy',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
      nutrition: nutrition || { calories: 400, protein: '15g', carbs: '45g' },
      ingredients: ingredients || [],
      instructions: instructions || [],
      tags: tags || []
    });

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. JSON API: Single Recipe by ID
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

// 5. JSON API: Search Query
app.get('/api/search', async (req, res) => {
  try {
    const keyword = String(req.query.keyword || '').trim();
    if (!keyword) {
      return res.status(400).json({ message: 'Please provide ?keyword=value.' });
    }
    if (keyword.length < 2) {
      return res.status(400).json({ message: 'Keyword must be at least 2 characters long.' });
    }
    const recipes = await Recipe.findAll({ order: [['id', 'ASC']] });
    res.json(recipes.filter(recipe => matchesKeyword(recipe, keyword)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. EJS Recipe Gallery
app.get(['/recipes', '/items'], async (req, res) => {
  try {
    const recipes = await Recipe.findAll({ order: [['id', 'ASC']] });
    res.render('items', { recipes, title: 'Explore Recipes', keyword: '' });
  } catch (err) {
    console.error('RECIPES ERROR:', err.message);
    res.status(500).send(`<h3>Error loading recipes:</h3><pre>${err.message}</pre>`);
  }
});

// 7. EJS Search Form
app.get('/search', (req, res) => {
  res.render('search', {
    keyword: '',
    category: 'All',
    categories: [],
    results: null,
    error: null,
    message: null
  });
});

// 8. Process Search Form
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

// 9. 404 Handler
app.use((req, res) => {
  res.status(404).send('<h1>404 - Page Not Found</h1><p><a href="/">Return Home</a></p>');
});

// 10. Sync Database & Start Server
sequelize.sync()
  .then(() => {
    console.log('Connected to Neon PostgreSQL & synced models.');
    app.listen(PORT, () => {
      console.log(`FoodFinder running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
  });