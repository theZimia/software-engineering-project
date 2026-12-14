// routes/foodRoutes.js - public menu URLs: /api/foods and /api/categories
import { Router } from 'express';
import { getFood, listCategories, listFoods } from '../controllers/foodController.js';

export const foodRouter = Router();
foodRouter.get('/', listFoods);
foodRouter.get('/:id', getFood);

export const categoryRouter = Router();
categoryRouter.get('/', listCategories);
