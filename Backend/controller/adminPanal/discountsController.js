import db from '../../db/config.js';

// ✅ Get all discounts
export const getAllDiscounts = async (req, res) => {
  try {
    const [discounts] = await db.query('SELECT * FROM pooja_discounts');
    res.json({ success: true, data: discounts });
  } catch (error) {
    console.error("getAllDiscounts error:", error);
    res.status(500).json({ success: false, error: 'Failed to fetch discounts' });
  }
};

// ✅ Get single discount by ID
export const getDiscountById = async (req, res) => {
  try {
    const [discount] = await db.query('SELECT * FROM pooja_discounts WHERE id = ?', [req.params.id]);

    if (discount.length === 0) {
      return res.status(404).json({ success: false, error: "Discount not found" });
    }

    res.json({ success: true, data: discount[0] });
  } catch (error) {
    console.error("getDiscountById error:", error);
    res.status(500).json({ success: false, error: 'Failed to fetch discount' });
  }
};

// ✅ Create a new discount
export const createDiscount = async (req, res) => {
  const { code, type, value, min_purchase, expires_at } = req.body;

  try {
    const [result] = await db.query(
      'INSERT INTO pooja_discounts (code, type, value, min_purchase, expires_at, status) VALUES (?, ?, ?, ?, ?, "active")',
      [code, type, value, min_purchase, expires_at]
    );

    res.status(201).json({ success: true, id: result.insertId, message: "Discount created" });
  } catch (error) {
    console.error("createDiscount error:", error);
    res.status(500).json({ success: false, error: 'Failed to create discount' });
  }
};

// ✅ Update discount
export const updateDiscount = async (req, res) => {
  const { code, type, value, min_purchase, expires_at, status } = req.body;

  try {
    const [result] = await db.query(
      'UPDATE pooja_discounts SET code=?, type=?, value=?, min_purchase=?, expires_at=?, status=? WHERE id=?',
      [code, type, value, min_purchase, expires_at, status || 'active', req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: "Discount not found" });
    }

    res.json({ success: true, message: 'Discount updated' });
  } catch (error) {
    console.error("updateDiscount error:", error);
    res.status(500).json({ success: false, error: 'Failed to update discount' });
  }
};

// ✅ Delete discount
export const deleteDiscount = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM pooja_discounts WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: "Discount not found" });
    }

    res.json({ success: true, message: 'Discount deleted' });
  } catch (error) {
    console.error("deleteDiscount error:", error);
    res.status(500).json({ success: false, error: 'Failed to delete discount' });
  }
};

// ✅ Apply coupon
export const applyCoupon = async (req, res) => {
  const { userId, code, orderTotal } = req.body;

  try {
    // 1. Fetch discount by code
    const [discounts] = await db.query(
      "SELECT * FROM pooja_discounts WHERE code = ? AND status = 'active' AND expires_at > NOW()",
      [code]
    );

    if (discounts.length === 0) {
      return res.status(400).json({ success: false, error: "Invalid or expired coupon code" });
    }

    const discount = discounts[0];

    // 2. Check minimum purchase
    if (orderTotal < discount.min_purchase) {
      return res.status(400).json({
        success: false,
        error: `Minimum purchase required is ${discount.min_purchase}`,
      });
    }

    // 3. Calculate discount
    let discountAmount = 0;
    if (discount.type === "percentage") {
      discountAmount = (orderTotal * discount.value) / 100;
    } else if (discount.type === "fixed") {
      discountAmount = discount.value;
    }

    // Cap discount at order total
    if (discountAmount > orderTotal) {
      discountAmount = orderTotal;
    }

    const finalTotal = orderTotal - discountAmount;

    // 4. Response
    res.json({
      success: true,
      discount_id: discount.id,
      discount_code: discount.code,
      discount_type: discount.type,
      discount_value: discount.value,
      discount_amount: discountAmount,
      final_total: finalTotal,
    });
  } catch (error) {
    console.error("applyCoupon error:", error);
    res.status(500).json({ success: false, error: "Failed to apply coupon" });
  }
};
