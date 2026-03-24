import React, { useState, useEffect } from 'react'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FaShoppingCart, FaTrash, FaPlus, FaMinus, FaLock, 
  FaCheckCircle, FaArrowLeft, FaTruck, FaShieldAlt, FaUndo, FaTimes, FaStar, FaStarHalf 
} from 'react-icons/fa'

const stripePromise = loadStripe('pk_test_YOUR_PUBLISHABLE_KEY_HERE')

const products = [
  { id: 1, name: "Sony WH-1000XM4 Headphones", price: 349.99, originalPrice: 399.99, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400", rating: 4.8 },
  { id: 2, name: "Apple Watch Series 8", price: 399.99, originalPrice: 429.99, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400", rating: 4.9 },
  { id: 3, name: "Nike Air Max 270", price: 149.99, originalPrice: 169.99, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", rating: 4.7 },
  { id: 4, name: "Leather Backpack", price: 89.99, originalPrice: 129.99, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400", rating: 4.6 },
  { id: 5, name: "Hydro Flask Water Bottle", price: 39.99, originalPrice: 44.99, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400", rating: 4.9 },
  { id: 6, name: "Ray-Ban Sunglasses", price: 153.99, originalPrice: 179.99, image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400", rating: 4.8 }
]

function App() {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('stripeCart')
    return saved ? JSON.parse(saved) : []
  })
  const [currentPage, setCurrentPage] = useState('shop')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    localStorage.setItem('stripeCart', JSON.stringify(cart))
  }, [cart])

  const showNotification = (msg, type = 'success') => {
    setNotification({ message: msg, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        showNotification(`Added another ${product.name}`)
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      showNotification(`${product.name} added to cart`)
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id))
    showNotification('Item removed')
  }

  const updateQuantity = (id, qty) => {
    if (qty < 1) {
      removeFromCart(id)
      return
    }
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: qty } : item))
  }

  const getCartTotal = () => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const getCartCount = () => cart.reduce((sum, item) => sum + item.quantity, 0)
  const shipping = getCartTotal() > 100 ? 0 : 10
  const tax = getCartTotal() * 0.1
  const finalTotal = getCartTotal() + shipping + tax

  const renderStars = (rating) => {
    const stars = []
    for (let i = 0; i < Math.floor(rating); i++) stars.push(<FaStar key={i} className="text-yellow-400" />)
    if (rating % 1 !== 0) stars.push(<FaStarHalf key="half" className="text-yellow-400" />)
    return stars
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'} text-white`}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="bg-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-8">
              <h1 onClick={() => setCurrentPage('shop')} className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent cursor-pointer">
                ShopHub Pro
              </h1>
              {currentPage !== 'shop' && (
                <button onClick={() => setCurrentPage('shop')} className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
                  <FaArrowLeft /> Continue Shopping
                </button>
              )}
            </div>
            <button onClick={() => setCurrentPage('cart')} className="relative p-2 hover:bg-gray-100 rounded-lg">
              <FaShoppingCart className="text-2xl text-gray-700" />
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {currentPage === 'shop' && (
          <>
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mb-12 text-white">
              <h2 className="text-4xl font-bold mb-4">Summer Sale!</h2>
              <p className="text-xl mb-4">Up to 50% off on selected items</p>
              <div className="flex gap-2">
                <span className="bg-white/25 px-4 py-2 rounded-full">Free Shipping</span>
                <span className="bg-white/25 px-4 py-2 rounded-full">30-Day Returns</span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-white rounded-xl shadow-lg overflow-hidden"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover hover:scale-110 transition duration-300" />
                    {product.originalPrice && (
                      <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-lg text-sm font-bold">
                        -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold">{product.name}</h3>
                    <div className="flex items-center gap-1 mt-1">
                      {renderStars(product.rating)}
                      <span className="text-sm text-gray-500">({product.rating})</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div>
                        <span className="text-2xl font-bold text-blue-600">${product.price}</span>
                        {product.originalPrice && <span className="text-sm text-gray-400 line-through ml-2">${product.originalPrice}</span>}
                      </div>
                      <button onClick={() => addToCart(product)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {currentPage === 'cart' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Shopping Cart</h2>
            {cart.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-md">
                <FaShoppingCart className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Your cart is empty</p>
                <button onClick={() => setCurrentPage('shop')} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                  {cart.map((item, idx) => (
                    <div key={item.id} className={`flex p-4 ${idx !== cart.length - 1 ? 'border-b' : ''}`}>
                      <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-lg" />
                      <div className="flex-1 ml-4">
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-blue-600 font-bold">${item.price}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 bg-gray-200 rounded hover:bg-gray-300"><FaMinus size={12} /></button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 bg-gray-200 rounded hover:bg-gray-300"><FaPlus size={12} /></button>
                          <button onClick={() => removeFromCart(item.id)} className="ml-4 text-red-500 hover:text-red-700"><FaTrash /></button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 bg-white rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>${getCartTotal().toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping}`}</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">Tax (10%)</span><span>${tax.toFixed(2)}</span></div>
                    <div className="border-t pt-2 mt-2"><div className="flex justify-between font-bold text-lg"><span>Total</span><span className="text-blue-600">${finalTotal.toFixed(2)}</span></div></div>
                  </div>
                  <button onClick={() => setCurrentPage('checkout')} className="w-full mt-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:opacity-90">
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {currentPage === 'checkout' && (
          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-bold mb-6">Checkout</h2>
                <Elements stripe={stripePromise}>
                  <CheckoutForm total={finalTotal} onSuccess={() => {
                    setCart([])
                    localStorage.removeItem('stripeCart')
                    setCurrentPage('shop')
                    showNotification('Order placed successfully! 🎉')
                  }} />
                </Elements>
              </div>
            </div>
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
                <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.name} x {item.quantity}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm"><span>Subtotal</span><span>${getCartTotal().toFixed(2)}</span></div>
                  <div className="flex justify-between text-sm"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping}`}</span></div>
                  <div className="flex justify-between text-sm"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t"><span>Total</span><span className="text-blue-600">${finalTotal.toFixed(2)}</span></div>
                </div>
                <div className="mt-6 pt-6 border-t">
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2"><FaTruck /> Free shipping on orders over $100</div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2"><FaShieldAlt /> Secure payment</div>
                  <div className="flex items-center gap-2 text-sm text-gray-600"><FaUndo /> 30-day returns</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function CheckoutForm({ total, onSuccess }) {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', address: '', city: '', zipCode: '' })

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setProcessing(true)
    setError(null)
    setTimeout(() => {
      setProcessing(false)
      setSuccess(true)
      setTimeout(() => onSuccess(), 1500)
    }, 2000)
  }

  if (success) {
    return (
      <div className="text-center py-12">
        <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-green-600">Payment Successful!</h3>
        <p className="text-gray-600 mt-2">Thank you for your purchase.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div><label className="block text-sm font-medium mb-2">Full Name</label><input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600" placeholder="John Doe" /></div>
      <div><label className="block text-sm font-medium mb-2">Email Address</label><input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600" placeholder="john@example.com" /></div>
      <div><label className="block text-sm font-medium mb-2">Address</label><input type="text" name="address" required value={formData.address} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600" placeholder="123 Main St" /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-2">City</label><input type="text" name="city" required value={formData.city} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600" placeholder="Lahore" /></div>
        <div><label className="block text-sm font-medium mb-2">ZIP Code</label><input type="text" name="zipCode" required value={formData.zipCode} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600" placeholder="54000" /></div>
      </div>
      <div><label className="block text-sm font-medium mb-2">Card Details</label><div className="border border-gray-300 rounded-lg p-3"><CardElement options={{ style: { base: { fontSize: '16px', color: '#424770' } } }} /></div></div>
      {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
      <button type="submit" disabled={!stripe || processing} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
        {processing ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</> : <><FaLock /> Pay ${total.toFixed(2)}</>}
      </button>
      <p className="text-xs text-gray-500 text-center">Test Card: 4242 4242 4242 4242 | Any future date | Any CVC</p>
    </form>
  )
}

export default App