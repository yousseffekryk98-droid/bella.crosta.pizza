import { useMemo, useState } from 'react'
import './App.css'

type Category = 'classic' | 'signature' | 'white'
type MainPanel = 'customer' | 'track' | 'admin'
type AdminPanel = 'orders' | 'inventory' | 'pos' | 'settings' | 'financial'
type OrderStatus = 'pending' | 'prepping' | 'ready' | 'out' | 'done'
type OrderType = 'Delivery' | 'Dine-in'
type IngredientId = string
type PaymentStatus = 'pending' | 'accepted' | 'rejected'

interface Pizza {
  id: number
  name: string
  nameAr: string
  price: number
  category: Category
  ingredients: string
  badge: string
  stock: number
  maxStock: number
  components: Partial<Record<IngredientId, number>>
  packagingCost: number
  overheadCost: number
  image?: string
}

interface Ingredient {
  id: IngredientId
  name: string
  unit: string
  stock: number
  max: number
  warning: number
  purchaseUnitQty: number
  purchasePrice: number
}

interface CartItem {
  id: number
  name: string
  price: number
  qty: number
}

interface OrderItem {
  name: string
  qty: number
  price: number
}

interface Order {
  id: string
  items: OrderItem[]
  type: OrderType
  notes: string
  total: number
  status: OrderStatus
  paymentReference: string
  paymentStatus: PaymentStatus
  paymentMethod: 'Vodafone' | 'Instapay'
  customerPhone?: string
  customerAddress?: string
  customerPostalCode?: string
  customerMapsLink?: string
  time: Date
}

interface Settings {
  open: string
  close: string
  prep: string
  delivery: string
  aboutTitle: string
  aboutText: string
  toggles: {
    dineIn: boolean
    delivery: boolean
    takeaway: boolean
    online: boolean
    busyMode: boolean
    forceOutOfStock: boolean
  }
  payments: {
    vodafone: string
    instapay: string
  }
  social: {
    instagram: string
    facebook: string
    whatsapp: string
  }
}

interface PosRow {
  id: number
  value: string
  qty: number
}

interface DeliveryForm {
  phone: string
  address: string
  postalCode: string
  mapsLink: string
}

const BASE_MENU: Pizza[] = [
  {
    id: 1,
    name: 'Margherita Pizza',
    nameAr: 'مارغريتا بيتزا',
    price: 260,
    category: 'classic',
    ingredients:
      'Italian tomato sauce, Italian basil, premium Fiori di Latte mozzarella, extra virgin olive oil',
    badge: 'Classic',
    stock: 15,
    maxStock: 20,
    components: { dough: 1, mozzarella: 120, tomatoSauce: 80, basil: 5 },
    packagingCost: 12,
    overheadCost: 8,
  },
  {
    id: 2,
    name: 'La Rossetta',
    nameAr: 'لا روسيتّا',
    price: 300,
    category: 'signature',
    ingredients:
      'Italian tomato sauce, Italian basil, premium Fiori di Latte mozzarella, parmesan, pepperoni, extra virgin olive oil',
    badge: 'Bestseller',
    stock: 10,
    maxStock: 20,
    components: {
      dough: 1,
      mozzarella: 120,
      tomatoSauce: 80,
      basil: 5,
      parmesan: 30,
      pepperoni: 60,
    },
    packagingCost: 12,
    overheadCost: 10,
  },
  {
    id: 3,
    name: 'Bella Pizza',
    nameAr: 'بيلا بيتزا',
    price: 290,
    category: 'white',
    ingredients:
      'Cream sauce, Italian basil, premium Fiori di Latte mozzarella, smoked turkey, extra virgin olive oil',
    badge: 'Signature',
    stock: 8,
    maxStock: 20,
    components: { dough: 1, mozzarella: 100, creamSauce: 60, basil: 5, smokedTurkey: 80 },
    packagingCost: 12,
    overheadCost: 10,
  },
]

const BASE_INGREDIENTS: Ingredient[] = [
  { id: 'dough', name: 'Dough Balls', unit: 'balls', stock: 25, max: 40, warning: 10, purchaseUnitQty: 40, purchasePrice: 600 },
  { id: 'mozzarella', name: 'Fiori di Latte Mozzarella', unit: 'g', stock: 2200, max: 3000, warning: 500, purchaseUnitQty: 5000, purchasePrice: 1500 },
  { id: 'tomatoSauce', name: 'Italian Tomato Sauce', unit: 'ml', stock: 1200, max: 2000, warning: 400, purchaseUnitQty: 3000, purchasePrice: 450 },
  { id: 'creamSauce', name: 'Cream Sauce', unit: 'ml', stock: 600, max: 1000, warning: 200, purchaseUnitQty: 2000, purchasePrice: 400 },
  { id: 'basil', name: 'Italian Basil', unit: 'g', stock: 80, max: 150, warning: 30, purchaseUnitQty: 500, purchasePrice: 180 },
  { id: 'smokedTurkey', name: 'Smoked Turkey', unit: 'g', stock: 500, max: 1000, warning: 200, purchaseUnitQty: 2000, purchasePrice: 900 },
  { id: 'parmesan', name: 'Parmesan', unit: 'g', stock: 350, max: 600, warning: 100, purchaseUnitQty: 1000, purchasePrice: 550 },
  { id: 'pepperoni', name: 'Pepperoni', unit: 'g', stock: 450, max: 800, warning: 150, purchaseUnitQty: 1500, purchasePrice: 650 },
  { id: 'oliveOil', name: 'Extra Virgin Olive Oil', unit: 'ml', stock: 800, max: 1000, warning: 200, purchaseUnitQty: 1000, purchasePrice: 300 },
]

const STATUS_STEPS: Array<{ key: OrderStatus; label: string; desc: string; emoji: string }> = [
  { key: 'pending', label: 'Order Received', desc: 'Your order is confirmed and queued', emoji: '✓' },
  { key: 'prepping', label: 'Preparing', desc: 'Our chefs are crafting your pizza', emoji: '👨‍🍳' },
  { key: 'ready', label: 'Ready!', desc: 'Your pizza is hot and ready to go', emoji: '🍕' },
  { key: 'out', label: 'Out for Delivery', desc: 'On the way to you!', emoji: '🛵' },
  { key: 'done', label: 'Delivered', desc: 'Enjoy your meal! Buon appetito!', emoji: '🎉' },
]

const STATUS_ORDER: OrderStatus[] = ['pending', 'prepping', 'ready', 'out', 'done']

const ADMIN_SECTIONS: Array<{ key: AdminPanel; icon: string; label: string; hint: string }> = [
  { key: 'orders', icon: '📋', label: 'Orders', hint: 'Manage status and payments' },
  { key: 'inventory', icon: '📦', label: 'Inventory', hint: 'Track and edit stock' },
  { key: 'pos', icon: '🖨', label: 'POS / Receipt', hint: 'Offline walk-in orders' },
  { key: 'settings', icon: '⚙', label: 'Settings', hint: 'Store and about configuration' },
  { key: 'financial', icon: '📈', label: 'Financial Insights', hint: 'COGS, profit and margins' },
]

const getDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const generateOrderId = (date: Date, seq: number) => {
  const monthLetters = 'ABCDEFGHIJKL'
  const month = monthLetters[date.getMonth()]
  const day = date.getDate()
  return `${month}${day}${String(seq).padStart(3, '0')}`
}

const isValidGoogleMapsLink = (link: string) => {
  if (!link.trim()) return true
  try {
    const parsed = new URL(link)
    if (parsed.protocol !== 'https:') return false
    const host = parsed.hostname.toLowerCase()
    const isGoogleMapsHost =
      host === 'maps.app.goo.gl' ||
      host === 'google.com' ||
      host === 'www.google.com' ||
      host === 'maps.google.com'
    const hasMapsPath = parsed.pathname.includes('/maps') || host === 'maps.app.goo.gl'
    return isGoogleMapsHost && hasMapsPath
  } catch {
    return false
  }
}

