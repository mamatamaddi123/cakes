// controllers/orderAutomation.js - FIXED version
import db from "../../db/config.js";
import cron from 'node-cron';

class OrderAutomation {
  constructor() {
    this.setupAutomation();
  }

  setupAutomation() {
    // Run every 1 minute for testing
    cron.schedule('*/1 * * * *', async () => {
      console.log('🔄 Running order automation...');
      await this.processPendingOrders();
      await this.processConfirmedOrders();
      await this.processPackedOrders();
      await this.processReadyToShipOrders();
      await this.processShippedOrders();
      await this.processOutForDeliveryOrders();
      console.log('✅ Order automation completed');
    });
  }

  // Helper method to check if order is manually updated
  async isOrderManuallyUpdated(orderId) {
    try {
      const [[order]] = await db.query(
        `SELECT is_manually_updated, manually_updated_at 
         FROM pooja_orders 
         WHERE id = ?`,
        [orderId]
      );
      
      if (!order) return false;
      
      // Check if manually updated flag is set
      const isManuallyUpdated = order.is_manually_updated === 1 
        || order.is_manually_updated === true 
        || order.is_manually_updated === '1';
      
      // Optional: Check if manually updated in last X minutes (e.g., 30 min)
      // to prevent automation from interfering with recent manual updates
      if (isManuallyUpdated && order.manually_updated_at) {
        const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
        const manualUpdateTime = new Date(order.manually_updated_at);
        
        // If manually updated within last 30 minutes, skip
        if (manualUpdateTime > thirtyMinutesAgo) {
          console.log(`⏭️ Order ${orderId} was manually updated recently, skipping`);
          return true;
        }
      }
      
      return isManuallyUpdated;
    } catch (error) {
      console.error(`Error checking manual flag for order ${orderId}:`, error);
      return false;
    }
  }

  async processPendingOrders() {
    try {
      const [orders] = await db.query(
        `SELECT id FROM pooja_orders 
         WHERE status = 'pending' 
         AND created_at <= DATE_SUB(NOW(), INTERVAL 10 MINUTE)`
      );

      for (const order of orders) {
        // Check if order is manually updated
        const isManual = await this.isOrderManuallyUpdated(order.id);
        if (isManual) {
          console.log(`⏭️ Order ${order.id} is manually managed, skipping`);
          continue;
        }
        
        console.log(`🔄 Auto-processing order ${order.id}: pending → confirmed`);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Reduced for testing
        
        // Pass false for isManual parameter
        await this.updateOrderStatus(
          order.id, 
          'confirmed', 
          'Automatically confirmed',
          false // This is automatic update
        );
      }
    } catch (error) {
      console.error('Error processing pending orders:', error);
    }
  }

