import db from "../db/config.js";

// 📌 Add Product Review
export const addReview = async (req, res) => {
  try {
    const userId = req.body.user_id;
    const productId = req.body.product_id;
    const orderId = req.body.order_id;
    const { rating, comment } = req.body;
    
    // Handle multiple image files
    const images = req.files ? req.files.map((file) => file.filename) : [];

    console.log('Review submission received:', { userId, productId, orderId, rating, comment, imageCount: images.length });

    // Validation
    if (!userId || !productId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: user_id, product_id, and rating are required."
      });
    }

    // 1️⃣ Verify product was purchased & delivered (optional check)
    if (orderId) {
      const [deliveredOrders] = await db.query(
        `SELECT o.id AS order_id 
         FROM pooja_orders o 
         JOIN poojaorder_items oi ON o.id = oi.order_id 
         WHERE o.id = ? AND o.user_id = ? AND oi.product_id = ? AND o.status = 'delivered'`,
        [orderId, userId, productId]
      );

      if (deliveredOrders.length === 0) {
        console.log('Delivery verification failed for order:', orderId);
        // Continue anyway for flexibility, just log it
      }
    }

    // 2️⃣ Check if already reviewed
    const [existingReview] = await db.query(
      "SELECT id, rating, comment, image FROM pooja_reviews WHERE user_id = ? AND product_id = ?",
      [userId, productId]
    );

    if (existingReview.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: "You have already reviewed this product.",
        reviewId: existingReview[0].id
      });
    }

    // 3️⃣ Insert new review
    const imageValue = images.length > 0 ? JSON.stringify(images) : null;

    const [result] = await db.query(
      `INSERT INTO pooja_reviews (user_id, product_id, order_id, rating, comment, image, review_date) 
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [userId, productId, orderId || null, rating, comment || '', imageValue]
    );

    // 4️⃣ Fetch user info
    const [userResult] = await db.query(
      "SELECT fullname, profile FROM users_register WHERE id = ?",
      [userId]
    );

    const user = userResult[0] || { fullname: 'Anonymous User' };

    // 5️⃣ Prepare response
    const reviewResponse = {
      id: result.insertId,
      user_id: parseInt(userId),
      product_id: parseInt(productId),
      order_id: orderId ? parseInt(orderId) : null,
      rating: parseInt(rating),
      comment: comment || '',
      images: images.map((name) => `/uploads/reviews/${name}`),
      date: new Date().toISOString(),
      user: {
        name: user.fullname,
        image: user.profile ? `/uploads/users/${user.profile}` : null
      }
    };

    console.log('Review submitted successfully:', reviewResponse.id);

    res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review: reviewResponse
    });

  } catch (error) {
    console.error("Review submission error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to submit review", 
      error: error.message 
    });
  }
};

// 📌 Get Reviews for a Product
export const getReviewsByProduct = async (req, res) => {
  const { productId } = req.params;

  try {
    const [reviews] = await db.query(
      `SELECT r.id, r.rating, r.comment, r.image, r.review_date,
              u.fullname AS user_name, u.profile AS user_image
       FROM pooja_reviews r
       JOIN users_register u ON r.user_id = u.id
       WHERE r.product_id = ?
       ORDER BY r.review_date DESC`,
      [productId]
    );

    const formattedReviews = reviews.map((review) => {
      let reviewImages = [];
      if (review.image) {
        try {
          reviewImages = JSON.parse(review.image);
        } catch {
          reviewImages = [review.image];
        }
      }

      return {
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        images: reviewImages.map((img) => `/uploads/reviews/${img}`),
        date: review.review_date,
        user: {
          name: review.user_name,
          image: review.user_image ? `/uploads/users/${review.user_image}` : null
        }
      };
    });

    res.status(200).json({ success: true, reviews: formattedReviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ success: false, message: "Failed to fetch reviews", error: error.message });
  }
};

// 📌 Get User Reviews
export const getUserReviews = async (req, res) => {
  const { userId } = req.params;

  try {
    const [reviews] = await db.query(
      `SELECT r.id, r.rating, r.comment, r.image, r.review_date,
              p.product_id, p.product_name, p.product_images
       FROM pooja_reviews r
       JOIN pooja_products p ON r.product_id = p.product_id
       WHERE r.user_id = ?
       ORDER BY r.review_date DESC`,
      [userId]
    );

    const formattedReviews = reviews.map((review) => {
      let reviewImages = [];
      if (review.image) {
        try {
          reviewImages = JSON.parse(review.image);
        } catch {
          reviewImages = [review.image];
        }
      }

      let productImages = [];
      if (review.product_images) {
        try {
          productImages = JSON.parse(review.product_images);
        } catch {
          productImages = [review.product_images];
        }
      }

      return {
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        images: reviewImages.map((img) => `/uploads/reviews/${img}`),
        date: review.review_date,
        product: {
          id: review.product_id,
          name: review.product_name,
          image: productImages.length > 0 ? `/uploads/products/${productImages[0]}` : null
        }
      };
    });

    res.status(200).json({ success: true, reviews: formattedReviews });
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    res.status(500).json({ success: false, message: "Failed to fetch user reviews", error: error.message });
  }
};

// 📌 Update Review - CORRECTED VERSION
export const updateReview = async (req, res) => {
  const { reviewId } = req.params;
  const userId = req.body.user_id || req.body.userId;
  const { rating, comment } = req.body;
  const images = req.files ? req.files.map((file) => file.filename) : [];

  console.log('=== UPDATE REVIEW REQUEST ===');
  console.log('Review ID:', reviewId);
  console.log('User ID:', userId);
  console.log('Rating:', rating);
  console.log('Comment:', comment);

  try {
    // Validation
    if (!reviewId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: reviewId and user_id are required."
      });
    }

    // 1️⃣ First, get the existing review to verify ownership and get current data
    const [existingReview] = await db.query(
      "SELECT * FROM pooja_reviews WHERE id = ? AND user_id = ?",
      [reviewId, userId]
    );

    if (existingReview.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "Review not found or unauthorized" 
      });
    }

    const currentReview = existingReview[0];
    console.log('Current review data:', currentReview);

    // 2️⃣ REMOVED THE DUPLICATE CHECK - When editing, we're updating the same review
    
    // 3️⃣ Proceed with update - use existing values if new ones aren't provided
    const updateFields = [];
    const values = [];

    // Use new rating if provided, otherwise keep existing
    if (rating !== undefined) {
      updateFields.push("rating = ?");
      values.push(parseInt(rating));
    }
    
    // Use new comment if provided, otherwise keep existing
    if (comment !== undefined) {
      updateFields.push("comment = ?");
      values.push(comment);
    }
    
    // Use new images if provided, otherwise keep existing
    if (images.length > 0) {
      updateFields.push("image = ?");
      values.push(JSON.stringify(images));
    }

    // Add updated timestamp
    updateFields.push("updated_date = NOW()");

    if (updateFields.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: "No fields to update" 
      });
    }

    values.push(reviewId);

    console.log('Executing update query...');
    await db.query(
      `UPDATE pooja_reviews SET ${updateFields.join(", ")} WHERE id = ?`, 
      values
    );

    console.log('Review updated successfully');

    // 4️⃣ Fetch the updated review with user info
    const [updatedReview] = await db.query(
      `SELECT r.*, u.fullname, u.profile 
       FROM pooja_reviews r 
       JOIN users_register u ON r.user_id = u.id 
       WHERE r.id = ?`,
      [reviewId]
    );

    const review = updatedReview[0];
    let reviewImages = [];
    if (review.image) {
      try {
        reviewImages = JSON.parse(review.image);
      } catch {
        reviewImages = [review.image];
      }
    }

    const responseData = {
      id: review.id,
      user_id: review.user_id,
      product_id: review.product_id,
      order_id: review.order_id,
      rating: review.rating,
      comment: review.comment,
      images: reviewImages.map((img) => `/uploads/reviews/${img}`),
      date: review.updated_date || review.review_date,
      user: {
        name: review.fullname,
        image: review.profile ? `/uploads/users/${review.profile}` : null
      }
    };

    res.status(200).json({ 
      success: true, 
      message: "Review updated successfully",
      review: responseData
    });

  } catch (error) {
    console.error("Error updating review:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to update review", 
      error: error.message 
    });
  }
};

// 📌 Delete Review
export const deleteReview = async (req, res) => {
  const { reviewId } = req.params;
  const userId = req.body.user_id || req.body.userId;

  try {
    const [existingReview] = await db.query(
      "SELECT * FROM pooja_reviews WHERE id = ? AND user_id = ?",
      [reviewId, userId]
    );

    if (existingReview.length === 0) {
      return res.status(404).json({ success: false, message: "Review not found or unauthorized" });
    }

    await db.query("DELETE FROM pooja_reviews WHERE id = ?", [reviewId]);

    res.status(200).json({ success: true, message: "Review deleted successfully" });
  } catch (error) {
    console.error("Error deleting review:", error);
    res.status(500).json({ success: false, message: "Failed to delete review", error: error.message });
  }
};

// 📌 Check if user has reviewed a product
export const hasReviewed = async (req, res) => {
  const { userId, productId } = req.params;

  try {
    const [rows] = await db.query(
      "SELECT id FROM pooja_reviews WHERE user_id = ? AND product_id = ? LIMIT 1",
      [userId, productId]
    );

    if (rows.length > 0) {
      return res.json({ success: true, reviewed: true, reviewId: rows[0].id });
    } else {
      return res.json({ success: true, reviewed: false });
    }
  } catch (err) {
    console.error("Error checking review status:", err);
    res.status(500).json({ success: false, error: "Server error" });
  }
};
// 📌 Get Review Details
export const getReviewDetails = async (req, res) => {
  const { reviewId } = req.params;

  try {
    const [reviews] = await db.query(
      `SELECT r.*, u.fullname, u.profile 
       FROM pooja_reviews r 
       JOIN users_register u ON r.user_id = u.id 
       WHERE r.id = ?`,
      [reviewId]
    );

    if (reviews.length === 0) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    const review = reviews[0];
    let reviewImages = [];
    if (review.image) {
      try {
        reviewImages = JSON.parse(review.image);
      } catch {
        reviewImages = [review.image];
      }
    }

    const responseData = {
      id: review.id,
      user_id: review.user_id,
      product_id: review.product_id,
      order_id: review.order_id,
      rating: review.rating,
      comment: review.comment,
      images: reviewImages.map((img) => `/uploads/reviews/${img}`),
      date: review.review_date,
      user: {
        name: review.fullname,
        image: review.profile ? `/uploads/users/${review.profile}` : null
      }
    };

    res.status(200).json({ success: true, review: responseData });
  } catch (error) {
    console.error("Error fetching review details:", error);
    res.status(500).json({ success: false, message: "Failed to fetch review details", error: error.message });
  }
};
