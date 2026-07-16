import React, { useState, useMemo } from "react";
import {
  ShoppingCart, Store, ShieldCheck, Search, Plus, Minus, Trash2,
  Package, CheckCircle2, X, BadgeCheck, BadgeX, Receipt, Star,
  Headphones, Zap, Shirt, CircleDot, Droplet, Coffee, UtensilsCrossed,
  CreditCard, Smartphone, Loader2, AlertTriangle, ArrowLeft, MessageSquare
} from "lucide-react";

const CATEGORIES = ["Electronics", "Fashion", "Home & Living", "Beauty", "Grocery"];

const CAT_COLOR = {
  "Electronics": "#0F3D3A",
  "Fashion": "#A83E5C",
  "Home & Living": "#B9852C",
  "Beauty": "#6B4E9C",
  "Grocery": "#5C7A52",
};

const PRODUCT_ICON = {
  p1: Headphones, p2: Zap, p3: Shirt, p4: CircleDot,
  p5: Package, p6: Droplet, p7: Coffee, p8: UtensilsCrossed,
};

// Reference fee table modeled on Jumia Kenya's published 2026 commission structure.
// Commission % is VAT-inclusive, per Jumia VendorHub KE; shipping cost contribution is a
// flat per-unit fee that varies by category/package size (Jumia's published range is
// roughly KSh 120-2,500). Beauty's rate is an estimate carried over from the closest
// published category (Health & Beauty) since Kenya doesn't publish it standalone.
// Exact rates vary further by subcategory — always confirm in Vendor Center before pricing.
const FEE_TABLE = {
  "Electronics": { rate: 0.06, shipping: 150, note: "Phones & Electronics" },
  "Fashion": { rate: 0.13, shipping: 150, note: "Fashion" },
  "Home & Living": { rate: 0.12, shipping: 250, note: "Home & Living" },
  "Beauty": { rate: 0.15, shipping: 120, note: "Health & Beauty (est.)" },
  "Grocery": { rate: 0.25, shipping: 150, note: "Grocery" },
};
const feeConfig = (category) => FEE_TABLE[category] || { rate: 0.10, shipping: 150, note: "Other" };
const calcFees = (category, price, qty = 1) => {
  const cfg = feeConfig(category);
  const gross = price * qty;
  const commission = Math.round(gross * cfg.rate);
  const shipping = cfg.shipping * qty;
  const net = gross - commission - shipping;
  return { gross, commission, shipping, net, rate: cfg.rate };
};

const seedVendors = [
  { id: "v1", name: "Mama Njeri Electronics", approved: true },
  { id: "v2", name: "Kitenge & Co.", approved: true },
  { id: "v3", name: "Highlands Grocers", approved: false },
];

const seedProducts = [
  { id: "p1", name: "Wireless Earbuds X2", category: "Electronics", price: 2450, stock: 34, vendorId: "v1", image: "", description: "True wireless earbuds with 30-hour battery life via the charging case and active noise cancellation." },
  { id: "p2", name: "Fast Charger 33W", category: "Electronics", price: 1200, stock: 58, vendorId: "v1", image: "", description: "Compact 33W fast charger, compatible with most phones and tablets. Cable sold separately." },
  { id: "p3", name: "Ankara Wrap Dress", category: "Fashion", price: 3100, stock: 12, vendorId: "v2", image: "", description: "Handmade wrap dress in bold Ankara print cotton, tailored for a flattering fit." },
  { id: "p4", name: "Kitenge Head Wrap", category: "Fashion", price: 850, stock: 40, vendorId: "v2", image: "", description: "Lightweight kitenge fabric head wrap, 180cm length, hand-finished edges." },
  { id: "p5", name: "Woven Storage Basket", category: "Home & Living", price: 1650, stock: 21, vendorId: "v2", image: "", description: "Hand-woven sisal storage basket with leather handles, made by artisans in Machakos." },
  { id: "p6", name: "Shea Body Butter 250g", category: "Beauty", price: 990, stock: 60, vendorId: "v1", image: "", description: "Unrefined shea butter whipped with cocoa butter and a touch of vanilla." },
  { id: "p7", name: "Arabica Coffee 500g", category: "Grocery", price: 720, stock: 75, vendorId: "v3", image: "", description: "Single-origin arabica beans from the Kenyan highlands, medium roast." },
  { id: "p8", name: "Sundried Tomato Jar", category: "Grocery", price: 480, stock: 33, vendorId: "v3", image: "", description: "Sundried tomatoes in olive oil with garlic and herbs, 350g jar." },
];

const seedOrders = [
  {
    id: "SK-1001", buyerName: "Achieng O.", date: "Jul 12",
    items: [{ productId: "p1", name: "Wireless Earbuds X2", price: 2450, qty: 1, vendorId: "v1" }],
    total: 2450, status: "shipped",
  },
  {
    id: "SK-1002", buyerName: "Kiptoo M.", date: "Jul 14",
    items: [
      { productId: "p3", name: "Ankara Wrap Dress", price: 3100, qty: 1, vendorId: "v2" },
      { productId: "p5", name: "Woven Storage Basket", price: 1650, qty: 2, vendorId: "v2" },
    ],
    total: 6400, status: "placed",
  },
];

