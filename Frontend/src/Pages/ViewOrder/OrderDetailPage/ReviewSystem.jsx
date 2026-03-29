import React, { useState } from 'react';
import { Star, Camera, Send } from 'lucide-react';
import ReviewModal from '../../Modal/ReviewModal';
import { addReview } from '../../Services/api.js';

const ReviewSystem = ({ order, onUpdate }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const productsToReview = order.items.filter(item => 
    order.status === 'delivered' && !item.review.exists
  );

  const reviewedProducts = order.items.filter(item => item.review.exists);

  const handleReviewSubmit = async (reviewData) => {
    try {
      await submitReview({
        ...reviewData,
        order_id: order.order_id,
        user_id: 1 // This should come from auth context
      });
      setIsModalOpen(false);
      setSelectedProduct(null);
      onUpdate();
    } catch (error) {
      console.error('Review submission error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Pending Reviews */}
      {productsToReview.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-900 mb-4">
            Pending Reviews ({productsToReview.length})
          </h3>
          <div className="space-y-4">
            {productsToReview.map((item) => (
              <div key={item.product_id} className="flex items-center justify-between p-4 bg-white rounded-lg">
                <div className="flex items-center gap-4">
                  <img
                    src={item.images[0]}
                    alt={item.product_name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                    <p className="text-gray-600 text-sm">Delivered on {new Date().toLocaleDateString()}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedProduct(item);
                    setIsModalOpen(true);
                  }}
                  className="bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  Write Review
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Your Reviews */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Your Reviews</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {reviewedProducts.length > 0 ? (
            reviewedProducts.map((item) => (
              <div key={item.review.id} className="p-6">
                <div className="flex gap-4">
                  <img
                    src={item.images[0]}
                    alt={item.product_name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < item.review.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">
                        {new Date(item.review.date).toLocaleDateString()}
                      </span>
                    </div>
                    {item.review.comment && (
                      <p className="text-gray-700 mt-2">{item.review.comment}</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500">
              No reviews yet. Review your products after delivery!
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {isModalOpen && selectedProduct && (
        <ReviewModal
          product={selectedProduct}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedProduct(null);
          }}
          onSubmit={handleReviewSubmit}
        />
      )}
    </div>
  );
};

export default ReviewSystem;
