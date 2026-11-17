const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'recipes.json');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to load recipes safely
function loadRecipes() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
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
app.get('/', (req, res) => {
  try {
    const recipes = loadRecipes();
    const interactionSummary = { totalInteractions: 705924 };
    res.render('index', { recipeCount: recipes.length, interactionSummary });
  } catch (err) {
    console.error('HOME ERROR:', err.message);
    res.status(500).send(`<h3>Error loading home page:</h3><pre>${err.message}</pre>`);
  }
});

// 2. JSON API: All Recipes
app.get(['/api/recipes', '/api/items'], (req, res) => {
  try {
    res.json(loadRecipes());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. JSON API: Single Recipe by ID
app.get(['/api/recipes/:id', '/api/items/:id'], (req, res) => {
  try {
    const recipes = loadRecipes();
    const recipe = recipes.find(item => item.id.toLowerCase() === req.params.id.toLowerCase());
    if (!recipe) {
      return res.status(404).json({ message: `Recipe with ID '${req.params.id}' was not found.` });
    }
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. JSON API: Search Query (with validation)
app.get('/api/search', (req, res) => {
  try {
    const keyword = String(req.query.keyword || '').trim();
    if (!keyword) {
      return res.status(400).json({ message: 'Please provide ?keyword=value.' });
    }
    if (keyword.length < 2) {
      return res.status(400).json({ message: 'Keyword must be at least 2 characters long.' });
    }
    const recipes = loadRecipes();
    res.json(recipes.filter(recipe => matchesKeyword(recipe, keyword)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. EJS Recipe Gallery
app.get(['/recipes', '/items'], (req, res) => {
  try {
    const recipes = loadRecipes();
    res.render('items', { recipes, title: 'Explore Recipes', keyword: '' });
  } catch (err) {
    console.error('RECIPES ERROR:', err.message);
    res.status(500).send(`<h3>Error loading recipes:</h3><pre>${err.message}</pre>`);
  }
});

// 6. EJS Search Form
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

// 7. Process Search Form (with validation)
app.post('/search', (req, res) => {
  try {
    const keyword = String(req.body.keyword || '').trim();
    const category = String(req.body.category || 'All').trim();
    const recipes = loadRecipes();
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

// 8. 404 Handler
app.use((req, res) => {
  res.status(404).send('<h1>404 - Page Not Found</h1><p><a href="/">Return Home</a></p>');
});

// 9. Start Server
app.listen(PORT, () => {
  console.log(`FoodFinder running at http://localhost:${PORT}`);
});