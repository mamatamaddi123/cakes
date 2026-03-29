import razorpay from '../utils/razorpayConfig.js';
import db from '../db/config.js'; 

export const createOrder = async (req, res) => {
  try {
    console.log('Create order request received:', req.body);
    
    const { amount, currency = 'INR', receipt } = req.body;

    if (!amount || isNaN(amount) || amount <= 0) {
      console.log('Invalid amount:', amount);
      return res.status(400).json({ 
        success: false,
        error: 'INVALID_AMOUNT', 
        message: 'Amount must be positive' 
      });
    }

    const amountInPaise = Math.round(amount * 100);
    console.log('Amount in paise:', amountInPaise);

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      notes: { 
        source: 'organic-product-website', 
        timestamp: new Date().toISOString() 
      }
    });

    console.log('Razorpay order created:', order.id);
    console.log('Razorpay order status:', order.status); // This is 'created'

    // Map Razorpay status to database status
    const mapRazorpayStatus = (razorpayStatus) => {
      const statusMap = {
        'created': 'pending',    // Map 'created' to 'pending' for your DB
        'attempted': 'pending',
        'paid': 'paid',
        'failed': 'failed'
      };
      return statusMap[razorpayStatus] || 'pending';
    };

    const dbStatus = mapRazorpayStatus(order.status);
    console.log('Mapped DB status:', dbStatus);

    // Save to DB with mapped status
    try {
      await db.query(
        `INSERT INTO pooja_payments (order_id, amount, currency, receipt, status) VALUES (?, ?, ?, ?, ?)`,
        [order.id, amount, currency, order.receipt, dbStatus] // Use dbStatus instead of order.status
      );
      console.log('Order saved to database with status:', dbStatus);
    } catch (dbError) {
      console.error('Database save error:', dbError);
      
      // Check if it's the status column issue
      if (dbError.code === 'WARN_DATA_TRUNCATED' && dbError.sqlMessage.includes("column 'status'")) {
        console.log('Status column issue detected. Please run:');
        console.log('ALTER TABLE pooja_payments MODIFY COLUMN status VARCHAR(20) DEFAULT "pending";');
        
        // Try again with shorter status
        await db.query(
          `INSERT INTO pooja_payments (order_id, amount, currency, receipt, status) VALUES (?, ?, ?, ?, ?)`,
          [order.id, amount, currency, order.receipt, 'pend']
        );
        console.log('Order saved with fallback status: pend');
      } else {
        throw dbError;
      }
    }

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        status: order.status, // Return Razorpay's original status
        receipt: order.receipt
      }
    });

  } catch (error) {
    console.error('Order Creation Error Details:', error);
    
    // Check if it's a Razorpay specific error
    if (error.error) {
      console.error('Razorpay Error Code:', error.error.code);
      console.error('Razorpay Error Description:', error.error.description);
    }
    
    res.status(500).json({ 
      success: false,
      error: 'ORDER_CREATION_FAILED', 
      message: error.message || 'Failed to create payment order',
      details: error.error || null
    });
  }
};

// New endpoint for fetching Razorpay configuration
export const getRazorpayConfig = async (req, res) => {
  try {
    res.json({
      success: true,
      config: {
        key_id: process.env.RAZORPAY_KEY_ID,
        currency: 'INR',
        environment: process.env.NODE_ENV === 'production' ? 'production' : 'test'
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'CONFIG_FETCH_FAILED',
      message: 'Failed to fetch payment configuration'
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ 
        success: false, 
        error: 'MISSING_PARAMETERS', 
        message: 'Missing payment parameters' 
      });
    }

    const crypto = await import('crypto');
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const isValid = expectedSignature === razorpay_signature;
    let paymentMethod = null;

    if (isValid) {
      // Fetch payment details from Razorpay
      const payment = await razorpay.payments.fetch(razorpay_payment_id);
      paymentMethod = payment.method; // Get the payment method

      // Update with payment_id, signature, status, and payment_method
      try {
        await db.query(
          `UPDATE pooja_payments 
           SET payment_id = ?, 
               signature = ?, 
               status = 'paid', 
               payment_method = ?,
               updated_at = NOW()
           WHERE order_id = ?`,
          [razorpay_payment_id, razorpay_signature, paymentMethod, razorpay_order_id]
        );
        console.log('Payment updated in database as paid');
      } catch (updateError) {
        console.error('Error updating payment:', updateError);
        
        // If status column issue, try alternative
        if (updateError.code === 'WARN_DATA_TRUNCATED') {
          await db.query(
            `UPDATE pooja_payments 
             SET payment_id = ?, 
                 signature = ?, 
                 status = 'paid', 
                 updated_at = NOW()
             WHERE order_id = ?`,
            [razorpay_payment_id, razorpay_signature, razorpay_order_id]
          );
        } else {
          throw updateError;
        }
      }
    } else {
      // Update status to failed if signature doesn't match
      try {
        await db.query(
          `UPDATE pooja_payments 
           SET status = 'failed', 
               updated_at = NOW() 
           WHERE order_id = ?`,
          [razorpay_order_id]
        );
      } catch (updateError) {
        console.error('Error updating failed payment:', updateError);
      }
    }

    res.json({
      success: isValid,
      message: isValid ? 'Payment verified successfully' : 'Invalid payment signature',
      payment_method: paymentMethod,
      order_id: razorpay_order_id,
      payment_id: razorpay_payment_id
    });

  } catch (error) {
    console.error('Payment Verification Error:', error);
    
    // Try to update status to failed on error
    try {
      await db.query(
        `UPDATE pooja_payments 
         SET status = 'failed', 
             updated_at = NOW() 
         WHERE order_id = ?`,
        [req.body.razorpay_order_id]
      );
    } catch (updateError) {
      console.error('Failed to update error status:', updateError);
    }
    
    res.status(500).json({ 
      success: false,
      error: 'VERIFICATION_FAILED', 
      message: 'Failed to verify payment',
      details: error.message 
    });
  }
};