const seedReviews = {
  p1: [
    { id: "r1", author: "Achieng O.", rating: 5, comment: "Battery lasts all day and the case charges fast.", date: "Jul 10" },
    { id: "r2", author: "Brian K.", rating: 4, comment: "Great sound, wish the case were a bit smaller.", date: "Jun 28" },
  ],
  p3: [
    { id: "r3", author: "Naliaka W.", rating: 5, comment: "Fabric quality is excellent, fit was true to size.", date: "Jul 2" },
  ],
  p5: [
    { id: "r4", author: "Otieno P.", rating: 4, comment: "Sturdy and looks great in the living room.", date: "Jun 20" },
    { id: "r5", author: "Cherono L.", rating: 5, comment: "Handles are strong, exactly as pictured.", date: "Jun 15" },
    { id: "r6", author: "Achieng O.", rating: 3, comment: "Nice basket but smaller than I expected.", date: "May 30" },
  ],
  p7: [
    { id: "r7", author: "Mutiso J.", rating: 5, comment: "Best coffee I've bought online, smooth and rich.", date: "Jul 8" },
  ],
};

const money = (n) => `KSh ${n.toLocaleString()}`;
const avgRating = (list) => (list && list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0);

function Stamp({ text }) {
  if (!text) return null;
  return (
    <div className="stamp-overlay">
      <div className="stamp">
        <CheckCircle2 size={20} strokeWidth={2.5} />
        <span>{text}</span>
      </div>
    </div>
  );
}

function Tile({ category, productId, image, size }) {
  const [imgError, setImgError] = useState(false);
  const color = CAT_COLOR[category] || "#0F3D3A";
  const Icon = PRODUCT_ICON[productId] || Package;
  const showImage = image && !imgError;
  return (
    <div
      className="tile"
      style={{ background: showImage ? "#00000010" : `linear-gradient(135deg, ${color} 0%, ${color}CC 100%)`, height: size || undefined }}
    >
      {showImage ? (
        <img
          src={image}
          alt=""
          onError={() => setImgError(true)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <Icon size={size ? Math.round(size * 0.4) : 40} color="#F1F3EE" strokeWidth={1.6} />
      )}
      <div className="tile-tag">{category}</div>
    </div>
  );
}

function StarRating({ value, onChange, size = 14 }) {
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          fill={n <= Math.round(value) ? "#E8A33D" : "none"}
          color="#E8A33D"
          strokeWidth={1.6}
          style={{ cursor: onChange ? "pointer" : "default" }}
          onClick={onChange ? () => onChange(n) : undefined}
        />
      ))}
    </div>
  );
}

