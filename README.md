# FoodFinder – WEB700 Project Part 2

**Group 3** – Simranjeet Singh Gill and Sinchana Girish

FoodFinder continues the Part 1 recipe-discovery concept. Part 2 uses Node.js, Express, EJS templates, and local JSON datasets.

## Features
- Home page introducing the FoodFinder project and both dataset types.
- JSON API for all recipe records, one recipe by ID, and keyword search.
- EJS recipe collection page displaying multiple meaningful fields per recipe.
- Search form with keyword trimming, category filtering, empty-keyword validation, and no-results feedback.
- Dataset summary endpoint for the converted interaction data.
- Responsive styling, 404 handling, and basic server-error handling.

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Extract the project ZIP.
2. Open the `FoodFinder_Project_Part2_Final` folder in VS Code.
3. Open the VS Code terminal in that folder.
4. Run `npm install`.
5. Run `npm start`.
6. Open `http://localhost:3000`.

## Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | FoodFinder home page |
| GET | `/api/recipes` | All recipe-detail records as JSON |
| GET | `/api/recipes/:id` | One recipe by ID, or JSON 404 |
| GET | `/api/search?keyword=pasta` | Search recipe name, category, cuisine, difficulty, ingredients, and tags |
| GET | `/recipes` | EJS recipe-card collection |
| GET | `/search` | EJS search form |
| POST | `/search` | Validate and process the search form |
| GET | `/api/interactions/summary` | Counts and field information for the interaction datasets |

Assignment-compatible aliases are also included: `/api/items`, `/api/items/:id`, and `/items`.

## JSON datasets

### 1. Recipe details — `data/recipes.json`
This file contains 30 curated sample recipe records. Each recipe has a unique string `id`, name, category, cuisine, preparation/cooking times, difficulty, image URL, a nested nutrition object, an ingredients array, instructions, and tags. This is the dataset used by the recipe browsing and search pages.

**Important:** The Phase 0 plan discussed a larger recipe collection. The 30 records in this project are sample recipe-detail records, not a 150–200-record export. Expand this file with the team's approved recipe source before claiming the planned full recipe dataset is complete. Check all image links and nutrition values against the source.

### 2. User–recipe interactions
The two CSV files supplied by the team have been converted to JSON arrays and included without dropping records or columns:

| File | Records |
|---|---:|
| `data/interactions_train.json` | 698,901 |
| `data/interactions_validation.json` | 7,023 |
| **Total** | **705,924** |

Each interaction preserves these six original fields: `user_id`, `recipe_id`, `date`, `rating`, `u`, and `i`.

The summary is also available in `data/interaction-summary.json` and through `/api/interactions/summary`.

**Data relationship note:** The interaction dataset uses numeric `recipe_id` values. The 30 sample recipe-detail records currently use IDs such as `recipe-001`. These identifiers have not been matched, so do not assume an interaction rating belongs to one of the displayed sample recipes. The interaction data is included as a separate dataset for future rating/recommendation analysis.

## Suggested route tests
- `http://localhost:3000/`
- `http://localhost:3000/api/recipes`
- `http://localhost:3000/api/recipes/recipe-001`
- `http://localhost:3000/api/recipes/not-real` (should return 404 JSON)
- `http://localhost:3000/api/search?keyword=chicken`
- `http://localhost:3000/api/interactions/summary`
- `http://localhost:3000/recipes`
- `http://localhost:3000/search` (try an empty keyword and a keyword with no matches)

## Final submission items to complete as a team
The project code and prepared JSON files are included. The team still needs to add its own evidence and course deliverables:
- Trello board link/screenshots and professor invitation
- GitHub repository link and meaningful commits from both team members
- Screenshots of the working routes, EJS pages, validation, and no-results message
- Demo video, presentation, and peer evaluation
- Any required final project report

Do not claim these external collaboration/evidence items are complete until the team has actually completed them.

## Generative AI use declaration
Generative AI assisted with scaffolding and reviewing the Express routes, EJS templates, CSS, dataset conversion, and README. Both team members must review, test, modify as needed, and be able to explain all submitted code and data. Update this declaration to accurately describe each member's own work and review before submission.
