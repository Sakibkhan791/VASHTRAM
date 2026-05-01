import { supabase } from './supabase'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL

/**
 * Create a Razorpay order via Supabase Edge Function
 * @param {Object} params - Order parameters
 * @param {number} params.amount - Amount in INR (will be converted to paisa)
 * @param {Array} params.cart_items - Cart items
 * @param {Object} params.shipping_address - Shipping address
 * @param {Object} params.customer_details - Customer details (name, email, phone)
 */
export async function createOrder({ amount, cart_items, shipping_address, customer_details }) {
  try {
    // Get current session
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      throw new Error('User not authenticated')
    }

    // Convert amount to paisa (multiply by 100)
    const amountInPaisa = Math.round(amount * 100)

    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/create-order`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountInPaisa,
          cart_items,
          shipping_address,
          customer_details
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create order')
    }

    return {
      success: true,
      orderId: data.order_id,
      amount: data.amount,
      currency: data.currency,
      dbOrderId: data.db_order_id,
      keyId: data.key_id
    }
  } catch (error) {
    console.error('Error creating order:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * Verify Razorpay payment via Supabase Edge Function
 * @param {Object} params - Payment details
 * @param {string} params.razorpay_order_id
 * @param {string} params.razorpay_payment_id
 * @param {string} params.razorpay_signature
 * @param {string} params.payment_method
 */
export async function verifyPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  payment_method
}) {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      throw new Error('User not authenticated')
    }

    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/verify-payment`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          payment_method
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Payment verification failed')
    }

    return {
      success: data.success,
      message: data.message,
      orderId: data.order_id,
      status: data.status
    }
  } catch (error) {
    console.error('Error verifying payment:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * Get user's orders
 */
export async function getUserOrders() {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      throw new Error('User not authenticated')
    }

    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return {
      success: true,
      orders: data || []
    }
  } catch (error) {
    console.error('Error fetching orders:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * Get order details by ID
 */
export async function getOrderById(orderId) {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      throw new Error('User not authenticated')
    }

    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('id', orderId)
      .single()

    if (error) {
      throw error
    }

    return {
      success: true,
      order: data
    }
  } catch (error) {
    console.error('Error fetching order:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * Retry payment for a failed/pending order
 */
export async function retryPayment(orderId) {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      throw new Error('User not authenticated')
    }

    // Get the order details
    const { data: order, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', session.user.id)
      .single()

    if (error || !order) {
      throw new Error('Order not found')
    }

    if (order.status === 'paid') {
      throw new Error('Order is already paid')
    }

    // Create a new Razorpay order
    const result = await createOrder({
      amount: order.amount / 100, // Convert paisa to INR
      cart_items: order.cart_items,
      shipping_address: order.shipping_address,
      customer_details: {
        name: order.customer_name,
        email: order.customer_email,
        phone: order.customer_phone
      }
    })

    return result
  } catch (error) {
    console.error('Error retrying payment:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
