import { API_BASE_URL } from "../../config";
export async function fetchRazorpayConfig() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/payments/config`);
    const data = await response.json();
    if (!data.success) {
      throw new Error('Invalid Razorpay config response');
    }
    return data.config;
  } catch (error) {
    console.error('Error fetching Razorpay config:', error);
    throw error;
  }
}
export async function createOrder(amount) {
  try {
    console.log("Creating order with amount:", amount);
    
    const response = await fetch(`${API_BASE_URL}/api/payments/create-order`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ 
        amount: Number(amount),
        currency: 'INR'
      }),
    });
    
    console.log("Response status:", response.status);
    console.log("Response headers:", Object.fromEntries([...response.headers]));
    
    const responseText = await response.text();
    console.log("Raw response:", responseText);
    
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Failed to parse JSON response:", parseError);
      throw new Error('Invalid server response');
    }
    
    if (!response.ok) {
      console.error("Server error:", data);
      throw new Error(data.message || data.error || `Server error: ${response.status}`);
    }
    
    if (!data.success) {
      console.error("Order creation failed:", data);
      throw new Error(data.message || data.error || 'Order creation failed');
    }
    
    console.log("Order created successfully:", data.order);
    return data.order;
    
  } catch (error) {
    console.error('Error creating order:', error);
    throw new Error(error.message || 'Failed to create payment order');
  }
}

export async function verifyPayment(orderId, paymentId, signature) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/payments/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId, payment_id: paymentId, signature }),
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error verifying payment:', error);
    throw error;
  }
}

export function openRazorpayCheckout(options) {
  return new Promise((resolve, reject) => {
    const loadRazorpayScript = () => {
      return new Promise((resolveScript, rejectScript) => {
        if (window.Razorpay) {
          resolveScript();
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
          console.log('Razorpay script loaded successfully');
          resolveScript();
        };
        script.onerror = () => {
          console.error('Failed to load Razorpay script');
          rejectScript(new Error('Failed to load Razorpay script'));
        };
        document.body.appendChild(script);
      });
    };

    loadRazorpayScript()
      .then(() => {
        try {
          console.log("Creating Razorpay instance with options:", options);

          // Store the original handler from options
          const originalHandler = options.handler;

          const razorpay = new window.Razorpay({
            ...options,
            // Override the handler to call both our handler and the original handler
            handler: function (response) {
              console.log("Razorpay payment successful:", response);
              // Call the original handler if it exists
              if (originalHandler) {
                originalHandler(response);
              }
              resolve(response);
            },
            modal: {
              ondismiss: function () {
                console.log("Razorpay modal dismissed");
                // Call the original ondismiss if it exists
                if (options.modal && options.modal.ondismiss) {
                  options.modal.ondismiss();
                }
                reject(new Error('Payment popup closed'));
              },
            },
            // Add this to catch Razorpay-specific errors
            callbacks: {
              onerror: function(error) {
                console.error("Razorpay error:", error);
                reject(error);
              }
            }
          });
          razorpay.open();
        } catch (error) {
          console.error("Error opening Razorpay:", error);
          reject(error);
        }
      })
      .catch(reject);
  });
}