export default function SokoMarketplace() {
  const [role, setRole] = useState("buyer");
  const [vendors, setVendors] = useState(seedVendors);
  const [products, setProducts] = useState(seedProducts);
  const [orders, setOrders] = useState(seedOrders);
  const [reviews, setReviews] = useState(seedReviews);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState("cart");
  const [paymentMethod, setPaymentMethod] = useState("mpesa");
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [lastOrder, setLastOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [activeVendorId, setActiveVendorId] = useState("v1");
  const [stampMsg, setStampMsg] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: "", category: CATEGORIES[0], price: "", stock: "", image: "", description: "" });
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [reviewForm, setReviewForm] = useState({ author: "", rating: 0, comment: "" });

  const showStamp = (text) => {
    setStampMsg(text);
    setTimeout(() => setStampMsg(null), 1500);
  };

  const vendorName = (id) => vendors.find((v) => v.id === id)?.name || "Unknown vendor";

  const visibleProducts = useMemo(() => {
    const approvedVendorIds = new Set(vendors.filter((v) => v.approved).map((v) => v.id));
    return products.filter((p) => {
      if (!approvedVendorIds.has(p.vendorId)) return false;
      if (categoryFilter !== "All" && p.category !== categoryFilter) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [products, vendors, categoryFilter, search]);

  const cartDetailed = cart.map((c) => {
    const p = products.find((p) => p.id === c.productId);
    return { ...c, product: p };
  }).filter((c) => c.product);

  const cartTotal = cartDetailed.reduce((sum, c) => sum + c.product.price * c.qty, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  const addToCart = (productId) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === productId);
      if (existing) return prev.map((c) => (c.productId === productId ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { productId, qty: 1 }];
    });
  };

  const updateQty = (productId, delta) => {
    setCart((prev) =>
      prev.map((c) => (c.productId === productId ? { ...c, qty: Math.max(0, c.qty + delta) } : c)).filter((c) => c.qty > 0)
    );
  };

  const removeFromCart = (productId) => setCart((prev) => prev.filter((c) => c.productId !== productId));

  const finalizeOrder = () => {
    const id = `SK-${1000 + orders.length + 1}`;
    const items = cartDetailed.map((c) => ({
      productId: c.productId, name: c.product.name, price: c.product.price, qty: c.qty, vendorId: c.product.vendorId,
    }));
    const order = { id, buyerName: "Wanjiru K.", date: "Today", items, total: cartTotal, status: "placed" };
    setOrders((prev) => [order, ...prev]);
    setProducts((prev) => prev.map((p) => {
      const inCart = cartDetailed.find((c) => c.productId === p.id);
      return inCart ? { ...p, stock: Math.max(0, p.stock - inCart.qty) } : p;
    }));
    setLastOrder(order);
    setCart([]);
  };

  const openCheckout = () => { setCheckoutStep("cart"); setCartOpen(true); };

  const submitPayment = () => {
    if (paymentMethod === "mpesa" && mpesaPhone.replace(/\D/g, "").length < 9) return;
    if (paymentMethod === "card" && (cardNumber.length < 12 || cardExpiry.length < 4 || cardCvv.length < 3)) return;
    setCheckoutStep("processing");
    const delay = paymentMethod === "mpesa" ? 2000 : 1400;
    setTimeout(() => {
      const success = Math.random() < 0.82;
      if (success) {
        finalizeOrder();
        setCheckoutStep("success");
        showStamp("Payment Confirmed");
      } else {
        setCheckoutStep("failed");
      }
    }, delay);
  };

  const closeCart = () => {
    setCartOpen(false);
    setTimeout(() => { setCheckoutStep("cart"); setMpesaPhone(""); setCardNumber(""); setCardExpiry(""); setCardCvv(""); }, 250);
  };

  const listingReady = newProduct.name.trim() && newProduct.price && newProduct.stock && newProduct.image.trim() && newProduct.description.trim();

  const addProduct = () => {
    if (!listingReady) return;
    const id = `p${products.length + 1}-${Date.now()}`;
    setProducts((prev) => [...prev, { id, name: newProduct.name.trim(), category: newProduct.category, price: Number(newProduct.price), stock: Number(newProduct.stock), vendorId: activeVendorId, image: newProduct.image.trim(), description: newProduct.description.trim() }]);
    setNewProduct({ name: "", category: CATEGORIES[0], price: "", stock: "", image: "", description: "" });
    showStamp("Listing Added");
  };

  const deleteProduct = (id) => setProducts((prev) => prev.filter((p) => p.id !== id));

  const markShipped = (orderId) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: "shipped" } : o)));
    showStamp("Order Shipped");
  };

  const toggleVendorApproval = (id) => {
    setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, approved: !v.approved } : v)));
    showStamp("Vendor Updated");
  };

  const submitReview = () => {
    if (!reviewForm.author.trim() || !reviewForm.comment.trim() || reviewForm.rating === 0 || !selectedProductId) return;
    const review = { id: `r-${Date.now()}`, author: reviewForm.author.trim(), rating: reviewForm.rating, comment: reviewForm.comment.trim(), date: "Today" };
    setReviews((prev) => ({ ...prev, [selectedProductId]: [review, ...(prev[selectedProductId] || [])] }));
    setReviewForm({ author: "", rating: 0, comment: "" });
    showStamp("Review Added");
  };

  const categoryForProduct = (productId) => products.find((p) => p.id === productId)?.category;
  const netForItems = (items) => items.reduce((sum, it) => sum + calcFees(categoryForProduct(it.productId), it.price, it.qty).net, 0);
  const commissionForItems = (items) => items.reduce((sum, it) => sum + calcFees(categoryForProduct(it.productId), it.price, it.qty).commission, 0);

  const vendorProducts = products.filter((p) => p.vendorId === activeVendorId);
  const vendorOrders = orders.map((o) => {
    const mine = o.items.filter((it) => it.vendorId === activeVendorId);
    const subtotal = mine.reduce((s, it) => s + it.price * it.qty, 0);
    const net = netForItems(mine);
    return mine.length ? { ...o, mine, subtotal, net } : null;
  }).filter(Boolean);

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const totalCommission = orders.reduce((s, o) => s + commissionForItems(o.items), 0);
  const approvedVendorCount = vendors.filter((v) => v.approved).length;
  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const selectedReviews = selectedProductId ? (reviews[selectedProductId] || []) : [];

  return (
    <div className="soko-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

        .soko-root {
          --bg: #F1F3EE; --surface: #FFFFFF; --ink: #16241F; --ink-soft: #57685D;
          --border: #DBDED3; --teal: #0F3D3A; --marigold: #E8A33D; --berry: #A83E5C;
          font-family: 'Inter', sans-serif; background: var(--bg); color: var(--ink);
          min-height: 100vh; padding-bottom: 40px;
        }
        .soko-root * { box-sizing: border-box; }
        .mono { font-family: 'IBM Plex Mono', monospace; }
        .display { font-family: 'Fraunces', serif; }

        .soko-header { background: var(--teal); color: #F1F3EE; padding: 18px 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
        .brand { display: flex; align-items: baseline; gap: 10px; }
        .brand .name { font-family: 'Fraunces', serif; font-weight: 700; font-size: 26px; letter-spacing: 0.5px; }
        .brand .tag { font-family: 'IBM Plex Mono', monospace; font-size: 11px; opacity: 0.65; text-transform: uppercase; letter-spacing: 1.5px; }

        .role-tabs { display: flex; gap: 4px; background: rgba(255,255,255,0.08); padding: 4px; border-radius: 10px; }
        .role-tab { display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer; font-family: 'Inter', sans-serif; font-weight: 600; font-size: 13.5px; background: transparent; color: rgba(241,243,238,0.7); transition: all 0.15s ease; }
        .role-tab.active { background: var(--marigold); color: var(--teal); }

        .container { max-width: 1180px; margin: 0 auto; padding: 24px; }

        .toolbar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 18px; }
        .search-box { display: flex; align-items: center; gap: 8px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 9px 14px; flex: 1; min-width: 200px; }
        .search-box input { border: none; outline: none; background: transparent; font-size: 14px; width: 100%; color: var(--ink); font-family: 'Inter', sans-serif; }
        .chip { padding: 8px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-size: 13px; font-weight: 600; cursor: pointer; color: var(--ink-soft); white-space: nowrap; }
        .chip.active { background: var(--teal); color: #fff; border-color: var(--teal); }

        .cart-btn { display: flex; align-items: center; gap: 8px; background: var(--marigold); color: var(--teal); border: none; border-radius: 10px; padding: 10px 16px; font-weight: 700; cursor: pointer; font-size: 14px; }
        .cart-count { background: var(--teal); color: #fff; border-radius: 999px; padding: 1px 8px; font-size: 12px; font-family: 'IBM Plex Mono', monospace; }

        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }

        .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; transition: transform 0.15s ease, box-shadow 0.15s ease; cursor: pointer; }
        .card:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(15,61,58,0.10); }

        .tile { height: 110px; position: relative; display: flex; align-items: center; justify-content: center; color: #fff; }
        .tile-tag { position: absolute; top: 8px; left: 8px; background: rgba(0,0,0,0.25); color: #fff; font-size: 10px; font-family: 'IBM Plex Mono', monospace; padding: 3px 8px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.5px; }

        .card-body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
        .card-body .pname { font-weight: 600; font-size: 14.5px; line-height: 1.3; }
        .card-body .vendor { font-size: 12px; color: var(--ink-soft); }
        .star-row { display: flex; gap: 2px; align-items: center; }
        .rating-line { display: flex; align-items: center; gap: 6px; }
        .rating-count { font-size: 11.5px; color: var(--ink-soft); font-family: 'IBM Plex Mono', monospace; }
        .card-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 6px; }
        .price { font-family: 'IBM Plex Mono', monospace; font-weight: 600; font-size: 15px; }
        .stock-badge { font-size: 11px; color: var(--ink-soft); font-family: 'IBM Plex Mono', monospace; }
        .add-btn { background: var(--teal); color: #fff; border: none; border-radius: 8px; padding: 7px 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .add-btn:disabled { background: var(--border); cursor: not-allowed; }

        .cart-drawer { position: fixed; top: 0; right: 0; height: 100vh; width: 380px; max-width: 92vw; background: var(--surface); box-shadow: -8px 0 30px rgba(0,0,0,0.15); z-index: 50; display: flex; flex-direction: column; transition: transform 0.25s ease; }
        .cart-header { padding: 18px 20px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
        .cart-items { flex: 1; overflow-y: auto; padding: 12px 20px; }
        .cart-item { display: flex; gap: 10px; padding: 12px 0; border-bottom: 1px solid var(--border); align-items: center; }
        .qty-stepper { display: flex; align-items: center; gap: 8px; border: 1px solid var(--border); border-radius: 8px; padding: 3px 8px; }
        .qty-stepper button { border: none; background: none; cursor: pointer; color: var(--teal); display: flex; }
        .cart-footer { padding: 16px 20px; border-top: 1px solid var(--border); }
        .place-order-btn { width: 100%; background: var(--marigold); color: var(--teal); border: none; border-radius: 10px; padding: 12px; font-weight: 700; cursor: pointer; font-size: 14.5px; margin-top: 10px; }
        .place-order-btn:disabled { background: var(--border); color: var(--ink-soft); cursor: not-allowed; }
        .backdrop { position: fixed; inset: 0; background: rgba(15,20,17,0.35); z-index: 40; }

        .section-title { font-family: 'Fraunces', serif; font-weight: 600; font-size: 20px; margin: 26px 0 12px; }

        .stat-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 10px; }
        .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
        .stat-card .label { font-size: 12px; color: var(--ink-soft); font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-card .value { font-family: 'Fraunces', serif; font-size: 26px; font-weight: 600; margin-top: 4px; }

        table { width: 100%; border-collapse: collapse; background: var(--surface); border-radius: 12px; overflow: hidden; border: 1px solid var(--border); }
        th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--ink-soft); font-family: 'IBM Plex Mono', monospace; padding: 10px 14px; background: #EEF1EA; }
        td { padding: 12px 14px; border-top: 1px solid var(--border); font-size: 13.5px; }
        .status-pill { padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }
        .status-placed { background: #FCE9CB; color: #8A5A16; }
        .status-shipped { background: #DCEBD6; color: #3A5C31; }

        .form-row { display: flex; gap: 10px; flex-wrap: wrap; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px; margin-bottom: 16px; }
        .form-row input, .form-row select, .form-row textarea { padding: 9px 12px; border: 1px solid var(--border); border-radius: 8px; font-size: 13.5px; font-family: 'Inter', sans-serif; background: #fff; color: var(--ink); }
        .form-row input[type=text] { flex: 1.5; min-width: 160px; }
        .btn-primary { background: var(--teal); color: #fff; border: none; border-radius: 8px; padding: 9px 16px; font-weight: 600; cursor: pointer; font-size: 13.5px; }
        .btn-primary:disabled { background: var(--border); color: var(--ink-soft); cursor: not-allowed; }
        .icon-btn { border: none; background: none; cursor: pointer; color: var(--berry); display: flex; }

        .vendor-select { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); background: #fff; font-family: 'Inter', sans-serif; font-weight: 600; font-size: 13.5px; }

        .toggle-btn { border: none; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px; }
        .toggle-on { background: #DCEBD6; color: #3A5C31; }
        .toggle-off { background: #F5D9D9; color: #8A2E2E; }

        .stamp-overlay { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 100; pointer-events: none; }
        .stamp { background: var(--teal); color: #fff; padding: 16px 28px; border-radius: 12px; border: 3px solid var(--marigold); display: flex; align-items: center; gap: 10px; font-family: 'Fraunces', serif; font-weight: 600; font-size: 18px; animation: stampIn 1.5s ease forwards; transform: rotate(-6deg); }
        @keyframes stampIn { 0% { opacity: 0; transform: scale(1.6) rotate(-6deg); } 15% { opacity: 1; transform: scale(1) rotate(-6deg); } 80% { opacity: 1; transform: scale(1) rotate(-6deg); } 100% { opacity: 0; transform: scale(1) rotate(-6deg); } }

        .empty-state { text-align: center; padding: 40px 20px; color: var(--ink-soft); font-size: 14px; }

        .fee-preview { display: flex; flex-direction: column; gap: 4px; background: #EEF3EF; border: 1px solid var(--border); border-radius: 10px; padding: 12px 14px; margin: -6px 0 16px; font-size: 12.5px; color: var(--ink-soft); }
        .fee-preview b { color: var(--ink); }

        .pay-methods { display: flex; gap: 8px; margin-bottom: 14px; }
        .pay-method-btn { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px; border-radius: 10px; border: 1.5px solid var(--border); background: #fff; cursor: pointer; font-size: 12.5px; font-weight: 600; color: var(--ink-soft); }
        .pay-method-btn.active { border-color: var(--teal); color: var(--teal); background: #EEF3EF; }
        .pay-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
        .pay-field label { font-size: 11.5px; font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; letter-spacing: 0.5px; color: var(--ink-soft); }
        .pay-field input { padding: 10px 12px; border: 1px solid var(--border); border-radius: 8px; font-size: 14px; font-family: 'Inter', sans-serif; }
        .pay-row { display: flex; gap: 10px; }
        .back-link { display: flex; align-items: center; gap: 6px; background: none; border: none; cursor: pointer; color: var(--ink-soft); font-size: 12.5px; font-weight: 600; margin-bottom: 10px; padding: 0; }
        .center-state { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 12px; padding: 30px 20px; flex: 1; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .amount-due { font-family: 'Fraunces', serif; font-size: 28px; font-weight: 600; text-align: center; margin: 6px 0 16px; }

        .modal-backdrop { position: fixed; inset: 0; background: rgba(15,20,17,0.45); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .product-modal { background: var(--surface); border-radius: 16px; max-width: 560px; width: 100%; max-height: 88vh; overflow-y: auto; }
        .product-modal-header { display: flex; justify-content: flex-end; padding: 10px 10px 0; }
        .product-modal-body { padding: 0 26px 26px; }
        .review-item { padding: 12px 0; border-top: 1px solid var(--border); }
        .review-item .rname { font-weight: 600; font-size: 13.5px; }
        .review-item .rdate { font-size: 11.5px; color: var(--ink-soft); font-family: 'IBM Plex Mono', monospace; }
        .review-item p { margin: 6px 0 0; font-size: 13.5px; line-height: 1.5; }
        textarea { width: 100%; min-height: 70px; resize: vertical; }
      `}</style>

      <Stamp text={stampMsg} />

      <header className="soko-header">
        <div className="brand"><span className="name">Soko</span><span className="tag">the market, digitized</span></div>
        <div className="role-tabs">
          <button className={`role-tab ${role === "buyer" ? "active" : ""}`} onClick={() => setRole("buyer")}><ShoppingCart size={16} /> Buyer</button>
          <button className={`role-tab ${role === "seller" ? "active" : ""}`} onClick={() => setRole("seller")}><Store size={16} /> Seller</button>
          <button className={`role-tab ${role === "admin" ? "active" : ""}`} onClick={() => setRole("admin")}><ShieldCheck size={16} /> Admin</button>
        </div>
      </header>

      <div className="container">
        {role === "buyer" && (
          <>
            <div className="toolbar">
              <div className="search-box"><Search size={16} color="var(--ink-soft)" /><input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
              <button className="cart-btn" onClick={openCheckout}><ShoppingCart size={16} />Cart {cartCount > 0 && <span className="cart-count">{cartCount}</span>}</button>
            </div>

            <div className="toolbar">
              <button className={`chip ${categoryFilter === "All" ? "active" : ""}`} onClick={() => setCategoryFilter("All")}>All</button>
              {CATEGORIES.map((c) => (<button key={c} className={`chip ${categoryFilter === c ? "active" : ""}`} onClick={() => setCategoryFilter(c)}>{c}</button>))}
            </div>

            <div className="grid">
              {visibleProducts.map((p) => {
                const rList = reviews[p.id] || [];
                const rAvg = avgRating(rList);
                return (
                  <div className="card" key={p.id} onClick={() => setSelectedProductId(p.id)}>
                    <Tile category={p.category} productId={p.id} image={p.image} />
                    <div className="card-body">
                      <div className="pname">{p.name}</div>
                      <div className="vendor">{vendorName(p.vendorId)}</div>
                      <div className="rating-line">
                        <StarRating value={rAvg} size={13} />
                        <span className="rating-count">{rList.length > 0 ? `${rAvg.toFixed(1)} (${rList.length})` : "No reviews yet"}</span>
                      </div>
                      <div className="card-footer">
                        <span className="price">{money(p.price)}</span>
                        <button className="add-btn" disabled={p.stock === 0} onClick={(e) => { e.stopPropagation(); addToCart(p.id); }}><Plus size={15} /></button>
                      </div>
                      <span className="stock-badge">{p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {visibleProducts.length === 0 && <div className="empty-state">No products match your search. Try a different term or category.</div>}
          </>
        )}

        {role === "seller" && (
          <>
            <div className="toolbar">
              <label className="vendor-select" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                Selling as:
                <select value={activeVendorId} onChange={(e) => setActiveVendorId(e.target.value)} style={{ border: "none", fontWeight: 700, background: "transparent" }}>
                  {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </label>
            </div>

            <div className="stat-row">
              <div className="stat-card"><div className="label">Listings</div><div className="value">{vendorProducts.length}</div></div>
              <div className="stat-card"><div className="label">Orders</div><div className="value">{vendorOrders.length}</div></div>
              <div className="stat-card"><div className="label">Gross sales</div><div className="value">{money(vendorOrders.reduce((s, o) => s + o.subtotal, 0))}</div></div>
              <div className="stat-card"><div className="label">Net payout</div><div className="value">{money(vendorOrders.reduce((s, o) => s + o.net, 0))}</div></div>
            </div>

            <div className="section-title">Add a listing</div>
            <p style={{ fontSize: "12.5px", color: "var(--ink-soft)", marginTop: "-6px", marginBottom: "10px" }}>Photo and description are required — buyers need both to trust a listing.</p>
            <div className="form-row">
              <input type="text" placeholder="Product name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
              <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              <input type="number" placeholder="Price (KSh)" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} style={{ width: "120px" }} />
              <input type="number" placeholder="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} style={{ width: "90px" }} />
              <input type="url" placeholder="Photo URL (required)" value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} style={{ flex: "1.5", minWidth: "180px" }} />
              <textarea placeholder="Short description (required)" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} style={{ flex: "2", minWidth: "220px", minHeight: "38px" }} />
              <button className="btn-primary" disabled={!listingReady} onClick={addProduct}>Add listing</button>
            </div>
            {newProduct.price && (
              <div className="fee-preview">
                {(() => {
                  const f = calcFees(newProduct.category, Number(newProduct.price) || 0);
                  const cfg = feeConfig(newProduct.category);
                  return (
                    <>
                      <span>Jumia commission ({(cfg.rate * 100).toFixed(0)}%, {cfg.note}): <b className="mono">{money(f.commission)}</b></span>
                      <span>Shipping cost contribution: <b className="mono">{money(f.shipping)}</b></span>
                      <span>You'd receive per unit: <b className="mono">{money(f.net)}</b></span>
                    </>
                  );
                })()}
              </div>
            )}
            {newProduct.image && (
              <div style={{ width: "90px", marginBottom: "16px" }}>
                <Tile category={newProduct.category} productId="__preview__" image={newProduct.image} size={90} />
              </div>
            )}

            <div className="section-title">Your listings</div>
            <table>
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Commission</th><th>You receive</th><th>Stock</th><th></th></tr></thead>
              <tbody>
                {vendorProducts.map((p) => {
                  const f = calcFees(p.category, p.price);
                  return (
                    <tr key={p.id}><td>{p.name}</td><td>{p.category}</td><td className="mono">{money(p.price)}</td><td className="mono">-{money(f.commission + f.shipping)}</td><td className="mono">{money(f.net)}</td><td className="mono">{p.stock}</td><td><button className="icon-btn" onClick={() => deleteProduct(p.id)}><Trash2 size={16} /></button></td></tr>
                  );
                })}
                {vendorProducts.length === 0 && <tr><td colSpan={7} className="empty-state">No listings yet. Add your first product above.</td></tr>}
              </tbody>
            </table>

            <div className="section-title">Orders for your products</div>
            <table>
              <thead><tr><th>Order</th><th>Buyer</th><th>Items</th><th>Gross</th><th>Net payout</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {vendorOrders.map((o) => (
                  <tr key={o.id}><td className="mono">{o.id}</td><td>{o.buyerName}</td><td>{o.mine.map((it) => `${it.name} x${it.qty}`).join(", ")}</td><td className="mono">{money(o.subtotal)}</td><td className="mono">{money(o.net)}</td><td><span className={`status-pill ${o.status === "shipped" ? "status-shipped" : "status-placed"}`}>{o.status}</span></td><td>{o.status === "placed" && <button className="btn-primary" onClick={() => markShipped(o.id)}>Mark shipped</button>}</td></tr>
                ))}
                {vendorOrders.length === 0 && <tr><td colSpan={7} className="empty-state">No orders yet for this vendor.</td></tr>}
              </tbody>
            </table>

            <div className="section-title" style={{ fontSize: "16px" }}>Jumia Kenya fee reference (2026)</div>
            <table>
              <thead><tr><th>Category</th><th>Commission</th><th>Shipping contribution</th></tr></thead>
              <tbody>
                {CATEGORIES.map((c) => {
                  const cfg = feeConfig(c);
                  return <tr key={c}><td>{c}</td><td className="mono">{(cfg.rate * 100).toFixed(0)}%</td><td className="mono">{money(cfg.shipping)}/unit</td></tr>;
                })}
              </tbody>
            </table>
            <p style={{ fontSize: "11.5px", color: "var(--ink-soft)", marginTop: "8px" }}>Modeled on Jumia Kenya's published 2026 commission structure (VAT-inclusive) — exact rates vary by subcategory, so confirm yours in Vendor Center before pricing.</p>
          </>
        )}

        {role === "admin" && (
          <>
            <div className="stat-row">
              <div className="stat-card"><div className="label">Total revenue</div><div className="value">{money(totalRevenue)}</div></div>
              <div className="stat-card"><div className="label">Platform commission</div><div className="value">{money(totalCommission)}</div></div>
              <div className="stat-card"><div className="label">Total orders</div><div className="value">{orders.length}</div></div>
              <div className="stat-card"><div className="label">Vendors</div><div className="value">{approvedVendorCount}/{vendors.length}</div></div>
              <div className="stat-card"><div className="label">Listings</div><div className="value">{products.length}</div></div>
            </div>

            <div className="section-title">Vendors</div>
            <table>
              <thead><tr><th>Vendor</th><th>Listings</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v.id}>
                    <td>{v.name}</td>
                    <td className="mono">{products.filter((p) => p.vendorId === v.id).length}</td>
                    <td>{v.approved ? <span className="status-pill status-shipped">approved</span> : <span className="status-pill status-placed">pending</span>}</td>
                    <td><button className={`toggle-btn ${v.approved ? "toggle-off" : "toggle-on"}`} onClick={() => toggleVendorApproval(v.id)}>{v.approved ? <><BadgeX size={13} /> Suspend</> : <><BadgeCheck size={13} /> Approve</>}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="section-title">All orders</div>
            <table>
              <thead><tr><th>Order</th><th>Buyer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}><td className="mono">{o.id}</td><td>{o.buyerName}</td><td>{o.date}</td><td className="mono">{money(o.total)}</td><td><span className={`status-pill ${o.status === "shipped" ? "status-shipped" : "status-placed"}`}>{o.status}</span></td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProductId(null)}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="product-modal-header"><button className="icon-btn" style={{ color: "var(--ink-soft)" }} onClick={() => setSelectedProductId(null)}><X size={20} /></button></div>
            <div className="product-modal-body">
              <Tile category={selectedProduct.category} productId={selectedProduct.id} image={selectedProduct.image} size={160} />
              <h2 className="display" style={{ margin: "16px 0 4px", fontSize: "22px" }}>{selectedProduct.name}</h2>
              <div className="vendor" style={{ marginBottom: "8px" }}>{vendorName(selectedProduct.vendorId)}</div>
              <div className="rating-line" style={{ marginBottom: "10px" }}>
                <StarRating value={avgRating(selectedReviews)} size={16} />
                <span className="rating-count">{selectedReviews.length > 0 ? `${avgRating(selectedReviews).toFixed(1)} (${selectedReviews.length} reviews)` : "No reviews yet"}</span>
              </div>
              <p style={{ fontSize: "14px", lineHeight: 1.6, color: "var(--ink-soft)" }}>{selectedProduct.description}</p>
              <div className="card-footer" style={{ marginTop: "10px" }}>
                <span className="price" style={{ fontSize: "20px" }}>{money(selectedProduct.price)}</span>
                <button className="btn-primary" disabled={selectedProduct.stock === 0} onClick={() => { addToCart(selectedProduct.id); showStamp("Added to Cart"); }}>Add to cart</button>
              </div>

              <div className="section-title" style={{ fontSize: "17px", display: "flex", alignItems: "center", gap: "8px" }}><MessageSquare size={16} /> Reviews</div>
              <div className="form-row" style={{ flexDirection: "column", alignItems: "stretch", gap: "10px" }}>
                <input type="text" placeholder="Your name" value={reviewForm.author} onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })} />
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "12.5px", color: "var(--ink-soft)" }}>Your rating:</span>
                  <StarRating value={reviewForm.rating} size={18} onChange={(n) => setReviewForm({ ...reviewForm, rating: n })} />
                </div>
                <textarea placeholder="Share your experience with this product..." value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} />
                <button className="btn-primary" style={{ alignSelf: "flex-start" }} onClick={submitReview}>Submit review</button>
              </div>

              {selectedReviews.length === 0 && <div className="empty-state">Be the first to review this product.</div>}
              {selectedReviews.map((r) => (
                <div className="review-item" key={r.id}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span className="rname">{r.author}</span>
                    <span className="rdate">{r.date}</span>
                  </div>
                  <StarRating value={r.rating} size={13} />
                  <p>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {cartOpen && <div className="backdrop" onClick={closeCart} />}
      <div className="cart-drawer" style={{ transform: cartOpen ? "translateX(0)" : "translateX(100%)" }}>
        <div className="cart-header">
          <span className="display" style={{ fontWeight: 600, fontSize: "18px" }}>
            <Receipt size={16} style={{ display: "inline", marginRight: "6px", verticalAlign: "-2px" }} />
            {checkoutStep === "cart" && "Your cart"}
            {checkoutStep === "payment" && "Payment"}
            {checkoutStep === "processing" && "Processing"}
            {checkoutStep === "success" && "Order confirmed"}
            {checkoutStep === "failed" && "Payment failed"}
          </span>
          <button className="icon-btn" style={{ color: "var(--ink-soft)" }} onClick={closeCart}><X size={18} /></button>
        </div>

        {checkoutStep === "cart" && (
          <>
            <div className="cart-items">
              {cartDetailed.length === 0 && <div className="empty-state">Your cart is empty. Add something from the marketplace.</div>}
              {cartDetailed.map((c) => (
                <div className="cart-item" key={c.productId}>
                  <div style={{ width: "44px", height: "44px", borderRadius: "8px", overflow: "hidden", flexShrink: 0 }}><Tile category={c.product.category} productId={c.productId} image={c.product.image} size={44} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: "13.5px" }}>{c.product.name}</div>
                    <div className="mono" style={{ fontSize: "12.5px", color: "var(--ink-soft)" }}>{money(c.product.price)}</div>
                  </div>
                  <div className="qty-stepper">
                    <button onClick={() => updateQty(c.productId, -1)}><Minus size={13} /></button>
                    <span className="mono" style={{ fontSize: "13px" }}>{c.qty}</span>
                    <button onClick={() => updateQty(c.productId, 1)}><Plus size={13} /></button>
                  </div>
                  <button className="icon-btn" onClick={() => removeFromCart(c.productId)}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}><span>Subtotal</span><span className="mono">{money(cartTotal)}</span></div>
              <button className="place-order-btn" disabled={cartDetailed.length === 0} onClick={() => setCheckoutStep("payment")}>Proceed to payment</button>
            </div>
          </>
        )}

        {checkoutStep === "payment" && (
          <div className="cart-items" style={{ display: "flex", flexDirection: "column" }}>
            <button className="back-link" onClick={() => setCheckoutStep("cart")}><ArrowLeft size={14} /> Back to cart</button>
            <div className="amount-due">{money(cartTotal)}</div>
            <div className="pay-methods">
              <button className={`pay-method-btn ${paymentMethod === "mpesa" ? "active" : ""}`} onClick={() => setPaymentMethod("mpesa")}><Smartphone size={18} /> M-Pesa</button>
              <button className={`pay-method-btn ${paymentMethod === "card" ? "active" : ""}`} onClick={() => setPaymentMethod("card")}><CreditCard size={18} /> Card</button>
            </div>

            {paymentMethod === "mpesa" && (
              <div className="pay-field">
                <label>M-Pesa phone number</label>
                <input type="tel" placeholder="07XX XXX XXX" value={mpesaPhone} onChange={(e) => setMpesaPhone(e.target.value)} />
              </div>
            )}
            {paymentMethod === "card" && (
              <>
                <div className="pay-field"><label>Card number</label><input type="text" placeholder="1234 5678 9012 3456" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} /></div>
                <div className="pay-row">
                  <div className="pay-field" style={{ flex: 1 }}><label>Expiry</label><input type="text" placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} /></div>
                  <div className="pay-field" style={{ flex: 1 }}><label>CVV</label><input type="text" placeholder="123" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} /></div>
                </div>
              </>
            )}
            <button className="place-order-btn" onClick={submitPayment}>Pay {money(cartTotal)}</button>
            <p style={{ fontSize: "11px", color: "var(--ink-soft)", textAlign: "center", marginTop: "10px" }}>Simulated payment for demo purposes — no real transaction occurs.</p>
          </div>
        )}

        {checkoutStep === "processing" && (
          <div className="center-state">
            <Loader2 size={36} className="spin" color="var(--teal)" />
            <div style={{ fontWeight: 600 }}>{paymentMethod === "mpesa" ? "Check your phone to confirm the M-Pesa prompt..." : "Processing your card payment..."}</div>
          </div>
        )}

        {checkoutStep === "success" && lastOrder && (
          <div className="center-state">
            <CheckCircle2 size={44} color="#3A5C31" />
            <div className="display" style={{ fontSize: "19px", fontWeight: 600 }}>Payment confirmed</div>
            <div style={{ fontSize: "13.5px", color: "var(--ink-soft)" }}>Order <span className="mono">{lastOrder.id}</span> for {money(lastOrder.total)} has been placed.</div>
            <button className="btn-primary" onClick={closeCart}>Continue shopping</button>
          </div>
        )}

        {checkoutStep === "failed" && (
          <div className="center-state">
            <AlertTriangle size={40} color="#8A2E2E" />
            <div className="display" style={{ fontSize: "19px", fontWeight: 600 }}>Payment could not be completed</div>
            <div style={{ fontSize: "13.5px", color: "var(--ink-soft)" }}>Your {paymentMethod === "mpesa" ? "M-Pesa" : "card"} payment was declined. No funds were taken.</div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button className="btn-primary" onClick={() => setCheckoutStep("payment")}>Try again</button>
              <button className="chip" onClick={() => setCheckoutStep("cart")}>Back to cart</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