  async processConfirmedOrders() {
    try {
      const [orders] = await db.query(
        `SELECT id FROM pooja_orders 
         WHERE status = 'confirmed' 
         AND confirmed_at <= DATE_SUB(NOW(), INTERVAL 15 MINUTE)`
      );

      for (const order of orders) {
        const isManual = await this.isOrderManuallyUpdated(order.id);
        if (isManual) {
          console.log(`⏭️ Order ${order.id} is manually managed, skipping`);
          continue;
        }
        
        console.log(`🔄 Auto-processing order ${order.id}: confirmed → packed`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        await this.updateOrderStatus(
          order.id, 
          'packed', 
          'Automatically packed',
          false
        );
      }
    } catch (error) {
      console.error('Error processing confirmed orders:', error);
    }
  }

  async processPackedOrders() {
    try {
      const [orders] = await db.query(
        `SELECT id FROM pooja_orders 
         WHERE status = 'packed' 
         AND packed_at <= DATE_SUB(NOW(), INTERVAL 15 MINUTE)`
      );

      for (const order of orders) {
        const isManual = await this.isOrderManuallyUpdated(order.id);
        if (isManual) {
          console.log(`⏭️ Order ${order.id} is manually managed, skipping`);
          continue;
        }
        
        console.log(`🔄 Auto-processing order ${order.id}: packed → ready_to_ship`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        await this.updateOrderStatus(
          order.id, 
          'ready_to_ship', 
          'Automatically ready to ship',
          false
        );
      }
    } catch (error) {
      console.error('Error processing packed orders:', error);
    }
  }

  async processReadyToShipOrders() {
    try {
      const [orders] = await db.query(
        `SELECT id FROM pooja_orders 
         WHERE status = 'ready_to_ship' 
         AND ready_to_ship_at <= DATE_SUB(NOW(), INTERVAL 15 MINUTE)`
      );

      for (const order of orders) {
        const isManual = await this.isOrderManuallyUpdated(order.id);
        if (isManual) {
          console.log(`⏭️ Order ${order.id} is manually managed, skipping`);
          continue;
        }
        
        console.log(`🔄 Auto-processing order ${order.id}: ready_to_ship → shipped`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Generate tracking info
        const trackingNumber = `TRK${Date.now()}${order.id}`;
        const carriers = ['Delhivery', 'BlueDart', 'DTDC', 'FedEx', 'UPS'];
        const carrier = carriers[Math.floor(Math.random() * carriers.length)];
        
        await this.updateOrderStatus(
          order.id, 
          'shipped', 
          `Automatically shipped via ${carrier}`,
          false,
          trackingNumber, 
          carrier
        );
      }
    } catch (error) {
      console.error('Error processing ready to ship orders:', error);
    }
  }

  async processShippedOrders() {
    try {
      const [orders] = await db.query(
        `SELECT id FROM pooja_orders 
         WHERE status = 'shipped' 
         AND shipped_at <= DATE_SUB(NOW(), INTERVAL 20 MINUTE)`
      );

      for (const order of orders) {
        const isManual = await this.isOrderManuallyUpdated(order.id);
        if (isManual) {
          console.log(`⏭️ Order ${order.id} is manually managed, skipping`);
          continue;
        }
        
        console.log(`🔄 Auto-processing order ${order.id}: shipped → out_for_delivery`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        await this.updateOrderStatus(
          order.id, 
          'out_for_delivery', 
          'Automatically out for delivery',
          false
        );
      }
    } catch (error) {
      console.error('Error processing shipped orders:', error);
    }
  }

  async processOutForDeliveryOrders() {
    try {
      const [orders] = await db.query(
        `SELECT id FROM pooja_orders 
         WHERE status = 'out_for_delivery' 
         AND out_for_delivery_at <= DATE_SUB(NOW(), INTERVAL 15 MINUTE)`
      );

      for (const order of orders) {
        const isManual = await this.isOrderManuallyUpdated(order.id);
        if (isManual) {
          console.log(`⏭️ Order ${order.id} is manually managed, skipping`);
          continue;
        }
        
        console.log(`🔄 Auto-processing order ${order.id}: out_for_delivery → delivered`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        await this.updateOrderStatus(
          order.id, 
          'delivered', 
          'Automatically delivered',
          false
        );
      }
    } catch (error) {
      console.error('Error processing out for delivery orders:', error);
    }
  }

  async updateOrderStatus(orderId, status, notes, isManual = false, trackingNumber = null, carrier = null) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Get current order status
      const [[order]] = await connection.query(
        `SELECT status FROM pooja_orders WHERE id = ?`,
        [orderId]
      );

      if (!order) {
        console.log(`❌ Order ${orderId} not found`);
        await connection.rollback();
        return;
      }

      const oldStatus = order.status;

      // Update order status
      let updateQuery = `UPDATE pooja_orders SET status = ?, updated_at = NOW()`;
      const queryParams = [status];
      
      if (trackingNumber) {
        updateQuery += `, tracking_number = ?`;
        queryParams.push(trackingNumber);
      }
      
      if (carrier) {
        updateQuery += `, carrier = ?`;
        queryParams.push(carrier);
      }
      
      // Set manual update flag and timestamp if it's a manual update
      if (isManual) {
        updateQuery += `, is_manually_updated = TRUE, manually_updated_at = NOW()`;
      }
      
      // Update timestamp column based on status
      switch (status) {
        case 'confirmed':
          updateQuery += `, confirmed_at = NOW()`;
          break;
        case 'packed':
          updateQuery += `, packed_at = NOW()`;
          break;
        case 'ready_to_ship':
          updateQuery += `, ready_to_ship_at = NOW()`;
          break;
        case 'shipped':
          updateQuery += `, shipped_at = NOW()`;
          break;
        case 'out_for_delivery':
          updateQuery += `, out_for_delivery_at = NOW()`;
          break;
        case 'delivered':
          updateQuery += `, delivered_at = NOW()`;
          break;
        case 'cancelled':
          updateQuery += `, cancelled_at = NOW()`;
          break;
      }
      
      updateQuery += ` WHERE id = ?`;
      queryParams.push(orderId);
      
      await connection.query(updateQuery, queryParams);

      // Add to status history
      try {
        await connection.query(
          `INSERT INTO pooja_order_status_history 
           (order_id, status, notes, created_by, is_manual) 
           VALUES (?, ?, ?, ?, ?)`,
          [orderId, status, notes || `${isManual ? 'Manual' : 'Auto'}: ${oldStatus} to ${status}`, 1, isManual ? 1 : 0]
        );
      } catch (historyError) {
        // Fallback without is_manual column
        await connection.query(
          `INSERT INTO pooja_order_status_history 
           (order_id, status, notes, created_by) 
           VALUES (?, ?, ?, ?)`,
          [orderId, status, notes || `${isManual ? 'Manual' : 'Auto'}: ${oldStatus} to ${status}`, 1]
        );
      }

      await connection.commit();
      console.log(`✅ Order ${orderId}: ${oldStatus} → ${status} (${isManual ? 'Manual' : 'Auto'})`);

    } catch (error) {
      await connection.rollback();
      console.error('Error updating order status:', error);
    } finally {
      connection.release();
    }
  }

  // Add a method to reset manual flag (for admin use)
  async resetManualFlag(orderId) {
    try {
      await db.query(
        `UPDATE pooja_orders 
         SET is_manually_updated = FALSE, 
             manually_updated_at = NULL 
         WHERE id = ?`,
        [orderId]
      );
      console.log(`🔄 Manual flag reset for order ${orderId}`);
      return true;
    } catch (error) {
      console.error(`Error resetting manual flag for order ${orderId}:`, error);
      return false;
    }
  }
}

// Export singleton instance
const orderAutomation = new OrderAutomation();
export default orderAutomation;