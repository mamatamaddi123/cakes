import { useCart } from '../../Context/CartContext'; // Adjust the import path

export const ProductCard = ({ products }) => {
  const { addToCart } = useCart();

  return (
    <div className="product-grid">
      {products.map((product) => (
        <div key={product.id} className="product-card">
          <h3>{product.name}</h3>
          <p>${product.price}</p>
          <img src={product.image} alt={product.name} />
          
          {/* ✅ CORRECT USAGE - Pass just the product ID */}
          <button onClick={() => addToCart(product.id)}>
            Add to Cart
          </button>
          
          {/* OR if you need to pass more data */}
          <button onClick={() => addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image
          })}>
            Add to Cart
          </button>
        </div>
      ))}
    </div>
  );
};
