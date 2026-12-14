// components/FoodCard.jsx
// One food on the menu: picture, category, name, description, price and an
// "Add to cart" button. When the food is already in the cart the button turns into
// a  - 2 +  quantity control.

import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { MAX_QUANTITY, useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import FoodImage from './FoodImage.jsx';

export default function FoodCard({ food }) {
  const { items, addItem, setQuantity } = useCart();
  const inCart = items.find((line) => line.foodId === food.id); // undefined when not in the cart

  return (
    <article className="food-card">
      <div className="food-card-photo">
        <FoodImage image={food.image} alt={food.name} />
        <span className="food-card-category">{food.categoryName}</span>
      </div>

      <div className="food-card-body">
        <h3>{food.name}</h3>
        <p className="food-card-description">{food.description || 'Freshly prepared in our canteen.'}</p>

        <div className="food-card-footer">
          <strong className="food-card-price">{formatPrice(food.price)}</strong>

          {inCart ? (
            <div className="qty-control" aria-label={`Quantity of ${food.name}`}>
              <button type="button" onClick={() => setQuantity(food.id, inCart.quantity - 1)} aria-label="Decrease quantity">
                <Minus size={16} />
              </button>
              <span aria-live="polite">{inCart.quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(food.id, inCart.quantity + 1)}
                disabled={inCart.quantity >= MAX_QUANTITY}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => addItem(food)}>
              <ShoppingCart size={16} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
