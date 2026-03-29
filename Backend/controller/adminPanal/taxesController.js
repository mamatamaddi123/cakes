import db from '../../db/config.js'

// ✅ Get all taxes
export const getAllTaxes = async (req, res) => {
  try {
    const [taxes] = await db.query('SELECT * FROM taxes');
    res.json(taxes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch taxes' });
  }
};

// ✅ Get tax by ID
export const getTaxById = async (req, res) => {
  try {
    const [tax] = await db.query('SELECT * FROM taxes WHERE id = ?', [req.params.id]);
    res.json(tax[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tax record' });
  }
};

// ✅ Create tax (only tax_name & rate)
export const createTax = async (req, res) => {
  const { tax_name, rate } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO taxes (tax_name, rate) VALUES (?, ?)',
      [tax_name, rate]
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create tax record' });
  }
};

// ✅ Update tax
export const updateTax = async (req, res) => {
  const { tax_name, rate } = req.body;
  try {
    await db.query(
      'UPDATE taxes SET tax_name=?, rate=? WHERE id=?',
      [tax_name, rate, req.params.id]
    );
    res.json({ message: 'Tax record updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update tax record' });
  }
};

// ✅ Delete tax
export const deleteTax = async (req, res) => {
  try {
    await db.query('DELETE FROM taxes WHERE id = ?', [req.params.id]);
    res.json({ message: 'Tax record deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tax record' });
  }  
};

export const getApplicableTaxes = async (req, res) => {
  try {
    const { productIds, calculateFor } = req.body;
    
    let taxes = [];
    
    if (calculateFor === 'order') {
      // For entire order - get all applicable taxes
      const [orderTaxes] = await db.query(`
        SELECT * FROM taxes 
        WHERE is_active = 1 AND apply_to_order = 1
        ORDER BY priority DESC
      `);
      taxes = orderTaxes;
    } else if (productIds && Array.isArray(productIds)) {
      // For specific products - get product-specific taxes
      const placeholders = productIds.map(() => '?').join(',');
      const [productTaxes] = await db.query(`
        SELECT DISTINCT t.* 
        FROM taxes t
        INNER JOIN product_taxes pt ON t.id = pt.tax_id
        WHERE pt.product_id IN (${placeholders}) AND t.is_active = 1
        ORDER BY t.priority DESC
      `, productIds);
      taxes = productTaxes;
    } else {
      // Default: get all active taxes
      const [allTaxes] = await db.query('SELECT * FROM taxes WHERE is_active = 1');
      taxes = allTaxes;
    }
    
    res.json(taxes);
  } catch (error) {
    console.error('Applicable taxes error:', error);
    res.status(500).json({ error: 'Failed to fetch applicable taxes' });
  }
};

// Calculate tax for order with multiple products
export const calculateOrderTax = async (req, res) => {
  try {
    const { items, shippingAmount = 0, discountAmount = 0 } = req.body;

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ error: "Items array is required" });
    }

    let subtotal = 0;
    let taxBreakdown = [];

    for (const item of items) {
      subtotal += item.price * item.quantity;

      // ✅ Get taxes for this product
      const productTaxes = await getApplicableTaxesFromDB([item.product_id]);

      productTaxes.forEach((tax) => {
        const taxableAmount = item.price * item.quantity;
        const amount = (taxableAmount * parseFloat(tax.rate)) / 100;

        // ✅ If tax already exists in breakdown, add to it
        const existing = taxBreakdown.find((t) => t.tax_id === tax.id);
        if (existing) {
          existing.amount += amount;
          existing.taxable_amount += taxableAmount;
        } else {
          taxBreakdown.push({
            tax_id: tax.id,
            tax_name: tax.tax_name,
            rate: parseFloat(tax.rate),
            amount,
            taxable_amount: taxableAmount,
          });
        }
      });
    }

    // ✅ Add shipping and discount adjustments
    let taxableAmount = subtotal + shippingAmount - discountAmount;

    // ✅ Round off amounts
    taxBreakdown = taxBreakdown.map((t) => ({
      ...t,
      amount: parseFloat(t.amount.toFixed(2)),
      taxable_amount: parseFloat(t.taxable_amount.toFixed(2)),
    }));

    const totalTax = taxBreakdown.reduce((sum, t) => sum + t.amount, 0);

res.json({
  tax_breakdown: taxBreakdown,
  total_tax: parseFloat(totalTax.toFixed(2)),
  taxable_amount: parseFloat(taxableAmount.toFixed(2)),
  currency: "INR",
});

  } catch (error) {
    console.error("Tax calculation error:", error);
    res.status(500).json({ error: "Failed to calculate taxes" });
  }
};


// Helper function to get applicable taxes from DB
async function getApplicableTaxesFromDB(productIds) {
  if (!productIds || productIds.length === 0) {
    const [defaultTaxes] = await db.query(`
      SELECT * FROM taxes WHERE is_active = 1 AND is_default = 1
    `);
    return defaultTaxes;
  }
  
  const placeholders = productIds.map(() => '?').join(',');
  const [taxes] = await db.query(`
    SELECT DISTINCT t.* 
    FROM taxes t
    LEFT JOIN product_taxes pt ON t.id = pt.tax_id
    WHERE (pt.product_id IN (${placeholders}) OR t.apply_to_all_products = 1)
    AND t.is_active = 1
    ORDER BY t.priority DESC
  `, productIds);
  
  return taxes;
}