function App() {
  const now = new Date()

  const [mainPanel, setMainPanel] = useState<MainPanel>('customer')
  const [adminPanel, setAdminPanel] = useState<AdminPanel>('orders')
  const [customerView, setCustomerView] = useState<'menu' | 'confirm'>('menu')
  const [currentFilter, setCurrentFilter] = useState<'all' | Category>('all')
  const [menu, setMenu] = useState<Pizza[]>(BASE_MENU)
  const [ingredients, setIngredients] = useState<Ingredient[]>(BASE_INGREDIENTS)
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [orderNotes, setOrderNotes] = useState('')
  const [deliveryForm, setDeliveryForm] = useState<DeliveryForm>({
    phone: '',
    address: '',
    postalCode: '',
    mapsLink: '',
  })
  const [paymentReference, setPaymentReference] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'Vodafone' | 'Instapay'>('Vodafone')
  const [selectedOrderType, setSelectedOrderType] = useState<OrderType>('Delivery')
  const [orderSearch, setOrderSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all')
  const [showLowStockOnly, setShowLowStockOnly] = useState(false)
  const [toast, setToast] = useState('')
  const [trackInput, setTrackInput] = useState('')
  const [trackedOrderId, setTrackedOrderId] = useState('')
  const [lastConfirmedOrderId, setLastConfirmedOrderId] = useState('')
  const [counterState, setCounterState] = useState({ dateKey: getDateKey(now), seq: 4 })
  const [orders, setOrders] = useState<Order[]>([
    {
      id: generateOrderId(now, 1),
      items: [{ name: 'Margherita Pizza', qty: 2, price: 260 }],
      type: 'Delivery',
      notes: 'Extra crispy please',
      total: 520,
      status: 'prepping',
      paymentMethod: 'Vodafone',
      paymentReference: 'VF-1001',
      paymentStatus: 'accepted',
      customerPhone: '01000000001',
      customerAddress: 'Nasr City',
      customerPostalCode: '11765',
      time: now,
    },
    {
      id: generateOrderId(now, 2),
      items: [
        { name: 'La Rossetta', qty: 1, price: 300 },
        { name: 'Bella Pizza', qty: 1, price: 290 },
      ],
      type: 'Dine-in',
      notes: 'Table 3',
      total: 590,
      status: 'pending',
      paymentMethod: 'Instapay',
      paymentReference: 'INSTA-430',
      paymentStatus: 'pending',
      time: now,
    },
    {
      id: generateOrderId(now, 3),
      items: [{ name: 'Bella Pizza', qty: 2, price: 290 }],
      type: 'Delivery',
      notes: '',
      total: 580,
      status: 'ready',
      paymentMethod: 'Vodafone',
      paymentReference: 'VF-992',
      paymentStatus: 'accepted',
      customerPhone: '01000000002',
      customerAddress: 'Heliopolis',
      customerPostalCode: '11341',
      time: now,
    },
  ])

  const [settings, setSettings] = useState<Settings>({
    open: '12:00',
    close: '23:00',
    prep: '20–30 minutes',
    delivery: '45–60 minutes',
    aboutTitle: 'About Bella Crosta',
    aboutText: 'French Passion, Egyptian Heart, Italian Crust. Fresh ingredients, handcrafted pizzas, and warm hospitality every day.',
    toggles: {
      dineIn: true,
      delivery: true,
      takeaway: true,
      online: true,
      busyMode: false,
      forceOutOfStock: false,
    },
    payments: {
      vodafone: 'https://wa.me/201031252519',
      instapay: 'https://wa.me/201031252519',
    },
    social: {
      instagram: 'https://instagram.com/bella.crosta.pizza',
      facebook: '',
      whatsapp: 'https://wa.me/201031252519',
    },
  })

  const [posRows, setPosRows] = useState<PosRow[]>([{ id: 1, value: '', qty: 1 }])
  const [posCustomerName, setPosCustomerName] = useState('')
  const [posNotes, setPosNotes] = useState('')
  const [wasteFactor, setWasteFactor] = useState(5)
  const [diningCapacity, setDiningCapacity] = useState({ tables: 12, seats: 48 })
  const [newIngredient, setNewIngredient] = useState({
    name: '',
    unit: 'g',
    stock: '',
    max: '',
    warning: '',
    purchaseQty: '',
    purchasePrice: '',
  })
  const [newMenuItem, setNewMenuItem] = useState({
    name: '',
    nameAr: '',
    category: 'classic' as Category,
    price: '',
    description: '',
    badge: 'New',
    stock: '',
    image: '',
  })
  const [editingPizzaImage, setEditingPizzaImage] = useState<number | null>(null)
  const [editingImagePreview, setEditingImagePreview] = useState('')

  const filteredMenu = useMemo(
    () => (currentFilter === 'all' ? menu : menu.filter((item) => item.category === currentFilter)),
    [currentFilter, menu],
  )

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart])
  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.qty * item.price, 0), [cart])

  const trackedOrder = useMemo(
    () => orders.find((order) => order.id === trackedOrderId.toUpperCase()),
    [orders, trackedOrderId],
  )

  const getNextOrderId = () => {
    const current = new Date()
    const key = getDateKey(current)
    let sequence = 1
    setCounterState((previous) => {
      if (previous.dateKey === key) {
        sequence = previous.seq
        return { dateKey: key, seq: previous.seq + 1 }
      }
      sequence = 1
      return { dateKey: key, seq: 2 }
    })
    return generateOrderId(current, sequence)
  }

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2500)
  }

  const orderingBlockedReason = !settings.toggles.online
    ? 'Store is currently offline.'
    : settings.toggles.busyMode
      ? 'Busy mode is active. Ordering is temporarily paused.'
      : settings.toggles.forceOutOfStock
        ? 'Out-of-stock mode is active. Ordering is temporarily disabled.'
        : ''
  const isOrderingBlocked = Boolean(orderingBlockedReason)

  const addToCart = (pizzaId: number) => {
    if (isOrderingBlocked) {
      showToast(orderingBlockedReason)
      return
    }
    const pizza = menu.find((item) => item.id === pizzaId)
    if (!pizza || pizza.stock <= 0) return

    setCart((previous) => {
      const existing = previous.find((item) => item.id === pizzaId)
      if (existing) {
        return previous.map((item) =>
          item.id === pizzaId ? { ...item, qty: item.qty + 1 } : item,
        )
      }
      return [...previous, { id: pizza.id, name: pizza.name, price: pizza.price, qty: 1 }]
    })
    showToast(`${pizza.name} added to cart! 🍕`)
  }

  const changeQty = (id: number, delta: number) => {
    setCart((previous) =>
      previous
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    )
  }

  const placeOrder = () => {
    if (isOrderingBlocked) {
      showToast(orderingBlockedReason)
      return
    }
    if (!cart.length) return

    if (!paymentReference.trim()) {
      showToast('Please add your payment reference code')
      return
    }

    if (selectedOrderType === 'Delivery') {
      if (!deliveryForm.phone.trim() || !deliveryForm.address.trim() || !deliveryForm.postalCode.trim()) {
        showToast('Delivery requires phone, address, and postal code')
        return
      }
      if (!isValidGoogleMapsLink(deliveryForm.mapsLink)) {
        showToast('Please enter a valid Google Maps https link')
        return
      }
    }

    const newOrderId = getNextOrderId()
    const newOrder: Order = {
      id: newOrderId,
      items: cart.map((item) => ({ name: item.name, qty: item.qty, price: item.price })),
      type: selectedOrderType,
      notes: orderNotes,
      total: cartTotal,
      status: 'pending',
      paymentReference: paymentReference.trim(),
      paymentMethod,
      paymentStatus: 'pending',
      customerPhone: selectedOrderType === 'Delivery' ? deliveryForm.phone.trim() : undefined,
      customerAddress: selectedOrderType === 'Delivery' ? deliveryForm.address.trim() : undefined,
      customerPostalCode: selectedOrderType === 'Delivery' ? deliveryForm.postalCode.trim() : undefined,
      customerMapsLink:
        selectedOrderType === 'Delivery' && deliveryForm.mapsLink.trim()
          ? deliveryForm.mapsLink.trim()
          : undefined,
      time: new Date(),
    }

    const usage: Partial<Record<IngredientId, number>> = {}
    cart.forEach((cartItem) => {
      const pizza = menu.find((item) => item.id === cartItem.id)
      if (!pizza) return
      Object.entries(pizza.components).forEach(([key, amount]) => {
        const ingredientId = key as IngredientId
        usage[ingredientId] = (usage[ingredientId] ?? 0) + (amount ?? 0) * cartItem.qty
      })
    })

    setOrders((previous) => [newOrder, ...previous])
    setMenu((previous) =>
      previous.map((pizza) => {
        const cartItem = cart.find((item) => item.id === pizza.id)
        if (!cartItem) return pizza
        return { ...pizza, stock: Math.max(0, pizza.stock - cartItem.qty) }
      }),
    )
    setIngredients((previous) =>
      previous.map((ingredient) => ({
        ...ingredient,
        stock: Math.max(0, ingredient.stock - (usage[ingredient.id] ?? 0)),
      })),
    )

    setCart([])
    setCartOpen(false)
    setOrderNotes('')
    setPaymentReference('')
    setDeliveryForm({ phone: '', address: '', postalCode: '', mapsLink: '' })
    setLastConfirmedOrderId(newOrderId)
    setCustomerView('confirm')
  }

  const trackOrder = () => {
    const value = trackInput.trim().toUpperCase()
    const exists = orders.some((order) => order.id === value)
    if (!exists) {
      setTrackedOrderId('')
      showToast('Order not found. Check your ID.')
      return
    }
    setTrackedOrderId(value)
  }

  const showTrackerFromConfirm = () => {
    if (!lastConfirmedOrderId) return
    setMainPanel('track')
    setTrackInput(lastConfirmedOrderId)
    setTrackedOrderId(lastConfirmedOrderId)
  }

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders((previous) =>
      previous.map((order) => (order.id === id ? { ...order, status } : order)),
    )
    showToast(`Order ${id} → ${status}`)
  }

  const updateOrderPaymentStatus = (id: string, paymentStatus: PaymentStatus) => {
    setOrders((previous) =>
      previous.map((order) => (order.id === id ? { ...order, paymentStatus } : order)),
    )
    showToast(`Payment ${paymentStatus} for ${id}`)
  }

  const deleteOrder = (id: string) => {
    setOrders((previous) => previous.filter((order) => order.id !== id))
    showToast('Order removed')
  }

  const refillIngredient = (ingredientId: IngredientId, amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return
    setIngredients((previous) =>
      previous.map((item) =>
        item.id === ingredientId ? { ...item, stock: Math.min(item.max, item.stock + amount) } : item,
      ),
    )
    const ingredient = ingredients.find((item) => item.id === ingredientId)
    if (ingredient) showToast(`${ingredient.name} restocked!`)
  }

  const updateIngredient = (
    ingredientId: IngredientId,
    field: keyof Ingredient,
    value: string | number,
  ) => {
    setIngredients((previous) =>
      previous.map((item) => {
        if (item.id !== ingredientId) return item
        if (field === 'name' || field === 'unit' || field === 'id') {
          return { ...item, [field]: String(value) }
        }
        return { ...item, [field]: Number(value) }
      }),
    )
  }

  const deleteIngredient = (ingredientId: IngredientId) => {
    const ingredient = ingredients.find((item) => item.id === ingredientId)
    if (!ingredient) return

    const confirmed = window.confirm(`Delete ingredient "${ingredient.name}"?`)
    if (!confirmed) return

    setIngredients((previous) => previous.filter((item) => item.id !== ingredientId))
    setMenu((previous) =>
      previous.map((pizza) => {
        const { [ingredientId]: _removed, ...remainingComponents } = pizza.components
        return { ...pizza, components: remainingComponents }
      }),
    )
    showToast(`${ingredient.name} deleted`)
  }

  const addIngredient = () => {
    const name = newIngredient.name.trim()
    if (!name) {
      showToast('Please enter an ingredient name')
      return
    }

    const stock = Math.max(0, Number.parseFloat(newIngredient.stock || '0'))
    const max = Math.max(stock || 1, Number.parseFloat(newIngredient.max || '0') || 1)
    const warning = Math.max(0, Number.parseFloat(newIngredient.warning || '0'))
    const purchaseUnitQty = Math.max(1, Number.parseFloat(newIngredient.purchaseQty || '0') || max)
    const purchasePrice = Math.max(0, Number.parseFloat(newIngredient.purchasePrice || '0'))
    const id = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now()}`

    setIngredients((previous) => [
      ...previous,
      {
        id,
        name,
        unit: newIngredient.unit.trim() || 'g',
        stock,
        max,
        warning,
        purchaseUnitQty,
        purchasePrice,
      },
    ])
    setNewIngredient({
      name: '',
      unit: 'g',
      stock: '',
      max: '',
      warning: '',
      purchaseQty: '',
      purchasePrice: '',
    })
    showToast(`${name} added to inventory`)
  }

  const updatePizzaDescription = (pizzaId: number, description: string) => {
    setMenu((previous) =>
      previous.map((pizza) =>
        pizza.id === pizzaId ? { ...pizza, ingredients: description } : pizza,
      ),
    )
  }

  const addMenuItem = () => {
    const name = newMenuItem.name.trim()
    const description = newMenuItem.description.trim()
    const price = Number.parseFloat(newMenuItem.price || '0')
    const stock = Math.max(0, Number.parseInt(newMenuItem.stock || '0', 10))

    if (!name) {
      showToast('Please enter item name')
      return
    }
    if (!description) {
      showToast('Please enter item description')
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      showToast('Please enter valid price')
      return
    }

    const nextId = menu.length ? Math.max(...menu.map((item) => item.id)) + 1 : 1
    setMenu((previous) => [
      ...previous,
      {
        id: nextId,
        name,
        nameAr: newMenuItem.nameAr.trim(),
        price,
        category: newMenuItem.category,
        ingredients: description,
        badge: newMenuItem.badge.trim() || 'New',
        stock,
        maxStock: Math.max(stock, 20),
        components: {},
        packagingCost: 12,
        overheadCost: 8,
        image: newMenuItem.image,
      },
    ])

    setNewMenuItem({
      name: '',
      nameAr: '',
      category: 'classic',
      price: '',
      description: '',
      badge: 'New',
      stock: '',
      image: '',
    })
    showToast(`${name} added to menu`)
  }

  const deleteMenuItem = (pizzaId: number) => {
    const target = menu.find((item) => item.id === pizzaId)
    if (!target) return
    const confirmed = window.confirm(`Delete menu item "${target.name}"?`)
    if (!confirmed) return
    setMenu((previous) => previous.filter((item) => item.id !== pizzaId))
    setCart((previous) => previous.filter((item) => item.id !== pizzaId))
    showToast(`${target.name} deleted from menu`)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const imageData = event.target?.result as string
      if (isEdit && editingPizzaImage !== null) {
        setMenu((previous) =>
          previous.map((pizza) =>
            pizza.id === editingPizzaImage ? { ...pizza, image: imageData } : pizza,
          ),
        )
        setEditingImagePreview('')
        setEditingPizzaImage(null)
        showToast('Image updated successfully')
      } else {
        setNewMenuItem((previous) => ({ ...previous, image: imageData }))
        showToast('Image added to new item')
      }
    }
    reader.readAsDataURL(file)
  }

  const startEditImage = (pizzaId: number) => {
    const pizza = menu.find((item) => item.id === pizzaId)
    if (pizza?.image) {
      setEditingImagePreview(pizza.image)
    }
    setEditingPizzaImage(pizzaId)
  }

  const cancelEditImage = () => {
    setEditingPizzaImage(null)
    setEditingImagePreview('')
  }

  const updatePizzaField = (
    pizzaId: number,
    field: 'price' | 'packagingCost' | 'overheadCost',
    value: number,
  ) => {
    setMenu((previous) =>
      previous.map((pizza) => (pizza.id === pizzaId ? { ...pizza, [field]: Math.max(0, value) } : pizza)),
    )
  }

  const updateRecipeQuantity = (pizzaId: number, ingredientId: IngredientId, quantity: number) => {
    setMenu((previous) =>
      previous.map((pizza) => {
        if (pizza.id !== pizzaId) return pizza
        return {
          ...pizza,
          components: { ...pizza.components, [ingredientId]: Math.max(0, quantity) },
        }
      }),
    )
  }

  const addPosRow = () => {
    setPosRows((previous) => [...previous, { id: Date.now(), value: '', qty: 1 }])
  }

  const updatePosRow = (rowId: number, field: 'value' | 'qty', value: string | number) => {
    setPosRows((previous) =>
      previous.map((row) => (row.id === rowId ? { ...row, [field]: value } : row)),
    )
  }

  const removePosRow = (rowId: number) => {
    setPosRows((previous) => previous.filter((row) => row.id !== rowId))
  }

  const receiptData = useMemo(() => {
    const items = posRows
      .filter((row) => row.value)
      .map((row) => {
        const [name, priceText] = row.value.split('|')
        const price = Number(priceText)
        return { name, qty: row.qty, subtotal: row.qty * price }
      })
    const total = items.reduce((sum, item) => sum + item.subtotal, 0)
    const orderId = generateOrderId(new Date(), counterState.seq)
    const date = new Date().toLocaleDateString('en-EG')
    const time = new Date().toLocaleTimeString('en-EG', { hour: '2-digit', minute: '2-digit' })
    return { items, total, orderId, date, time }
  }, [counterState.seq, posRows])

  const printReceipt = () => {
    const html = document.getElementById('pos-receipt')?.innerHTML
    if (!html) return
    const popup = window.open('', '_blank')
    if (!popup) return
    popup.document.write(`<html><head><title>Bella Crosta Receipt</title><style>
      body{font-family:'Courier New',monospace;max-width:320px;margin:20px auto;padding:20px;font-size:13px}
      .r{display:flex;justify-content:space-between;padding:3px 0}
      .brand{text-align:center;font-size:18px;font-weight:bold;margin-bottom:4px}
      .sub{text-align:center;font-size:10px;letter-spacing:1px;margin-bottom:12px}
      hr{border:none;border-top:1px dashed #ccc;margin:10px 0}
      .total{font-weight:bold;font-size:15px;border-top:2px solid black;padding-top:8px;margin-top:8px}
      .footer{text-align:center;font-size:10px;margin-top:12px}
    </style></head><body>${html
      .replace(/class="receipt-brand"/g, 'class="brand"')
      .replace(/class="receipt-sub"/g, 'class="sub"')
      .replace(/class="receipt-row/g, 'class="r')
      .replace(/class="receipt-divider"/g, '')}</body></html>`)
    popup.document.close()
    popup.print()
  }

  const finalizePosOrderAndPrint = () => {
    const selectedRows = posRows.filter((row) => row.value)
    if (!selectedRows.length) {
      showToast('Add at least one item before printing')
      return
    }

    const orderId = getNextOrderId()
    const items: OrderItem[] = selectedRows.map((row) => {
      const [name, priceText] = row.value.split('|')
      return { name, qty: row.qty, price: Number(priceText) }
    })
    const total = items.reduce((sum, item) => sum + item.qty * item.price, 0)

    const usage: Record<string, number> = {}
    selectedRows.forEach((row) => {
      const [name] = row.value.split('|')
      const pizza = menu.find((item) => item.name === name)
      if (!pizza) return
      Object.entries(pizza.components).forEach(([ingredientId, amount]) => {
        usage[ingredientId] = (usage[ingredientId] ?? 0) + (amount ?? 0) * row.qty
      })
    })

    setIngredients((previous) =>
      previous.map((ingredient) => ({
        ...ingredient,
        stock: Math.max(0, ingredient.stock - (usage[ingredient.id] ?? 0)),
      })),
    )

    setMenu((previous) =>
      previous.map((pizza) => {
        const selected = selectedRows.find((row) => row.value.startsWith(`${pizza.name}|`))
        if (!selected) return pizza
        return { ...pizza, stock: Math.max(0, pizza.stock - selected.qty) }
      }),
    )

    setOrders((previous) => [
      {
        id: orderId,
        items,
        type: 'Dine-in',
        notes: posNotes,
        total,
        status: 'done',
        paymentReference: `POS-${orderId}`,
        paymentStatus: 'accepted',
        paymentMethod: 'Vodafone',
        time: new Date(),
      },
      ...previous,
    ])

    printReceipt()
    setPosRows([{ id: Date.now(), value: '', qty: 1 }])
    setPosCustomerName('')
    setPosNotes('')
    showToast('POS order added and inventory deducted')
  }

  const orderCounts = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      pending: 0,
      prepping: 0,
      ready: 0,
      out: 0,
      done: 0,
    }
    let revenue = 0
    orders.forEach((order) => {
      counts[order.status] += 1
      if (order.status === 'done') revenue += order.total
    })
    return { counts, revenue }
  }, [orders])

  const ingredientCostMap = useMemo(() => {
    const map: Record<string, number> = {}
    ingredients.forEach((ingredient) => {
      map[ingredient.id] = ingredient.purchaseUnitQty > 0 ? ingredient.purchasePrice / ingredient.purchaseUnitQty : 0
    })
    return map
  }, [ingredients])

  const financialRows = useMemo(() => {
    return menu.map((pizza) => {
      const ingredientCost = Object.entries(pizza.components).reduce((sum, [ingredientId, qty]) => {
        const costPerUnit = ingredientCostMap[ingredientId] ?? 0
        return sum + costPerUnit * (qty ?? 0)
      }, 0)
      const costWithWaste = ingredientCost * (1 + wasteFactor / 100)
      const totalCost = costWithWaste + pizza.packagingCost + pizza.overheadCost
      const profit = pizza.price - totalCost
      const margin = pizza.price > 0 ? (profit / pizza.price) * 100 : 0
      return { pizza, ingredientCost, totalCost, profit, margin }
    })
  }, [ingredientCostMap, menu, wasteFactor])

  const filteredOrders = useMemo(() => {
    const needle = orderSearch.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter
      if (!matchesStatus) return false
      if (!needle) return true

      const haystack = [
        order.id,
        order.type,
        order.notes,
        order.paymentReference,
        order.customerPhone,
        order.customerAddress,
        ...order.items.map((item) => item.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(needle)
    })
  }, [orderSearch, orderStatusFilter, orders])

  const filteredIngredients = useMemo(() => {
    if (!showLowStockOnly) return ingredients
    return ingredients.filter((ingredient) => ingredient.stock <= ingredient.warning)
  }, [ingredients, showLowStockOnly])

  const lowStockCount = useMemo(
    () => ingredients.filter((ingredient) => ingredient.stock <= ingredient.warning).length,
    [ingredients],
  )

  return (
    <>
      <nav>
        <div className="nav-brand">
          Bella <span>Crosta</span>
        </div>
        <div className="nav-tabs">
          {(['customer', 'track', 'admin'] as MainPanel[]).map((panel, index) => (
            <button
              key={panel}
              className={`nav-tab ${mainPanel === panel ? 'active' : ''}`}
              onClick={() => setMainPanel(panel)}
            >
              {index === 0 ? 'Menu' : index === 1 ? 'Track Order' : 'Admin ⚙'}
            </button>
          ))}
        </div>
        <button
          className="cart-btn"
          onClick={() => setCartOpen(true)}
          disabled={isOrderingBlocked}
          title={isOrderingBlocked ? orderingBlockedReason : 'Open cart'}
        >
          🛒 Cart
          <span className="cart-count">{cartCount}</span>
        </button>
      </nav>

      {mainPanel === 'customer' && (
        <div className="panel active">
          {customerView === 'menu' ? (
            <>
              <div className="hero">
                <div className="hero-tagline">French Passion · Egyptian Heart · Italian Crust</div>
                <h1>
                  Bella <em>Crosta</em>
                </h1>
                <div className="hero-sub">Authentic Neapolitan Pizzas — Handcrafted Daily</div>
                <a href="tel:+201031252519" className="hero-phone">
                  📞 +20 103 125 2519
                </a>
              </div>

              <div className="categories">
                <button
                  className={`cat-pill ${currentFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setCurrentFilter('all')}
                >
                  All Pizzas
                </button>
                <button
                  className={`cat-pill ${currentFilter === 'classic' ? 'active' : ''}`}
                  onClick={() => setCurrentFilter('classic')}
                >
                  🍅 Classic
                </button>
                <button
                  className={`cat-pill ${currentFilter === 'signature' ? 'active' : ''}`}
                  onClick={() => setCurrentFilter('signature')}
                >
                  ⭐ Signature
                </button>
                <button
                  className={`cat-pill ${currentFilter === 'white' ? 'active' : ''}`}
                  onClick={() => setCurrentFilter('white')}
                >
                  🧀 White Sauce
                </button>
              </div>

              <div className="menu-section">
                <div className="section-title">🍕 Our Pizzas</div>
                {isOrderingBlocked && (
                  <div className="order-block-banner">{orderingBlockedReason}</div>
                )}
                <div className="menu-grid">
                  {filteredMenu.map((pizza) => (
                    <div key={pizza.id} className={`pizza-card ${pizza.stock === 0 ? 'out-of-stock' : ''}`}>
                      <div className="pizza-image-shell">
                        {pizza.image ? (
                          <img src={pizza.image} alt={pizza.name} className="pizza-img" />
                        ) : (
                          <div className="pizza-img-placeholder">
                            <span className="pizza-icon">🍕</span>
                          </div>
                        )}
                        <span className="pizza-badge">{pizza.badge}</span>
                        {pizza.stock > 0 && pizza.stock < 5 && !isOrderingBlocked && (
                          <span className="stock-alert">Only {pizza.stock} left!</span>
                        )}
                        {(pizza.stock === 0 || settings.toggles.forceOutOfStock) && (
                          <span className="stock-alert sold">SOLD OUT</span>
                        )}
                        {settings.toggles.busyMode && (
                          <span className="stock-alert sold">BUSY MODE</span>
                        )}
                        {!settings.toggles.online && (
                          <span className="stock-alert sold">STORE CLOSED</span>
                        )}
                      </div>
                      <div className="pizza-info">
                        <div className="pizza-name">{pizza.name}</div>
                        <div className="pizza-name-ar">{pizza.nameAr}</div>
                        <div className="pizza-ingredients">{pizza.ingredients}</div>
                        <div className="pizza-footer">
                          <div className="pizza-price">
                            {pizza.price} <span>EGP</span>
                          </div>
                          {pizza.stock > 0 && !isOrderingBlocked && !settings.toggles.forceOutOfStock ? (
                            <button className="add-btn" onClick={() => addToCart(pizza.id)}>
                              + Add
                            </button>
                          ) : (
                            <span className="stock-badge">
                              {settings.toggles.busyMode
                                ? 'Busy'
                                : !settings.toggles.online
                                  ? 'Closed'
                                  : 'Sold Out'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="order-confirm">
              <div className="confirm-icon">✓</div>
              <p className="confirm-caption">Your Order ID</p>
              <div className="confirm-order-id">{lastConfirmedOrderId}</div>
              <p className="confirm-subtitle">
                We&apos;ve received your order! It&apos;s being prepared with love.
              </p>
              <button className="track-btn" onClick={showTrackerFromConfirm}>
                Track My Order →
              </button>
            </div>
          )}

          <footer className="site-footer">
            <a
              href={settings.social.whatsapp || '#'}
              target="_blank"
              rel="noreferrer"
              className="social-icon"
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <WhatsAppIcon />
            </a>
            {settings.social.instagram && (
              <a
                href={settings.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="social-icon"
                aria-label="Instagram"
                title="Instagram"
              >
                <InstagramIcon />
              </a>
            )}
          </footer>

          <section className="about-section">
            <h3>{settings.aboutTitle}</h3>
            <p>{settings.aboutText}</p>
          </section>
        </div>
      )}

      {mainPanel === 'track' && (
        <div className="panel active">
          <div className="tracker-section">
            <div className="track-search">
              <input
                className="form-input"
                value={trackInput}
                onChange={(event) => setTrackInput(event.target.value)}
                placeholder="Enter your Order ID (e.g. C26001)"
              />
              <button className="save-btn full" onClick={trackOrder}>
                Track Order
              </button>
            </div>

            {trackedOrder && (
              <div>
                <div className="tracker-header">
                  <div className="tracker-order-num">Order Number</div>
                  <div className="tracker-order-id">{trackedOrder.id}</div>
                  <div className="tracker-summary">
                    {trackedOrder.items.map((item) => `${item.qty}x ${item.name}`).join(', ')}
                  </div>
                  <div className="tracker-total">{trackedOrder.total} EGP · {trackedOrder.type}</div>
                </div>

                <div className="tracker-steps">
                  {STATUS_STEPS.filter(
                    (step) => !(trackedOrder.type === 'Dine-in' && step.key === 'out'),
                  ).map((step) => {
                    const currentIdx = STATUS_ORDER.indexOf(trackedOrder.status)
                    const stepIdx = STATUS_ORDER.indexOf(step.key)
                    const done = stepIdx < currentIdx
                    const active = stepIdx === currentIdx
                    return (
                      <div
                        key={step.key}
                        className={`tracker-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}
                      >
                        <div className="step-dot">{done ? '✓' : step.emoji}</div>
                        <div className="step-info">
                          <div className="step-label">{step.label}</div>
                          <div className="step-desc">{step.desc}</div>
                          {active && <div className="step-time">⏱ In progress...</div>}
                          {done && <div className="step-time done-time">✓ Completed</div>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {mainPanel === 'admin' && (
        <div className="panel active">
          <div className="admin-layout">
            <div className="admin-sidebar">
              <div className="admin-sidebar-title">Dashboard</div>
              {ADMIN_SECTIONS.map((section) => (
                <button
                  key={section.key}
                  className={`sidebar-item ${adminPanel === section.key ? 'active' : ''}`}
                  onClick={() => setAdminPanel(section.key)}
                >
                  <span className="sidebar-main">
                    {section.icon} {section.label}
                  </span>
                  <span className="sidebar-hint">{section.hint}</span>
                </button>
              ))}

            </div>

            <div className="admin-content">
              {adminPanel === 'orders' && (
                <>
                  <div className="admin-h1">Live Orders</div>
                  <div className="admin-subtitle">
                    Real-time order management — update statuses as orders progress
                  </div>
                  <div className="stats-grid">
                    <div className="stat-card"><div className="stat-label">Total Orders</div><div className="stat-value">{orders.length}</div></div>
                    <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value gold">{orderCounts.counts.pending}</div></div>
                    <div className="stat-card"><div className="stat-label">Prepping</div><div className="stat-value blue">{orderCounts.counts.prepping}</div></div>
                    <div className="stat-card"><div className="stat-label">Ready</div><div className="stat-value green">{orderCounts.counts.ready}</div></div>
                    <div className="stat-card"><div className="stat-label">Revenue</div><div className="stat-value red">{orderCounts.revenue} EGP</div></div>
                  </div>

                  <div className="admin-tools-bar">
                    <input
                      className="form-input"
                      placeholder="Search by order ID, item, notes, phone, address..."
                      value={orderSearch}
                      onChange={(event) => setOrderSearch(event.target.value)}
                    />
                    <select
                      className="status-select"
                      value={orderStatusFilter}
                      onChange={(event) => setOrderStatusFilter(event.target.value as 'all' | OrderStatus)}
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="prepping">Prepping</option>
                      <option value="ready">Ready</option>
                      <option value="out">Out</option>
                      <option value="done">Done</option>
                    </select>
                    <button className="action-btn" onClick={() => { setOrderSearch(''); setOrderStatusFilter('all') }}>
                      Reset
                    </button>
                  </div>

                  <div className="orders-table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Items</th>
                          <th>Type</th>
                          <th>Contact / Address</th>
                          <th>Total</th>
                          <th>Payment Ref</th>
                          <th>Payment</th>
                          <th>Notes</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((order) => (
                          <tr key={order.id}>
                            <td>
                              <strong className="order-id">{order.id}</strong>
                            </td>
                            <td>{order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</td>
                            <td>{order.type}</td>
                            <td className="order-notes-cell">
                              {order.type === 'Delivery' ? (
                                <>
                                  <div>{order.customerPhone || '—'}</div>
                                  <div>{order.customerAddress || '—'}</div>
                                  <div>Postal: {order.customerPostalCode || '—'}</div>
                                  {order.customerMapsLink && (
                                    <a href={order.customerMapsLink} target="_blank" rel="noreferrer">
                                      Maps Link
                                    </a>
                                  )}
                                </>
                              ) : (
                                'Dine-in'
                              )}
                            </td>
                            <td><strong>{order.total} EGP</strong></td>
                            <td>{order.paymentReference || '—'}</td>
                            <td>
                              <div className={`payment-badge payment-${order.paymentStatus}`}>
                                {order.paymentStatus}
                              </div>
                              <div className="payment-actions">
                                <button
                                  className="action-btn"
                                  onClick={() => updateOrderPaymentStatus(order.id, 'accepted')}
                                >
                                  Accept
                                </button>
                                <button
                                  className="action-btn danger"
                                  onClick={() => updateOrderPaymentStatus(order.id, 'rejected')}
                                >
                                  Reject
                                </button>
                              </div>
                            </td>
                            <td className="order-notes-cell">{order.notes || '—'}</td>
                            <td>
                              <select
                                className="status-select"
                                value={order.status}
                                onChange={(event) =>
                                  updateOrderStatus(order.id, event.target.value as OrderStatus)
                                }
                              >
                                <option value="pending">⏳ Pending</option>
                                <option value="prepping">👨‍🍳 Prepping</option>
                                <option value="ready">✅ Ready</option>
                                <option value="out">🛵 Out</option>
                                <option value="done">✓ Done</option>
                              </select>
                            </td>
                            <td>
                              <button className="action-btn" onClick={() => setAdminPanel('pos')}>🖨</button>
                              <button className="action-btn danger" onClick={() => deleteOrder(order.id)}>✕</button>
                            </td>
                          </tr>
                        ))}
                        {filteredOrders.length === 0 && (
                          <tr>
                            <td colSpan={10}>No orders match the current filters.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {adminPanel === 'inventory' && (
                <>
                  <div className="admin-h1">Ingredient Stock</div>
                  <div className="admin-subtitle">
                    Track components used per pizza — auto-deducted on each order
                  </div>
                  <div className="admin-tools-bar">
                    <button
                      className={`quick-pill ${showLowStockOnly ? 'active' : ''}`}
                      onClick={() => setShowLowStockOnly((previous) => !previous)}
                    >
                      {showLowStockOnly ? 'Show All Stock' : 'Show Low Stock Only'}
                    </button>
                    <div className="low-stock-chip">Low Stock Items: {lowStockCount}</div>
                  </div>
                  <div className="inventory-grid">
                    {filteredIngredients.map((ingredient) => {
                      const percentage = Math.round((ingredient.stock / ingredient.max) * 100)
                      const fillClass = percentage > 50 ? 'fill-green' : percentage > 25 ? 'fill-amber' : 'fill-red'
                      const status = percentage > 50 ? '✅ Good' : percentage > 25 ? '⚠ Low' : '🔴 Critical'
                      return (
                        <div className="ingredient-card" key={ingredient.id}>
                          <input
                            className="form-input"
                            value={ingredient.name}
                            onChange={(event) => updateIngredient(ingredient.id, 'name', event.target.value)}
                          />
                          <div className="ingredient-stock">
                            {ingredient.stock} / {ingredient.max} {ingredient.unit} — {status}
                          </div>
                          <div className="progress-bar-bg">
                            <div className={`progress-bar-fill ${fillClass}`} style={{ width: `${percentage}%` }} />
                          </div>
                          <div className="warning-label">
                            Warning threshold: {ingredient.warning} {ingredient.unit}
                          </div>
                          <div className="double-grid">
                            <div className="form-row">
                              <label className="form-label">Unit</label>
                              <input
                                className="form-input"
                                value={ingredient.unit}
                                onChange={(event) => updateIngredient(ingredient.id, 'unit', event.target.value)}
                              />
                            </div>
                            <div className="form-row">
                              <label className="form-label">Current Stock</label>
                              <input
                                type="number"
                                className="form-input"
                                value={ingredient.stock}
                                onChange={(event) =>
                                  updateIngredient(ingredient.id, 'stock', Number(event.target.value || 0))
                                }
                              />
                            </div>
                          </div>
                          <div className="double-grid">
                            <div className="form-row">
                              <label className="form-label">Max</label>
                              <input
                                type="number"
                                className="form-input"
                                value={ingredient.max}
                                onChange={(event) =>
                                  updateIngredient(ingredient.id, 'max', Number(event.target.value || 0))
                                }
                              />
                            </div>
                            <div className="form-row">
                              <label className="form-label">Warning</label>
                              <input
                                type="number"
                                className="form-input"
                                value={ingredient.warning}
                                onChange={(event) =>
                                  updateIngredient(ingredient.id, 'warning', Number(event.target.value || 0))
                                }
                              />
                            </div>
                          </div>
                          <div className="double-grid">
                            <div className="form-row">
                              <label className="form-label">Purchase Qty</label>
                              <input
                                type="number"
                                className="form-input"
                                value={ingredient.purchaseUnitQty}
                                onChange={(event) =>
                                  updateIngredient(ingredient.id, 'purchaseUnitQty', Number(event.target.value || 0))
                                }
                              />
                            </div>
                            <div className="form-row">
                              <label className="form-label">Purchase Price (EGP)</label>
                              <input
                                type="number"
                                className="form-input"
                                value={ingredient.purchasePrice}
                                onChange={(event) =>
                                  updateIngredient(ingredient.id, 'purchasePrice', Number(event.target.value || 0))
                                }
                              />
                            </div>
                          </div>
                          <RestockControl ingredientId={ingredient.id} onRestock={refillIngredient} />
                          <button className="action-btn danger" onClick={() => deleteIngredient(ingredient.id)}>
                            Delete Ingredient
                          </button>
                        </div>
                      )
                    })}
                    {filteredIngredients.length === 0 && (
                      <div className="ingredient-card">
                        <div className="ingredient-name">No low-stock ingredients 🎉</div>
                        <div className="ingredient-stock">Everything is above warning threshold.</div>
                      </div>
                    )}
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">➕ Add Ingredient</div>
                    <div className="double-grid">
                      <div className="form-row">
                        <label className="form-label">Ingredient Name</label>
                        <input
                          className="form-input"
                          value={newIngredient.name}
                          onChange={(event) =>
                            setNewIngredient((previous) => ({ ...previous, name: event.target.value }))
                          }
                          placeholder="e.g. Black Olives"
                        />
                      </div>
                      <div className="form-row">
                        <label className="form-label">Unit</label>
                        <input
                          className="form-input"
                          value={newIngredient.unit}
                          onChange={(event) =>
                            setNewIngredient((previous) => ({ ...previous, unit: event.target.value }))
                          }
                          placeholder="g / ml / pcs"
                        />
                      </div>
                    </div>
                    <div className="double-grid">
                      <div className="form-row">
                        <label className="form-label">Current Stock</label>
                        <input
                          type="number"
                          className="form-input"
                          min={0}
                          value={newIngredient.stock}
                          onChange={(event) =>
                            setNewIngredient((previous) => ({ ...previous, stock: event.target.value }))
                          }
                        />
                      </div>
                      <div className="form-row">
                        <label className="form-label">Max Capacity</label>
                        <input
                          type="number"
                          className="form-input"
                          min={1}
                          value={newIngredient.max}
                          onChange={(event) =>
                            setNewIngredient((previous) => ({ ...previous, max: event.target.value }))
                          }
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <label className="form-label">Warning Threshold</label>
                      <input
                        type="number"
                        className="form-input"
                        min={0}
                        value={newIngredient.warning}
                        onChange={(event) =>
                          setNewIngredient((previous) => ({ ...previous, warning: event.target.value }))
                        }
                      />
                    </div>
                    <button className="save-btn" onClick={addIngredient}>
                      Add Ingredient
                    </button>
                  </div>

                  <div className="usage-table-card">
                    <div className="usage-title">📋 Ingredient Usage per Pizza</div>
                    <table>
                      <thead>
                        <tr>
                          <th>Pizza</th><th>Dough</th><th>Mozzarella</th><th>Tomato Sauce</th><th>Cream</th><th>Basil</th><th>Turkey</th><th>Parmesan</th><th>Pepperoni</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td>Margherita</td><td>1 ball</td><td>120g</td><td>80ml</td><td>—</td><td>5g</td><td>—</td><td>—</td><td>—</td></tr>
                        <tr><td>La Rossetta</td><td>1 ball</td><td>120g</td><td>80ml</td><td>—</td><td>5g</td><td>—</td><td>30g</td><td>60g</td></tr>
                        <tr><td>Bella Pizza</td><td>1 ball</td><td>100g</td><td>—</td><td>60ml</td><td>5g</td><td>80g</td><td>—</td><td>—</td></tr>
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {adminPanel === 'pos' && (
                <>
                  <div className="admin-h1">POS — Walk-in Receipt</div>
                  <div className="admin-subtitle">
                    Generate receipts for dine-in customers — prints with formatted order number
                  </div>
                  <div className="pos-layout">
                    <div>
                      <div className="pos-form">
                        <div className="form-title">Add Items</div>
                        <div>
                          {posRows.map((row) => (
                            <div key={row.id} className="pos-item-row">
                              <select
                                className="pos-select"
                                value={row.value}
                                onChange={(event) => updatePosRow(row.id, 'value', event.target.value)}
                              >
                                <option value="">-- Select Pizza --</option>
                                {menu.map((pizza) => (
                                  <option key={`pos-${pizza.id}`} value={`${pizza.name}|${pizza.price}`}>
                                    {pizza.name} — {pizza.price} EGP
                                  </option>
                                ))}
                              </select>
                              <input
                                type="number"
                                className="qty-input"
                                value={row.qty}
                                min={1}
                                max={20}
                                onChange={(event) =>
                                  updatePosRow(
                                    row.id,
                                    'qty',
                                    Number.parseInt(event.target.value || '1', 10),
                                  )
                                }
                              />
                              {posRows.length > 1 ? (
                                <button className="qty-btn remove" onClick={() => removePosRow(row.id)}>
                                  ✕
                                </button>
                              ) : (
                                <span className="qty-placeholder" />
                              )}
                            </div>
                          ))}
                        </div>
                        <button className="add-item-btn" onClick={addPosRow}>
                          + Add Another Item
                        </button>
                        <div className="spaced-field">
                          <label className="form-label">Customer Name (Optional)</label>
                          <input
                            className="form-input"
                            placeholder="Walk-in customer"
                            value={posCustomerName}
                            onChange={(event) => setPosCustomerName(event.target.value)}
                          />
                        </div>
                        <div className="spaced-field">
                          <label className="form-label">Notes</label>
                          <textarea
                            className="notes-area"
                            rows={2}
                            placeholder="Special requests..."
                            value={posNotes}
                            onChange={(event) => setPosNotes(event.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="receipt-wrapper">
                      <div className="receipt" id="pos-receipt">
                        <div className="receipt-brand">Bella Crosta</div>
                        <div className="receipt-sub">FRENCH PASSION · EGYPTIAN HEART · ITALIAN CRUST</div>
                        <hr className="receipt-divider" />
                        <div className="receipt-row order-num"><span>Order ID</span><span>{receiptData.orderId}</span></div>
                        <div className="receipt-row"><span>Date</span><span>{receiptData.date} {receiptData.time}</span></div>
                        <div className="receipt-row"><span>Customer</span><span>{posCustomerName || 'Walk-in'}</span></div>
                        <hr className="receipt-divider" />
                        {receiptData.items.length ? (
                          receiptData.items.map((item) => (
                            <div className="receipt-row" key={`${item.name}-${item.qty}`}>
                              <span>{item.qty}× {item.name}</span>
                              <span>{item.subtotal} EGP</span>
                            </div>
                          ))
                        ) : (
                          <div className="receipt-row empty"><span>No items added</span></div>
                        )}
                        <hr className="receipt-divider" />
                        <div className="receipt-row total"><span>TOTAL</span><span>{receiptData.total} EGP</span></div>
                        <hr className="receipt-divider" />
                        <div className="receipt-footer">+20 103 125 2519</div>
                        <div className="receipt-footer">Thank you for dining with us!</div>
                      </div>
                      <button className="print-btn" onClick={finalizePosOrderAndPrint}>🖨 Finalize & Print Receipt</button>
                    </div>
                  </div>
                </>
              )}

              {adminPanel === 'settings' && (
                <>
                  <div className="admin-h1">Settings</div>
                  <div className="admin-subtitle">Manage store hours, payment links, and social media</div>

                  <div className="settings-card">
                    <div className="settings-section-title">🕐 Operating Hours</div>
                    <div className="double-grid">
                      <div className="form-row">
                        <label className="form-label">Opening Time</label>
                        <input
                          className="form-input"
                          type="time"
                          value={settings.open}
                          onChange={(event) => setSettings((previous) => ({ ...previous, open: event.target.value }))}
                        />
                      </div>
                      <div className="form-row">
                        <label className="form-label">Closing Time</label>
                        <input
                          className="form-input"
                          type="time"
                          value={settings.close}
                          onChange={(event) => setSettings((previous) => ({ ...previous, close: event.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <label className="form-label">Estimated Prep Time</label>
                      <input
                        className="form-input"
                        value={settings.prep}
                        onChange={(event) => setSettings((previous) => ({ ...previous, prep: event.target.value }))}
                      />
                    </div>
                    <div className="form-row">
                      <label className="form-label">Estimated Delivery Time</label>
                      <input
                        className="form-input"
                        value={settings.delivery}
                        onChange={(event) => setSettings((previous) => ({ ...previous, delivery: event.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">🛵 Service Options</div>
                    {[
                      { key: 'dineIn', label: 'Dine-in', desc: 'Accept in-restaurant orders' },
                      { key: 'delivery', label: 'Delivery', desc: 'Accept delivery orders' },
                      { key: 'takeaway', label: 'Takeaway', desc: 'Accept takeaway orders' },
                      { key: 'online', label: 'Store Online', desc: 'When off, shows "Closed" to customers' },
                      { key: 'busyMode', label: 'Busy Mode', desc: 'Pause all customer orders temporarily' },
                      { key: 'forceOutOfStock', label: 'Out-of-Stock Mode', desc: 'Mark all menu items unavailable' },
                    ].map((toggleItem) => {
                      const toggleKey = toggleItem.key as keyof Settings['toggles']
                      return (
                        <div className="toggle-row" key={toggleItem.key}>
                          <div>
                            <div className="toggle-label">{toggleItem.label}</div>
                            <div className="toggle-desc">{toggleItem.desc}</div>
                          </div>
                          <button
                            className={`toggle ${settings.toggles[toggleKey] ? 'on' : ''}`}
                            onClick={() =>
                              setSettings((previous) => ({
                                ...previous,
                                toggles: { ...previous.toggles, [toggleKey]: !previous.toggles[toggleKey] },
                              }))
                            }
                          />
                        </div>
                      )
                    })}
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">💳 Payment Links</div>
                    <div className="form-row">
                      <label className="form-label">Vodafone Cash Link</label>
                      <input
                        className="form-input"
                        value={settings.payments.vodafone}
                        onChange={(event) =>
                          setSettings((previous) => ({
                            ...previous,
                            payments: { ...previous.payments, vodafone: event.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="form-row">
                      <label className="form-label">Instapay Link</label>
                      <input
                        className="form-input"
                        value={settings.payments.instapay}
                        onChange={(event) =>
                          setSettings((previous) => ({
                            ...previous,
                            payments: { ...previous.payments, instapay: event.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">📱 Social Media</div>
                    <div className="form-row">
                      <label className="form-label">Instagram</label>
                      <input
                        className="form-input"
                        value={settings.social.instagram}
                        onChange={(event) =>
                          setSettings((previous) => ({
                            ...previous,
                            social: { ...previous.social, instagram: event.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="form-row">
                      <label className="form-label">Facebook</label>
                      <input
                        className="form-input"
                        value={settings.social.facebook}
                        onChange={(event) =>
                          setSettings((previous) => ({
                            ...previous,
                            social: { ...previous.social, facebook: event.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="form-row">
                      <label className="form-label">WhatsApp</label>
                      <input
                        className="form-input"
                        value={settings.social.whatsapp}
                        onChange={(event) =>
                          setSettings((previous) => ({
                            ...previous,
                            social: { ...previous.social, whatsapp: event.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">ℹ️ About Section</div>
                    <div className="form-row">
                      <label className="form-label">About Title</label>
                      <input
                        className="form-input"
                        value={settings.aboutTitle}
                        onChange={(event) =>
                          setSettings((previous) => ({
                            ...previous,
                            aboutTitle: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="form-row">
                      <label className="form-label">About Text</label>
                      <textarea
                        className="notes-area"
                        rows={3}
                        value={settings.aboutText}
                        onChange={(event) =>
                          setSettings((previous) => ({
                            ...previous,
                            aboutText: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">➕ Add Menu Item</div>
                    <div className="double-grid">
                      <div className="form-row">
                        <label className="form-label">Item Name</label>
                        <input
                          className="form-input"
                          value={newMenuItem.name}
                          onChange={(event) =>
                            setNewMenuItem((previous) => ({ ...previous, name: event.target.value }))
                          }
                          placeholder="e.g. Truffle Pizza"
                        />
                      </div>
                      <div className="form-row">
                        <label className="form-label">Arabic Name (Optional)</label>
                        <input
                          className="form-input"
                          value={newMenuItem.nameAr}
                          onChange={(event) =>
                            setNewMenuItem((previous) => ({ ...previous, nameAr: event.target.value }))
                          }
                        />
                      </div>
                    </div>
                    <div className="double-grid">
                      <div className="form-row">
                        <label className="form-label">Category</label>
                        <select
                          className="status-select"
                          value={newMenuItem.category}
                          onChange={(event) =>
                            setNewMenuItem((previous) => ({
                              ...previous,
                              category: event.target.value as Category,
                            }))
                          }
                        >
                          <option value="classic">Classic</option>
                          <option value="signature">Signature</option>
                          <option value="white">White Sauce</option>
                        </select>
                      </div>
                      <div className="form-row">
                        <label className="form-label">Badge</label>
                        <input
                          className="form-input"
                          value={newMenuItem.badge}
                          onChange={(event) =>
                            setNewMenuItem((previous) => ({ ...previous, badge: event.target.value }))
                          }
                          placeholder="New / Bestseller"
                        />
                      </div>
                    </div>
                    <div className="double-grid">
                      <div className="form-row">
                        <label className="form-label">Price (EGP)</label>
                        <input
                          type="number"
                          className="form-input"
                          min={0}
                          value={newMenuItem.price}
                          onChange={(event) =>
                            setNewMenuItem((previous) => ({ ...previous, price: event.target.value }))
                          }
                        />
                      </div>
                      <div className="form-row">
                        <label className="form-label">Stock</label>
                        <input
                          type="number"
                          className="form-input"
                          min={0}
                          value={newMenuItem.stock}
                          onChange={(event) =>
                            setNewMenuItem((previous) => ({ ...previous, stock: event.target.value }))
                          }
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <label className="form-label">Description</label>
                      <textarea
                        className="notes-area"
                        rows={3}
                        value={newMenuItem.description}
                        onChange={(event) =>
                          setNewMenuItem((previous) => ({ ...previous, description: event.target.value }))
                        }
                        placeholder="Ingredients and description"
                      />
                    </div>
                    <div className="form-row">
                      <label className="form-label">Product Photo</label>
                      <input
                        type="file"
                        accept="image/*"
                        className="file-input"
                        onChange={(event) => handleImageUpload(event)}
                      />
                      {newMenuItem.image && (
                        <div className="image-preview">
                          <img src={newMenuItem.image} alt="Preview" className="preview-img" />
                          <button
                            className="action-btn danger"
                            onClick={() => setNewMenuItem((previous) => ({ ...previous, image: '' }))}
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                    <button className="save-btn" onClick={addMenuItem}>
                      Add Item
                    </button>
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">📝 Menu Descriptions & Photos</div>
                    {menu.map((pizza) => (
                      <div className="form-row" key={pizza.id}>
                        <label className="form-label">{pizza.name}</label>
                        <textarea
                          className="notes-area"
                          rows={3}
                          value={pizza.ingredients}
                          onChange={(event) => updatePizzaDescription(pizza.id, event.target.value)}
                        />
                        {editingPizzaImage === pizza.id ? (
                          <div className="image-edit-section">
                            <input
                              type="file"
                              accept="image/*"
                              className="file-input"
                              onChange={(event) => handleImageUpload(event, true)}
                            />
                            {editingImagePreview && (
                              <div className="image-preview">
                                <img src={editingImagePreview} alt="Preview" className="preview-img" />
                              </div>
                            )}
                            {pizza.image && !editingImagePreview && (
                              <div className="image-preview">
                                <img src={pizza.image} alt={pizza.name} className="preview-img" />
                              </div>
                            )}
                            <button className="action-btn" onClick={cancelEditImage}>
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="button-group">
                            <button className="action-btn" onClick={() => startEditImage(pizza.id)}>
                              📸 {pizza.image ? 'Change Photo' : 'Add Photo'}
                            </button>
                            <button className="action-btn danger" onClick={() => deleteMenuItem(pizza.id)}>
                              Delete Item
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">🍽 Dine-in Capacity</div>
                    <div className="double-grid">
                      <div className="form-row">
                        <label className="form-label">Total Tables</label>
                        <input
                          type="number"
                          className="form-input"
                          min={0}
                          value={diningCapacity.tables}
                          onChange={(event) =>
                            setDiningCapacity((previous) => ({
                              ...previous,
                              tables: Math.max(0, Number(event.target.value || 0)),
                            }))
                          }
                        />
                      </div>
                      <div className="form-row">
                        <label className="form-label">Total Seats</label>
                        <input
                          type="number"
                          className="form-input"
                          min={0}
                          value={diningCapacity.seats}
                          onChange={(event) =>
                            setDiningCapacity((previous) => ({
                              ...previous,
                              seats: Math.max(0, Number(event.target.value || 0)),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <button className="save-btn" onClick={() => showToast('Settings saved! ✅')}>
                    💾 Save Settings
                  </button>
                </>
              )}

              {adminPanel === 'financial' && (
                <>
                  <div className="admin-h1">Financial Insights</div>
                  <div className="admin-subtitle">
                    Ingredient costs, recipe costs, and profit margin tracking
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">⚙ Cost Settings</div>
                    <div className="form-row">
                      <label className="form-label">Waste Factor (%)</label>
                      <input
                        type="number"
                        className="form-input"
                        min={0}
                        max={100}
                        value={wasteFactor}
                        onChange={(event) => setWasteFactor(Math.max(0, Number(event.target.value || 0)))}
                      />
                    </div>
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">🧾 Ingredient Database</div>
                    <table>
                      <thead>
                        <tr>
                          <th>Ingredient</th>
                          <th>Unit</th>
                          <th>Purchase Qty</th>
                          <th>Purchase Price</th>
                          <th>Cost / Unit</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ingredients.map((ingredient) => {
                          const costPerUnit =
                            ingredient.purchaseUnitQty > 0
                              ? ingredient.purchasePrice / ingredient.purchaseUnitQty
                              : 0
                          return (
                            <tr key={`finance-${ingredient.id}`}>
                              <td>{ingredient.name}</td>
                              <td>
                                <input
                                  className="form-input"
                                  value={ingredient.unit}
                                  onChange={(event) =>
                                    updateIngredient(ingredient.id, 'unit', event.target.value)
                                  }
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="form-input"
                                  value={ingredient.purchaseUnitQty}
                                  onChange={(event) =>
                                    updateIngredient(
                                      ingredient.id,
                                      'purchaseUnitQty',
                                      Number(event.target.value || 0),
                                    )
                                  }
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="form-input"
                                  value={ingredient.purchasePrice}
                                  onChange={(event) =>
                                    updateIngredient(
                                      ingredient.id,
                                      'purchasePrice',
                                      Number(event.target.value || 0),
                                    )
                                  }
                                />
                              </td>
                              <td>{costPerUnit.toFixed(3)} EGP / {ingredient.unit}</td>
                              <td>
                                <button
                                  className="action-btn danger"
                                  onClick={() => deleteIngredient(ingredient.id)}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>

                    <div className="recipe-card">
                      <div className="recipe-head">
                        <strong>Add Ingredient</strong>
                      </div>
                      <div className="double-grid">
                        <div className="form-row">
                          <label className="form-label">Ingredient Name</label>
                          <input
                            className="form-input"
                            value={newIngredient.name}
                            onChange={(event) =>
                              setNewIngredient((previous) => ({ ...previous, name: event.target.value }))
                            }
                            placeholder="e.g. Black Olives"
                          />
                        </div>
                        <div className="form-row">
                          <label className="form-label">Unit</label>
                          <input
                            className="form-input"
                            value={newIngredient.unit}
                            onChange={(event) =>
                              setNewIngredient((previous) => ({ ...previous, unit: event.target.value }))
                            }
                            placeholder="g / ml / pcs"
                          />
                        </div>
                      </div>
                      <div className="double-grid">
                        <div className="form-row">
                          <label className="form-label">Purchase Qty</label>
                          <input
                            type="number"
                            className="form-input"
                            min={0}
                            value={newIngredient.purchaseQty}
                            onChange={(event) =>
                              setNewIngredient((previous) => ({ ...previous, purchaseQty: event.target.value }))
                            }
                          />
                        </div>
                        <div className="form-row">
                          <label className="form-label">Purchase Price (EGP)</label>
                          <input
                            type="number"
                            className="form-input"
                            min={0}
                            value={newIngredient.purchasePrice}
                            onChange={(event) =>
                              setNewIngredient((previous) => ({ ...previous, purchasePrice: event.target.value }))
                            }
                          />
                        </div>
                      </div>
                      <button className="save-btn" onClick={addIngredient}>
                        Add Ingredient
                      </button>
                    </div>
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">🍕 Recipe Builder</div>
                    {menu.map((pizza) => (
                      <div className="recipe-card" key={`recipe-${pizza.id}`}>
                        <div className="recipe-head">
                          <strong>{pizza.name}</strong>
                        </div>
                        <div className="double-grid">
                          <div className="form-row">
                            <label className="form-label">Selling Price (EGP)</label>
                            <input
                              type="number"
                              className="form-input"
                              value={pizza.price}
                              onChange={(event) =>
                                updatePizzaField(pizza.id, 'price', Number(event.target.value || 0))
                              }
                            />
                          </div>
                          <div className="form-row">
                            <label className="form-label">Packaging Cost (EGP)</label>
                            <input
                              type="number"
                              className="form-input"
                              value={pizza.packagingCost}
                              onChange={(event) =>
                                updatePizzaField(pizza.id, 'packagingCost', Number(event.target.value || 0))
                              }
                            />
                          </div>
                        </div>
                        <div className="form-row">
                          <label className="form-label">Overhead (EGP)</label>
                          <input
                            type="number"
                            className="form-input"
                            value={pizza.overheadCost}
                            onChange={(event) =>
                              updatePizzaField(pizza.id, 'overheadCost', Number(event.target.value || 0))
                            }
                          />
                        </div>
                        <table>
                          <thead>
                            <tr>
                              <th>Ingredient</th>
                              <th>Qty / Pizza</th>
                              <th>Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ingredients.map((ingredient) => {
                              const quantity = pizza.components[ingredient.id] ?? 0
                              const cost = (ingredientCostMap[ingredient.id] ?? 0) * quantity
                              return (
                                <tr key={`${pizza.id}-${ingredient.id}`}>
                                  <td>{ingredient.name}</td>
                                  <td>
                                    <input
                                      type="number"
                                      className="form-input"
                                      min={0}
                                      value={quantity}
                                      onChange={(event) =>
                                        updateRecipeQuantity(
                                          pizza.id,
                                          ingredient.id,
                                          Number(event.target.value || 0),
                                        )
                                      }
                                    />
                                  </td>
                                  <td>{cost.toFixed(2)} EGP</td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>

                  <div className="settings-card">
                    <div className="settings-section-title">📊 Profit Dashboard</div>
                    <table>
                      <thead>
                        <tr>
                          <th>Pizza</th>
                          <th>Selling Price</th>
                          <th>Total Cost</th>
                          <th>Net Profit</th>
                          <th>Margin %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {financialRows.map((row) => (
                          <tr key={`profit-${row.pizza.id}`}>
                            <td>{row.pizza.name}</td>
                            <td>{row.pizza.price.toFixed(2)} EGP</td>
                            <td>{row.totalCost.toFixed(2)} EGP</td>
                            <td>{row.profit.toFixed(2)} EGP</td>
                            <td>{row.margin.toFixed(1)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="modal-overlay open" onClick={(event) => event.target === event.currentTarget && setCartOpen(false)}>
          <div className="cart-modal">
            <div className="modal-handle" />
            <div className="modal-title">🛒 Your Order</div>

            {!cart.length ? (
              <div className="cart-empty">
                <div className="cart-empty-icon">🍕</div>
                <div className="cart-empty-title">Your cart is empty</div>
                <div className="cart-empty-sub">Add some delicious pizzas!</div>
              </div>
            ) : (
              <>
                <div>
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <span className="cart-item-emoji">🍕</span>
                      <div className="cart-item-main">
                        <div className="cart-item-name">{item.name}</div>
                        <div className="cart-item-note">{item.price} EGP each</div>
                      </div>
                      <div className="qty-ctrl">
                        <button className="qty-btn" onClick={() => changeQty(item.id, -1)}>−</button>
                        <span className="qty-num">{item.qty}</span>
                        <button className="qty-btn" onClick={() => changeQty(item.id, 1)}>+</button>
                      </div>
                      <div className="cart-item-price">{item.price * item.qty} EGP</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="section-label">Order Notes</div>
                  <textarea
                    className="notes-area"
                    rows={2}
                    value={orderNotes}
                    onChange={(event) => setOrderNotes(event.target.value)}
                    placeholder="Any special requests? (e.g. extra crispy, no basil)"
                  />
                </div>

                <div>
                  <div className="section-label">Order Type</div>
                  <div className="order-type">
                    <button
                      className={`order-type-btn ${selectedOrderType === 'Delivery' ? 'selected' : ''}`}
                      onClick={() => setSelectedOrderType('Delivery')}
                    >
                      🛵 Delivery
                    </button>
                    <button
                      className={`order-type-btn ${selectedOrderType === 'Dine-in' ? 'selected' : ''}`}
                      onClick={() => setSelectedOrderType('Dine-in')}
                    >
                      🍽 Dine-in
                    </button>
                  </div>
                </div>

                {selectedOrderType === 'Delivery' && (
                  <div className="delivery-fields">
                    <div className="section-label">Delivery Details</div>
                    <input
                      className="form-input"
                      placeholder="Phone Number"
                      value={deliveryForm.phone}
                      onChange={(event) =>
                        setDeliveryForm((previous) => ({ ...previous, phone: event.target.value }))
                      }
                    />
                    <input
                      className="form-input"
                      placeholder="Address"
                      value={deliveryForm.address}
                      onChange={(event) =>
                        setDeliveryForm((previous) => ({ ...previous, address: event.target.value }))
                      }
                    />
                    <input
                      className="form-input"
                      placeholder="Postal Code"
                      value={deliveryForm.postalCode}
                      onChange={(event) =>
                        setDeliveryForm((previous) => ({ ...previous, postalCode: event.target.value }))
                      }
                    />
                    <input
                      className="form-input"
                      placeholder="Google Maps Link (optional)"
                      value={deliveryForm.mapsLink}
                      onChange={(event) =>
                        setDeliveryForm((previous) => ({ ...previous, mapsLink: event.target.value }))
                      }
                    />
                  </div>
                )}

                <div className="cart-total">
                  <span className="cart-total-label">Total</span>
                  <span className="cart-total-price">{cartTotal} EGP</span>
                </div>

                <div className="payment-section">
                  <div className="payment-title">💳 Payment Options</div>
                  <div className="payment-options">
                    <button
                      className={`payment-opt ${paymentMethod === 'Vodafone' ? 'selected-payment' : ''}`}
                      onClick={() => setPaymentMethod('Vodafone')}
                    >
                      📲 Vodafone Cash
                    </button>
                    <button
                      className={`payment-opt ${paymentMethod === 'Instapay' ? 'selected-payment' : ''}`}
                      onClick={() => setPaymentMethod('Instapay')}
                    >
                      💸 Instapay
                    </button>
                  </div>
                  <div className="payment-links-row">
                    <a className="payment-link" href={settings.payments.vodafone} target="_blank" rel="noreferrer">
                      Open Vodafone Link
                    </a>
                    <a className="payment-link" href={settings.payments.instapay} target="_blank" rel="noreferrer">
                      Open Instapay Link
                    </a>
                  </div>
                  <input
                    className="form-input"
                    placeholder="Payment Reference Code"
                    value={paymentReference}
                    onChange={(event) => setPaymentReference(event.target.value)}
                  />
                </div>

                <button className="place-order-btn" onClick={placeOrder} disabled={isOrderingBlocked}>
                  {isOrderingBlocked ? 'Ordering Paused' : '✓ Place Order'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </>
  )
}

function RestockControl({
  ingredientId,
  onRestock,
}: {
  ingredientId: IngredientId
  onRestock: (ingredientId: IngredientId, amount: number) => void
}) {
  const [value, setValue] = useState('')

  return (
    <div className="ingredient-actions">
      <input
        type="number"
        className="qty-input"
        value={value}
        placeholder="Add qty"
        min={0}
        onChange={(event) => setValue(event.target.value)}
      />
      <button
        className="action-btn"
        onClick={() => {
          onRestock(ingredientId, Number.parseFloat(value))
          setValue('')
        }}
      >
        + Restock
      </button>
    </div>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 48 48" className="brand-icon" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#25D366" />
      <path
        fill="#fff"
        d="M34.9 13.6A13.6 13.6 0 0 0 13.2 29.7l-1.7 6.2 6.4-1.7a13.6 13.6 0 0 0 17-20.6Zm-10.8 20a11.4 11.4 0 0 1-5.8-1.6l-.4-.2-3.8 1 1-3.7-.2-.4a11.4 11.4 0 1 1 9.2 4.9Zm6.2-8.5c-.3-.1-1.9-.9-2.2-1-.3-.1-.5-.1-.7.1l-1 1.2c-.2.3-.4.3-.7.1-2-.9-3.6-2.4-4.6-4.3-.2-.3 0-.5.1-.7l.7-.8.2-.4c.1-.2.1-.4 0-.6s-.7-1.8-1-2.5c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.3 3.5 5.5 4.9.8.3 1.4.5 1.8.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6 0-.2-.3-.3-.6-.5Z"
      />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 48 48" className="brand-icon" aria-hidden="true">
      <defs>
        <linearGradient id="igGradient" x1="0" y1="48" x2="48" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#feda75" />
          <stop offset="0.4" stopColor="#fa7e1e" />
          <stop offset="0.65" stopColor="#d62976" />
          <stop offset="0.85" stopColor="#962fbf" />
          <stop offset="1" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="48" height="48" rx="12" fill="url(#igGradient)" />
      <rect x="13" y="13" width="22" height="22" rx="7" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="24" cy="24" r="5.5" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="31.5" cy="16.5" r="2" fill="#fff" />
    </svg>
  )
}

export default App
