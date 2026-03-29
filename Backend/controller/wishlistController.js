import db from "../db/config.js";

// Get Wishlist
export const getWishlist = async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT
         w.id AS id,
         w.product_id AS product_id,
         p.product_name AS product_name,
         p.price AS price,
         p.product_images AS product_images
       FROM pooja_wishlist w
       JOIN pooja_products p ON w.product_id = p.product_id
       WHERE w.user_id = ?`,
      [userId]
    );
    res.json({ success: true, wishlist: rows });
  } catch (err) {
    console.error("Get wishlist error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist",
      error: err.message,
    });
  }
};


// Add to Wishlist
export const addToWishlist = async (req, res) => {
  const { userId, items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Items must be a non-empty array",
    });
  }

  if (!userId || isNaN(parseInt(userId))) {
    return res.status(400).json({ success: false, message: "Invalid user ID" });
  }

  try {
    const [userRows] = await db.query(
      `SELECT id FROM users_register WHERE id = ?`,
      [parseInt(userId)]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const addedProducts = [];

    for (const item of items) {
      const productId = parseInt(item.productId);
      if (!productId || isNaN(productId)) continue;

      try {
        await db.query(
          `INSERT INTO pooja_wishlist (user_id, product_id) VALUES (?, ?)`,
          [parseInt(userId), productId]
        );

        const [productRows] = await db.query(
          `SELECT product_id, product_name, price, product_images 
           FROM pooja_products WHERE product_id = ?`,
          [productId]
        );

        if (productRows.length > 0) {
          addedProducts.push(productRows[0]);
        }
      } catch (insertError) {
        if (insertError.code === "ER_DUP_ENTRY") {
          console.log(`Duplicate entry for product ${productId}, skipping`);
        } else {
          console.error("Error inserting into wishlist:", insertError);
        }
      }
    }

    res.json({
      success: true,
      message: "Products added to wishlist successfully",
      wishlist: addedProducts,
    });
  } catch (err) {
    console.error("Add to wishlist error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to add to wishlist",
      error: err.message,
    });
  }
};

// Remove from Wishlist
export const removeFromWishlist = async (req, res) => {
  const { wishlistId } = req.params;
  try {
    await db.query(`DELETE FROM pooja_wishlist WHERE id = ?`, [wishlistId]);
    res.json({ success: true, message: "Removed from wishlist" });
  } catch (err) {
    console.error("Remove from wishlist error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to remove from wishlist",
    });
  }
};

