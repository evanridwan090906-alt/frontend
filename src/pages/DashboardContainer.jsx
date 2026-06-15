import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const BRAND      = 'Nexora POS';
const TAGLINE    = 'Intelligent Retail Cloud';
const API_BASE   = 'https://backend-production-0045.up.railway.app';
const TAX        = 0.11;

const CARD_COLORS = [
  ['#7c3aed','#4f46e5'], ['#0ea5e9','#0284c7'], ['#10b981','#059669'],
  ['#f59e0b','#d97706'], ['#ef4444','#dc2626'], ['#8b5cf6','#7c3aed'],
  ['#06b6d4','#0891b2'], ['#ec4899','#db2777'], ['#f97316','#ea580c'],
  ['#84cc16','#65a30d'],
];
const EMOJIS = ['📦','☕','🍞','🥐','🧁','🍩','🥪','🍕','🥛','🫖','🍫','🍋','🥮','🍜','🎂'];

const idr = (n) => 'Rp\u00A0' + Number(n||0).toLocaleString('id-ID');

// ─────────────────────────────────────────────────────────────────────────────
// ICONS (inline SVG components)
// ─────────────────────────────────────────────────────────────────────────────
const IconPOS      = ({s=20}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 20h16a2 2 0 002-2V8a2 2 0 00-2-2h-2.586a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 0011.586 3H9a2 2 0 00-2 2v1H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>;
const IconChart    = ({s=20}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>;
const IconBox      = ({s=20}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>;
const IconReport   = ({s=20}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>;
const IconGear     = ({s=20}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>;
const IconSearch   = ({s=16}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>;
const IconTrash    = ({s=14}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>;
const IconPrint    = ({s=16}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>;
const IconLogout   = ({s=16}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>;
const IconRefresh  = ({s=15}) => <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>;
const IconWarn     = ({s=12}) => <svg width={s} height={s} fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>;

// ─────────────────────────────────────────────────────────────────────────────
// SKELETON LOADER
// ─────────────────────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div style={{background:'#1e1e2e',borderRadius:16,overflow:'hidden',border:'1px solid #2a2a3e'}}>
      <div style={{height:100,background:'linear-gradient(135deg,#2a2a3e,#333350)',animation:'pulse 1.5s ease-in-out infinite'}}/>
      <div style={{padding:'14px 16px',display:'flex',flexDirection:'column',gap:8}}>
        <div style={{height:8,width:'35%',borderRadius:99,background:'#2a2a3e'}}/>
        <div style={{height:12,width:'80%',borderRadius:99,background:'#2a2a3e'}}/>
        <div style={{height:10,width:'55%',borderRadius:99,background:'#2a2a3e'}}/>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EMPTY STATE
// ─────────────────────────────────────────────────────────────────────────────
function EmptyCatalog({ onRetry }) {
  return (
    <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:40,textAlign:'center'}}>
      <div style={{width:96,height:96,borderRadius:24,background:'linear-gradient(135deg,#1e1e2e,#2a2a3e)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:40,marginBottom:20,border:'1px solid #3a3a5e',boxShadow:'0 0 40px rgba(124,58,237,0.1)'}}>
        🔍
      </div>
      <h3 style={{color:'#e2e8f0',fontWeight:700,fontSize:15,marginBottom:6}}>Katalog Produk Kosong</h3>
      <p style={{color:'#64748b',fontSize:12,lineHeight:1.6,maxWidth:260,marginBottom:20}}>
        Belum ada data produk dari database MySQL untuk tenant ini. Tambahkan produk melalui endpoint Laravel.
      </p>
      <button
        onClick={onRetry}
        style={{display:'flex',alignItems:'center',gap:6,padding:'8px 20px',background:'linear-gradient(135deg,#7c3aed,#4f46e5)',color:'white',border:'none',borderRadius:10,cursor:'pointer',fontSize:12,fontWeight:700,boxShadow:'0 4px 16px rgba(124,58,237,0.35)'}}
      >
        <IconRefresh s={13}/> Sinkronisasi Ulang
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RECEIPT MODAL — THERMAL KERTAS KASIR
// ─────────────────────────────────────────────────────────────────────────────
function ReceiptModal({ receipt, userName, onClose }) {
  if (!receipt) return null;

  const handlePrint = () => {
    const style = document.createElement('style');
    style.innerHTML = `@media print { body > * { display:none!important } #nr-receipt { display:block!important } @page { margin:0; size:80mm auto } }`;
    document.head.appendChild(style);
    window.print();
    document.head.removeChild(style);
  };

  const Row = ({ label, value, color, big }) => (
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'3px 0',borderTop:big?'1px solid #e2e8f0':undefined,marginTop:big?6:0,paddingTop:big?8:3}}>
      <span style={{color:color||'#64748b',fontWeight:big?800:600,fontSize:big?12:11}}>{label}</span>
      <span style={{color:color||'#1e293b',fontWeight:800,fontSize:big?14:11}}>{value}</span>
    </div>
  );

  const Dash = () => (
    <div style={{display:'flex',alignItems:'center',margin:'12px 0'}}>
      <div style={{flex:1,borderTop:'2px dashed #e2e8f0'}}/>
      <span style={{margin:'0 8px',color:'#cbd5e1',fontSize:11}}>✂</span>
      <div style={{flex:1,borderTop:'2px dashed #e2e8f0'}}/>
    </div>
  );

  return (
    <div style={{position:'fixed',inset:0,zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',padding:16,background:'rgba(5,5,15,0.85)',backdropFilter:'blur(12px)'}}>
      <div style={{width:'100%',maxWidth:360}}>
        {/* Action Buttons */}
        <div style={{display:'flex',gap:8,marginBottom:10,justifyContent:'flex-end'}}>
          <button onClick={handlePrint} style={{display:'flex',alignItems:'center',gap:6,padding:'8px 16px',background:'rgba(255,255,255,0.08)',color:'white',border:'1px solid rgba(255,255,255,0.15)',borderRadius:10,cursor:'pointer',fontSize:12,fontWeight:600,backdropFilter:'blur(8px)'}}>
            <IconPrint s={14}/> Cetak Thermal
          </button>
          <button onClick={onClose} style={{display:'flex',alignItems:'center',gap:6,padding:'8px 16px',background:'linear-gradient(135deg,#10b981,#059669)',color:'white',border:'none',borderRadius:10,cursor:'pointer',fontSize:12,fontWeight:700,boxShadow:'0 4px 16px rgba(16,185,129,0.4)'}}>
            ✓ Transaksi Baru
          </button>
        </div>

        {/* Receipt Paper */}
        <div id="nr-receipt" style={{background:'white',borderRadius:20,boxShadow:'0 32px 80px rgba(0,0,0,0.5)',overflow:'hidden',fontFamily:"'Courier New',Courier,monospace"}}>
          {/* Header */}
          <div style={{background:'linear-gradient(135deg,#0f0f23,#1e1e3f)',padding:'20px 24px',textAlign:'center',color:'white'}}>
            <div style={{fontSize:10,letterSpacing:'0.25em',color:'#94a3b8',textTransform:'uppercase',marginBottom:4}}>{BRAND}</div>
            <div style={{fontSize:16,fontWeight:900,letterSpacing:1}}>{receipt.outlet || 'Outlet Utama'}</div>
            <div style={{fontSize:10,color:'#64748b',marginTop:2}}>{TAGLINE}</div>
            <div style={{marginTop:10,display:'inline-flex',alignItems:'center',gap:6,background:'rgba(16,185,129,0.15)',border:'1px solid rgba(16,185,129,0.3)',borderRadius:20,padding:'4px 12px'}}>
              <span style={{color:'#10b981',fontSize:11,fontWeight:700}}>✓ TRANSAKSI BERHASIL</span>
            </div>
          </div>

          <div style={{padding:'16px 20px'}}>
            {/* Meta */}
            <div style={{display:'flex',flexDirection:'column',gap:4,fontSize:10,marginBottom:4}}>
              <div style={{display:'flex',justifyContent:'space-between'}}><span style={{color:'#94a3b8'}}>No. Invoice</span><span style={{fontWeight:800,color:'#1e293b',fontFamily:'monospace'}}>{receipt.invoice_number}</span></div>
              <div style={{display:'flex',justifyContent:'space-between'}}><span style={{color:'#94a3b8'}}>Kasir</span><span style={{color:'#1e293b',fontWeight:600}}>{userName}</span></div>
              <div style={{display:'flex',justifyContent:'space-between'}}><span style={{color:'#94a3b8'}}>Metode Bayar</span><span style={{color:'#7c3aed',fontWeight:800,textTransform:'uppercase'}}>{receipt.payment_method === 'cash' ? '💵 Tunai' : '📱 QRIS'}</span></div>
            </div>

            <Dash/>

            {/* Items */}
            <div style={{fontSize:11,color:'#475569',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:8}}>Daftar Item</div>
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {(receipt.items || []).map((item, i) => (
                <div key={i}>
                  <div style={{fontWeight:700,color:'#1e293b',fontSize:11}}>{item.product_name || item.name}</div>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'#64748b',marginTop:1}}>
                    <span>{item.quantity} × {idr(item.price_at_sale || item.price || item.selling_price)}</span>
                    <span style={{fontWeight:700,color:'#334155'}}>{idr(item.subtotal)}</span>
                  </div>
                </div>
              ))}
            </div>

            <Dash/>

            {/* Financials */}
            <Row label="Subtotal" value={idr(receipt.subtotal_amount)}/>
            {Number(receipt.discount_amount) > 0 && <Row label="Diskon" value={`− ${idr(receipt.discount_amount)}`} color="#ef4444"/>}
            <Row label="Dasar Kena Pajak" value={idr(Number(receipt.subtotal_amount) - Number(receipt.discount_amount))} color="#f59e0b"/>
            <Row label="PPN 11%" value={`+ ${idr(receipt.tax_amount)}`} color="#d97706"/>

            {/* Grand Total */}
            <div style={{background:'linear-gradient(135deg,#f8faff,#eef2ff)',border:'1px solid #c7d2fe',borderRadius:12,padding:'10px 14px',margin:'10px 0',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontWeight:800,color:'#3730a3',fontSize:12,textTransform:'uppercase',letterSpacing:'0.05em'}}>Grand Total</span>
              <span style={{fontWeight:900,color:'#1e293b',fontSize:18}}>{idr(receipt.grand_total)}</span>
            </div>

            <Row label="Dibayar" value={idr(receipt.paid_amount)} color="#2563eb"/>
            {Number(receipt.change_amount) >= 0 && (
              <Row label="Kembalian" value={idr(receipt.change_amount)} color="#059669" big/>
            )}

            <Dash/>

            <div style={{textAlign:'center',paddingBottom:12}}>
              <div style={{color:'#64748b',fontSize:10,fontWeight:600,marginBottom:4}}>Terima kasih telah berbelanja!</div>
              <div style={{color:'#94a3b8',fontSize:9}}>Barang yang sudah dibeli tidak dapat dikembalikan.</div>
              <div style={{color:'#cbd5e1',fontSize:9,marginTop:6,fontFamily:'monospace'}}>{BRAND} · {TAGLINE}</div>
              <div style={{display:'flex',justifyContent:'center',gap:3,marginTop:8}}>
                {Array(18).fill(0).map((_,i) => <div key={i} style={{width:3,height:3,borderRadius:'50%',background:'#e2e8f0'}}/>)}
              </div>
            </div>
          </div>
        </div>

        <button onClick={onClose} style={{width:'100%',marginTop:10,padding:'10px',background:'transparent',color:'rgba(255,255,255,0.35)',border:'none',cursor:'pointer',fontSize:12,transition:'color 0.2s'}}
          onMouseEnter={e=>e.target.style.color='rgba(255,255,255,0.7)'}
          onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.35)'}
        >Tutup</button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function DashboardContainer() {
  const navigate = useNavigate();

  // ── State ──────────────────────────────────────────────────────────────────
  const [activeMenu, setActiveMenu]     = useState('kasir');
  const [products, setProducts]         = useState([]);
  const [cart, setCart]                 = useState([]);
  const [searchQuery, setSearchQuery]   = useState('');
  const [activeCategory, setCategory]   = useState('Semua');
  const [discount, setDiscount]         = useState(0);
  const [paidAmount, setPaidAmount]     = useState(0);
  const [paymentMethod, setPayment]     = useState('cash');
  const [loading, setLoading]           = useState(false);
  const [checkoutLoading, setCkLoading] = useState(false);
  const [showReceipt, setShowReceipt]   = useState(false);
  const [currentReceipt, setReceipt]    = useState(null);
  const [error, setError]               = useState('');
  const [now, setNow]                   = useState(new Date());

  const user = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user') || localStorage.getItem('apexpos_user') || '{}'); }
    catch { return {}; }
  }, []);

  const token = localStorage.getItem('token') || localStorage.getItem('apexpos_token') || '';
  const headers = { Authorization: `Bearer ${token}` };

  // ── Clock ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // ── Fetch Products ─────────────────────────────────────────────────────────
  const fetchProducts = async () => {
    setLoading(true); setError('');
    try {
      const res = await axios.get(`${API_BASE}/api/products`, { headers });
      const list = res.data?.data || res.data?.products || [];
      const enriched = list.map((p, i) => ({
        ...p,
        _color: CARD_COLORS[i % CARD_COLORS.length],
        _emoji: EMOJIS[i % EMOJIS.length],
        _stock: p.inventories?.[0]?.stock ?? p.stock ?? 0,
        _minStock: p.inventories?.[0]?.minimum_stock ?? p.minimum_stock ?? 5,
      }));
      setProducts(enriched);
    } catch (e) {
      if (e.response?.status === 401) { navigate('/'); return; }
      setError('Gagal sinkronisasi database MySQL. Pastikan Laravel berjalan di port 8000.');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    if (!token) { navigate('/'); return; }
    fetchProducts();
  }, []); // eslint-disable-line

  // ── Categories ─────────────────────────────────────────────────────────────
  const categories = useMemo(() => {
    const cats = [...new Set(products.map(p => p.category).filter(Boolean))];
    return ['Semua', ...cats];
  }, [products]);

  // ── Filtered Products ──────────────────────────────────────────────────────
  const filtered = useMemo(() => products.filter(p => {
    const q = searchQuery.toLowerCase();
    const matchQ = p.name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q);
    const matchC = activeCategory === 'Semua' || p.category === activeCategory;
    return matchQ && matchC;
  }), [products, searchQuery, activeCategory]);

  // ── Cart Ops ───────────────────────────────────────────────────────────────
  const addToCart = (product) => {
    if (product._stock <= 0) return;
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id);
      if (ex) {
        if (ex.quantity >= product._stock) return prev;
        return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => setCart(prev =>
    prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i).filter(i => i.quantity > 0)
  );

  const deleteItem = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const setQty = (id, v) => {
    const n = parseInt(v) || 0;
    if (n <= 0) { deleteItem(id); return; }
    const max = products.find(p => p.id === id)?._stock ?? 99;
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.min(n, max) } : i));
  };

  // ── Financial Calc ─────────────────────────────────────────────────────────
  const subtotal      = useMemo(() => cart.reduce((a, i) => a + i.selling_price * i.quantity, 0), [cart]);
  const discAmt       = Math.min(parseFloat(discount) || 0, subtotal);
  const taxable       = Math.max(0, subtotal - discAmt);
  const taxAmt        = Math.round(taxable * TAX);
  const grandTotal    = taxable + taxAmt;
  const change        = parseFloat(paidAmount) - grandTotal;
  const itemCount     = cart.reduce((a, i) => a + i.quantity, 0);

  // ── Checkout ───────────────────────────────────────────────────────────────
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'cash' && change < 0) return;
    setCkLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/transactions/checkout`, {
        payment_method: paymentMethod === 'cash' ? 'cash' : 'transfer',
        paid_amount: paymentMethod === 'cash' ? parseFloat(paidAmount) : grandTotal,
        discount_amount: discAmt,
        items: cart.map(i => ({ product_id: i.id, quantity: i.quantity })),
      }, { headers });

      const d = res.data;
      if (d.status === 'success' || d.success) {
        setReceipt({ ...(d.receipt || d.data?.receipt || {}), items: d.data?.items || [], outlet: d.data?.receipt?.outlet });
        setShowReceipt(true);
        setCart([]); setDiscount(0); setPaidAmount(0);
        fetchProducts();
      }
    } catch (e) {
      const msg = e.response?.data?.message || e.response?.data?.errors
        ? Object.values(e.response.data.errors || {})[0]?.[0]
        : 'Transaksi gagal diproses.';
      setError(typeof msg === 'string' ? msg : 'Transaksi gagal.');
      setTimeout(() => setError(''), 4000);
    } finally { setCkLoading(false); }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  // ─────────────────────────────────────────────────────────────────────────
  // NAV CONFIG
  // ─────────────────────────────────────────────────────────────────────────
  const NAV = [
    { id:'kasir',      label:'Kasir / POS',       Icon:IconPOS    },
    { id:'dashboard',  label:'Dashboard',          Icon:IconChart  },
    { id:'logistik',   label:'Logistik & Stok',    Icon:IconBox    },
    { id:'laporan',    label:'Laporan Finansial',  Icon:IconReport },
    { id:'pengaturan', label:'Pengaturan Sistem',  Icon:IconGear   },
  ];

  const userInitial = (user.name || 'U').charAt(0).toUpperCase();

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div style={{display:'flex',height:'100vh',background:'#080813',overflow:'hidden',fontFamily:"'Plus Jakarta Sans','Inter',system-ui,sans-serif",color:'#e2e8f0'}}>

      {/* ══════════════════════════════════════════════════════════
          SIDEBAR
          ══════════════════════════════════════════════════════════ */}
      <aside style={{width:230,background:'linear-gradient(180deg,#0d0d1f 0%,#0a0a1a 100%)',borderRight:'1px solid rgba(255,255,255,0.05)',display:'flex',flexDirection:'column',flexShrink:0,boxShadow:'4px 0 32px rgba(0,0,0,0.4)'}}>

        {/* Logo */}
        <div style={{padding:'22px 20px 18px',borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:36,height:36,borderRadius:12,background:'linear-gradient(135deg,#7c3aed,#4f46e5)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900,color:'white',fontSize:16,flexShrink:0,boxShadow:'0 0 20px rgba(124,58,237,0.5)'}}>N</div>
            <div>
              <div style={{fontWeight:800,fontSize:14,color:'white',lineHeight:1.2}}>{BRAND}</div>
              <div style={{fontSize:9,color:'rgba(255,255,255,0.3)',textTransform:'uppercase',letterSpacing:'0.15em',marginTop:1}}>{TAGLINE}</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{flex:1,padding:'12px 10px',display:'flex',flexDirection:'column',gap:2,overflowY:'auto'}}>
          {NAV.map(({ id, label, Icon }) => {
            const active = activeMenu === id;
            return (
              <button
                key={id}
                onClick={() => setActiveMenu(id)}
                style={{display:'flex',alignItems:'center',gap:11,padding:'10px 12px',borderRadius:12,border:'none',cursor:'pointer',transition:'all 0.18s ease',textAlign:'left',width:'100%',
                  background: active ? 'linear-gradient(135deg,rgba(124,58,237,0.25),rgba(79,70,229,0.15))' : 'transparent',
                  color: active ? '#a78bfa' : '#64748b',
                  borderLeft: active ? '2px solid #7c3aed' : '2px solid transparent',
                  boxShadow: active ? '0 0 20px rgba(124,58,237,0.1)' : 'none',
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background='rgba(255,255,255,0.04)'; e.currentTarget.style.color='#94a3b8'; }}}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#64748b'; }}}
              >
                <span style={{opacity: active ? 1 : 0.6, flexShrink:0, color: active ? '#a78bfa' : 'inherit'}}>
                  <Icon s={17}/>
                </span>
                <span style={{fontSize:13,fontWeight: active ? 700 : 500}}>{label}</span>
                {active && <div style={{marginLeft:'auto',width:5,height:5,borderRadius:'50%',background:'#7c3aed',boxShadow:'0 0 8px #7c3aed'}}/>}
              </button>
            );
          })}
        </nav>

        {/* Live Status */}
        <div style={{padding:'10px 14px',borderTop:'1px solid rgba(255,255,255,0.04)',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
          <div style={{display:'flex',alignItems:'center',gap:7,background:'rgba(16,185,129,0.08)',border:'1px solid rgba(16,185,129,0.12)',borderRadius:8,padding:'6px 10px'}}>
            <div style={{width:6,height:6,borderRadius:'50%',background:'#10b981',animation:'pulse 2s infinite',boxShadow:'0 0 8px #10b981'}}/>
            <span style={{fontSize:10,color:'rgba(16,185,129,0.8)',fontWeight:600}}>API Online</span>
            <span style={{marginLeft:'auto',fontSize:9,color:'rgba(255,255,255,0.2)',fontFamily:'monospace'}}>{now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</span>
          </div>
        </div>

        {/* User */}
        <div style={{padding:'12px 10px'}}>
          <div style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',background:'rgba(255,255,255,0.03)',borderRadius:12,border:'1px solid rgba(255,255,255,0.05)',marginBottom:8}}>
            <div style={{width:30,height:30,borderRadius:9,background:'linear-gradient(135deg,#7c3aed,#4f46e5)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:800,fontSize:13,flexShrink:0}}>
              {userInitial}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{color:'white',fontWeight:700,fontSize:12,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user.name||'Kasir'}</div>
              <div style={{color:'#475569',fontSize:10,textTransform:'capitalize'}}>{user.role||'kasir'}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{width:'100%',padding:'8px',background:'rgba(239,68,68,0.06)',color:'rgba(239,68,68,0.7)',border:'1px solid rgba(239,68,68,0.12)',borderRadius:10,cursor:'pointer',fontSize:11,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',gap:6,transition:'all 0.2s'}}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.12)';e.currentTarget.style.color='#ef4444';}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.06)';e.currentTarget.style.color='rgba(239,68,68,0.7)';}}
          >
            <IconLogout s={13}/> Keluar dari Sistem
          </button>
        </div>
      </aside>

      {/* ══════════════════════════════════════════════════════════
          MAIN CONTENT AREA
          ══════════════════════════════════════════════════════════ */}
      <div style={{flex:1,display:'flex',overflow:'hidden'}}>

        {/* ──────────────────────────────────────────
            VIEW: KASIR
            ────────────────────────────────────────── */}
        {activeMenu === 'kasir' && (
          <>
            {/* Product Catalog Column */}
            <div style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden',minWidth:0}}>

              {/* Top Bar */}
              <div style={{padding:'16px 24px',background:'rgba(255,255,255,0.02)',borderBottom:'1px solid rgba(255,255,255,0.05)',display:'flex',alignItems:'center',gap:16,flexShrink:0}}>
                <div style={{flex:1}}>
                  <h1 style={{fontWeight:800,fontSize:16,color:'white',margin:0}}>Mesin Kasir</h1>
                  <p style={{fontSize:11,color:'#475569',margin:0,marginTop:2}}>
                    {now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
                  </p>
                </div>
                {/* Search */}
                <div style={{position:'relative',width:260}}>
                  <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'#475569'}}><IconSearch/></span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e=>setSearchQuery(e.target.value)}
                    placeholder="Cari produk atau SKU…"
                    style={{width:'100%',paddingLeft:38,paddingRight:14,paddingTop:9,paddingBottom:9,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:12,color:'white',fontSize:12,outline:'none',boxSizing:'border-box',fontFamily:'inherit',transition:'border-color 0.2s'}}
                    onFocus={e=>e.target.style.borderColor='rgba(124,58,237,0.5)'}
                    onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.08)'}
                  />
                </div>
                {/* Refresh */}
                <button
                  onClick={fetchProducts}
                  disabled={loading}
                  style={{display:'flex',alignItems:'center',gap:6,padding:'9px 16px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:12,color:'#94a3b8',cursor:'pointer',fontSize:12,fontWeight:600,transition:'all 0.2s'}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(124,58,237,0.4)';e.currentTarget.style.color='#a78bfa';}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.color='#94a3b8';}}
                >
                  <span style={{display:'inline-block',animation:loading?'spin 1s linear infinite':'none'}}><IconRefresh/></span>
                  {!loading && 'Refresh'}
                </button>
              </div>

              {/* Category Chips */}
              <div style={{padding:'10px 24px',borderBottom:'1px solid rgba(255,255,255,0.04)',display:'flex',gap:8,overflowX:'auto',flexShrink:0}}>
                {categories.map(cat => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      style={{padding:'5px 14px',borderRadius:99,border:'none',cursor:'pointer',fontSize:11,fontWeight:700,whiteSpace:'nowrap',transition:'all 0.15s',
                        background: active ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'rgba(255,255,255,0.04)',
                        color: active ? 'white' : '#64748b',
                        boxShadow: active ? '0 4px 16px rgba(124,58,237,0.3)' : 'none',
                      }}
                    >{cat}</button>
                  );
                })}
                <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:12,fontSize:11,color:'#334155',flexShrink:0}}>
                  <span>{products.filter(p=>p._stock<=0).length} habis</span>
                  <span style={{color:'#1e2a3a'}}>·</span>
                  <span>{products.filter(p=>p._stock>0&&p._stock<=p._minStock).length} restock</span>
                  <span style={{color:'#1e2a3a'}}>·</span>
                  <span style={{color:'#475569'}}>{filtered.length} produk</span>
                </div>
              </div>

              {/* Product Grid */}
              <div style={{flex:1,overflowY:'auto',padding:24}}>
                {error && (
                  <div style={{padding:'12px 16px',background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:12,color:'#f87171',fontSize:12,fontWeight:600,marginBottom:16,display:'flex',alignItems:'center',gap:8}}>
                    <IconWarn s={14}/> {error}
                  </div>
                )}

                {loading ? (
                  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(170px,1fr))',gap:16}}>
                    {Array(8).fill(0).map((_,i) => <Skeleton key={i}/>)}
                  </div>
                ) : filtered.length === 0 ? (
                  <EmptyState onRetry={fetchProducts}/>
                ) : (
                  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(170px,1fr))',gap:16}}>
                    {filtered.map((product, idx) => {
                      const inCart   = cart.find(i => i.id === product.id);
                      const outStock = product._stock <= 0;
                      const critical = product._stock > 0 && product._stock <= product._minStock;
                      const [c1, c2] = product._color;

                      return (
                        <div
                          key={product.id}
                          onClick={() => !outStock && addToCart(product)}
                          style={{
                            background: inCart ? `linear-gradient(145deg,rgba(${hexToRgb(c1)},0.12),rgba(${hexToRgb(c2)},0.06))` : 'rgba(255,255,255,0.025)',
                            border: inCart ? `2px solid ${c1}55` : '2px solid rgba(255,255,255,0.06)',
                            borderRadius:16,
                            overflow:'hidden',
                            cursor: outStock ? 'not-allowed' : 'pointer',
                            opacity: outStock ? 0.5 : 1,
                            transition:'all 0.2s ease',
                            transform:'translateY(0)',
                          }}
                          onMouseEnter={e => { if (!outStock) { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 12px 30px rgba(${hexToRgb(c1)},0.2)`; }}}
                          onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; }}
                        >
                          {/* Card Image Area */}
                          <div style={{height:90,background:`linear-gradient(135deg,${c1},${c2})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,position:'relative'}}>
                            {product._emoji}
                            {inCart && (
                              <div style={{position:'absolute',top:8,right:8,width:22,height:22,borderRadius:'50%',background:'white',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:900,color:c1,boxShadow:'0 2px 8px rgba(0,0,0,0.3)'}}>
                                {inCart.quantity}
                              </div>
                            )}
                            <div style={{position:'absolute',bottom:6,left:6,padding:'2px 8px',borderRadius:99,fontSize:9,fontWeight:700,display:'flex',alignItems:'center',gap:4,
                              background: outStock ? 'rgba(239,68,68,0.9)' : critical ? 'rgba(245,158,11,0.9)' : 'rgba(0,0,0,0.4)',
                              color: 'white',
                              backdropFilter:'blur(4px)',
                            }}>
                              {outStock ? '⛔ Habis' : critical ? <><IconWarn s={9}/> Restock</> : `${product._stock} pcs`}
                            </div>
                          </div>

                          {/* Card Body */}
                          <div style={{padding:'12px 14px'}}>
                            <div style={{fontSize:9,fontWeight:700,color:c1,background:`rgba(${hexToRgb(c1)},0.12)`,display:'inline-block',padding:'2px 7px',borderRadius:99,marginBottom:5,textTransform:'uppercase',letterSpacing:'0.08em'}}>
                              {product.sku}
                            </div>
                            <div style={{fontSize:13,fontWeight:700,color:'#e2e8f0',lineHeight:1.3,marginBottom:8,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',minHeight:36}}>
                              {product.name}
                            </div>
                            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                              <span style={{fontSize:14,fontWeight:900,color:'white'}}>{idr(product.selling_price)}</span>
                              {product.category && (
                                <span style={{fontSize:9,background:'rgba(255,255,255,0.06)',color:'#64748b',padding:'2px 7px',borderRadius:99,fontWeight:600}}>{product.category}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom bar */}
              <div style={{padding:'8px 24px',borderTop:'1px solid rgba(255,255,255,0.04)',display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:10,color:'#1e2a3a',flexShrink:0}}>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <div style={{width:5,height:5,borderRadius:'50%',background:'#10b981',boxShadow:'0 0 6px #10b981'}}/>
                  <span style={{color:'#334155'}}>Nexora POS API · Laravel 12 · Sanctum</span>
                </div>
                <span style={{fontFamily:'monospace',color:'#334155'}}>{now.toLocaleTimeString('id-ID')}</span>
              </div>
            </div>

            {/* ──────────────────────────────────
                CHECKOUT PANEL
                ────────────────────────────────── */}
            <div style={{width:340,background:'#0a0a1a',borderLeft:'1px solid rgba(255,255,255,0.05)',display:'flex',flexDirection:'column',flexShrink:0}}>

              {/* Panel Header */}
              <div style={{padding:'16px 18px',borderBottom:'1px solid rgba(255,255,255,0.05)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <div>
                  <div style={{fontWeight:800,fontSize:13,color:'white'}}>Panel Checkout</div>
                  <div style={{fontSize:10,color:'#475569',marginTop:1}}>
                    {itemCount > 0 ? `${itemCount} item · ${cart.length} SKU` : 'Pilih produk dari katalog'}
                  </div>
                </div>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    style={{padding:'5px 10px',background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.15)',color:'rgba(239,68,68,0.7)',borderRadius:8,cursor:'pointer',fontSize:10,fontWeight:700,display:'flex',alignItems:'center',gap:4,transition:'all 0.2s'}}
                    onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.15)';e.currentTarget.style.color='#ef4444';}}
                    onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.08)';e.currentTarget.style.color='rgba(239,68,68,0.7)';}}
                  >
                    <IconTrash s={11}/> Kosongkan
                  </button>
                )}
              </div>

              {/* Cart Items */}
              <div style={{flex:1,overflowY:'auto',padding:'12px 14px',display:'flex',flexDirection:'column',gap:8}}>
                {cart.length === 0 ? (
                  <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12,textAlign:'center',padding:24}}>
                    <div style={{width:64,height:64,borderRadius:18,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28}}>🛒</div>
                    <div>
                      <div style={{color:'#475569',fontWeight:700,fontSize:13}}>Keranjang Kosong</div>
                      <div style={{color:'#334155',fontSize:11,marginTop:4}}>Klik produk untuk menambahkan</div>
                    </div>
                  </div>
                ) : cart.map(item => (
                  <div key={item.id} style={{display:'flex',alignItems:'center',gap:10,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,padding:'10px 12px',transition:'border-color 0.2s'}}
                    onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'}
                    onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.06)'}
                  >
                    {/* Mini icon */}
                    <div style={{width:32,height:32,borderRadius:9,background:`linear-gradient(135deg,${item._color[0]},${item._color[1]})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,flexShrink:0}}>
                      {item._emoji}
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:700,color:'#e2e8f0',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{item.name}</div>
                      <div style={{fontSize:11,fontWeight:800,color:item._color[0],marginTop:1}}>{idr(item.selling_price)}</div>
                    </div>
                    {/* Qty stepper */}
                    <div style={{display:'flex',alignItems:'center',gap:4,flexShrink:0}}>
                      <button onClick={() => removeFromCart(item.id)} style={{width:22,height:22,borderRadius:6,background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',color:'#94a3b8',cursor:'pointer',fontWeight:900,fontSize:13,display:'flex',alignItems:'center',justifyContent:'center',transition:'all 0.15s'}}
                        onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.15)';e.currentTarget.style.color='#f87171';}}
                        onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.06)';e.currentTarget.style.color='#94a3b8';}}
                      >−</button>
                      <input type="number" value={item.quantity} onChange={e=>setQty(item.id,e.target.value)} min="0" max={item._stock}
                        style={{width:28,height:22,textAlign:'center',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:6,color:'white',fontWeight:900,fontSize:11,outline:'none',fontFamily:'inherit'}}
                      />
                      <button onClick={() => addToCart(item)} style={{width:22,height:22,borderRadius:6,background:'linear-gradient(135deg,rgba(124,58,237,0.3),rgba(79,70,229,0.2))',border:'1px solid rgba(124,58,237,0.3)',color:'#a78bfa',cursor:'pointer',fontWeight:900,fontSize:13,display:'flex',alignItems:'center',justifyContent:'center',transition:'all 0.15s'}}
                        onMouseEnter={e=>{e.currentTarget.style.background='linear-gradient(135deg,#7c3aed,#4f46e5)';e.currentTarget.style.color='white';}}
                        onMouseLeave={e=>{e.currentTarget.style.background='linear-gradient(135deg,rgba(124,58,237,0.3),rgba(79,70,229,0.2))';e.currentTarget.style.color='#a78bfa';}}
                      >+</button>
                      <button onClick={() => deleteItem(item.id)} style={{width:22,height:22,borderRadius:6,background:'transparent',border:'none',color:'rgba(255,255,255,0.15)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'color 0.15s'}}
                        onMouseEnter={e=>e.currentTarget.style.color='#f87171'}
                        onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.15)'}
                      ><IconTrash/></button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Financial Summary & CTA */}
              <div style={{borderTop:'1px solid rgba(255,255,255,0.05)',padding:'16px 16px 16px',display:'flex',flexDirection:'column',gap:12,flexShrink:0}}>

                {/* Breakdown */}
                <div style={{display:'flex',flexDirection:'column',gap:8}}>
                  {/* Row helper */}
                  {[
                    {label:'Subtotal', value: idr(subtotal), color:'#94a3b8'},
                  ].map(r => (
                    <div key={r.label} style={{display:'flex',justifyContent:'space-between',fontSize:12,color:r.color}}>
                      <span>{r.label}</span><span style={{fontWeight:700,color:'#cbd5e1'}}>{r.value}</span>
                    </div>
                  ))}

                  {/* Discount row */}
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:12}}>
                    <span style={{color:'#94a3b8'}}>Diskon (Rp)</span>
                    <input type="number" value={discount||''} onChange={e=>setDiscount(Number(e.target.value))} placeholder="0" min="0"
                      style={{width:90,padding:'4px 10px',textAlign:'right',background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:8,color:'#f87171',fontWeight:800,fontSize:12,outline:'none',fontFamily:'inherit'}}
                      onFocus={e=>e.target.style.borderColor='rgba(239,68,68,0.5)'}
                      onBlur={e=>e.target.style.borderColor='rgba(239,68,68,0.2)'}
                    />
                  </div>

                  <div style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                    <span style={{color:'#94a3b8'}}>PPN 11%</span>
                    <span style={{color:'#f59e0b',fontWeight:700}}>+ {idr(taxAmt)}</span>
                  </div>
                </div>

                {/* Grand Total Box */}
                <div style={{background:'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(79,70,229,0.12))',border:'1px solid rgba(124,58,237,0.25)',borderRadius:14,padding:'14px 16px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div>
                    <div style={{fontSize:9,fontWeight:800,color:'rgba(167,139,250,0.7)',textTransform:'uppercase',letterSpacing:'0.15em'}}>Grand Total</div>
                    <div style={{fontSize:22,fontWeight:900,color:'white',marginTop:2}}>{idr(grandTotal)}</div>
                  </div>
                  <div style={{textAlign:'right',fontSize:10,color:'rgba(255,255,255,0.25)'}}>
                    <div>{itemCount} item</div>
                    <div>{cart.length} SKU</div>
                  </div>
                </div>

                {/* Payment Method */}
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                  {[
                    {val:'cash',    icon:'💵', label:'Tunai'},
                    {val:'cashless',icon:'📱', label:'QRIS'},
                  ].map(opt => {
                    const active = paymentMethod === opt.val;
                    return (
                      <button key={opt.val} onClick={() => { setPayment(opt.val); setPaidAmount(0); }}
                        style={{padding:'9px 12px',border:active ? 'none' : '1px solid rgba(255,255,255,0.08)',borderRadius:12,cursor:'pointer',fontSize:12,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',gap:6,transition:'all 0.2s',
                          background: active ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'rgba(255,255,255,0.04)',
                          color: active ? 'white' : '#64748b',
                          boxShadow: active ? '0 4px 16px rgba(124,58,237,0.35)' : 'none',
                        }}
                      >{opt.icon} {opt.label}</button>
                    );
                  })}
                </div>

                {/* Cash Input */}
                {paymentMethod === 'cash' && (
                  <div style={{display:'flex',flexDirection:'column',gap:8}}>
                    <label style={{fontSize:11,fontWeight:700,color:'#475569',textTransform:'uppercase',letterSpacing:'0.1em'}}>Uang Diterima</label>
                    <input type="number" value={paidAmount||''} onChange={e=>setPaidAmount(Number(e.target.value))} placeholder={`Min. ${idr(grandTotal)}`} min="0"
                      style={{width:'100%',padding:'10px 14px',textAlign:'right',background: change>=0&&paidAmount>0 ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.04)',border: change>=0&&paidAmount>0 ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(255,255,255,0.08)',borderRadius:12,color: change>=0&&paidAmount>0 ? '#10b981' : 'white',fontWeight:900,fontSize:15,outline:'none',fontFamily:'inherit',boxSizing:'border-box',transition:'all 0.2s'}}
                      onFocus={e=>e.target.style.borderColor='rgba(124,58,237,0.5)'}
                      onBlur={e=>e.target.style.borderColor=change>=0&&paidAmount>0?'rgba(16,185,129,0.3)':'rgba(255,255,255,0.08)'}
                    />
                    {paidAmount > 0 && (
                      <div style={{display:'flex',justifyContent:'space-between',padding:'8px 12px',borderRadius:10,background: change>=0?'rgba(16,185,129,0.08)':'rgba(239,68,68,0.08)',border:`1px solid ${change>=0?'rgba(16,185,129,0.2)':'rgba(239,68,68,0.2)'}`}}>
                        <span style={{fontSize:12,fontWeight:700,color:change>=0?'#10b981':'#f87171'}}>{change>=0?'💚 Kembalian':'❌ Kekurangan'}</span>
                        <span style={{fontSize:13,fontWeight:900,color:change>=0?'#10b981':'#f87171'}}>{idr(Math.abs(change))}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div style={{padding:'8px 12px',background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:10,color:'#f87171',fontSize:11,fontWeight:600,display:'flex',gap:6,alignItems:'flex-start'}}>
                    <IconWarn s={13}/> {error}
                  </div>
                )}

                {/* CTA Button */}
                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading || cart.length===0 || (paymentMethod==='cash' && (paidAmount<=0||change<0))}
                  style={{
                    width:'100%',padding:'14px',borderRadius:14,border:'none',cursor: cart.length===0||checkoutLoading?'not-allowed':'pointer',
                    background: cart.length===0 ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg,#10b981,#059669)',
                    color: cart.length===0 ? '#334155' : 'white',
                    fontWeight:900,fontSize:13,letterSpacing:'0.08em',textTransform:'uppercase',
                    boxShadow: cart.length>0 ? '0 8px 24px rgba(16,185,129,0.35)' : 'none',
                    transition:'all 0.2s',
                    display:'flex',alignItems:'center',justifyContent:'center',gap:8,
                    opacity: (checkoutLoading||(paymentMethod==='cash'&&paidAmount>0&&change<0)) ? 0.5 : 1,
                  }}
                >
                  {checkoutLoading ? (
                    <><span style={{animation:'spin 1s linear infinite',display:'inline-block'}}>⟳</span> Memproses…</>
                  ) : (
                    <><IconPrint s={14}/> Proses Transaksi Riil</>
                  )}
                </button>
              </div>
            </div>
          </>
        )}

        {/* ──────────────────────────────────────────
            VIEW: DASHBOARD ANALYTICS
            ────────────────────────────────────────── */}
        {activeMenu === 'dashboard' && (
          <div style={{flex:1,overflowY:'auto',padding:32}}>
            <div style={{marginBottom:24}}>
              <h2 style={{fontWeight:800,fontSize:22,color:'white',margin:0}}>Dashboard Analytics</h2>
              <p style={{fontSize:12,color:'#475569',margin:0,marginTop:4}}>Indikator performa komersial multi-outlet Nexora POS</p>
            </div>

            {/* KPI Cards */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:24}}>
              {[
                {label:'Gross Revenue', value:'Rp 24.500.000', delta:'+12%', icon:'💰', grad:['#7c3aed','#4f46e5'], hint:'Siklus Fiskal Berjalan'},
                {label:'Total Transaksi', value:'1.234 Invoice', delta:'+8%', icon:'🧾', grad:['#0ea5e9','#0284c7'], hint:'Integrasi Multi-Tenant'},
                {label:'Kewajiban PPN 11%', value:'Rp 2.695.000', delta:'Normal', icon:'🏛️', grad:['#f59e0b','#d97706'], hint:'UU HPP Terverifikasi'},
              ].map((kpi, i) => (
                <div key={i} style={{background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:20,padding:24,position:'relative',overflow:'hidden'}}>
                  <div style={{position:'absolute',top:-20,right:-20,width:80,height:80,borderRadius:'50%',background:`linear-gradient(135deg,${kpi.grad[0]}22,${kpi.grad[1]}11)`}}/>
                  <div style={{width:44,height:44,borderRadius:14,background:`linear-gradient(135deg,${kpi.grad[0]},${kpi.grad[1]})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,marginBottom:16,boxShadow:`0 4px 16px ${kpi.grad[0]}44`}}>{kpi.icon}</div>
                  <div style={{fontSize:11,color:'#64748b',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:6}}>{kpi.label}</div>
                  <div style={{fontSize:22,fontWeight:900,color:'white',marginBottom:6}}>{kpi.value}</div>
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    <span style={{fontSize:11,fontWeight:700,color:kpi.grad[0]}}>▲ {kpi.delta}</span>
                    <span style={{fontSize:10,color:'#334155'}}>{kpi.hint}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Revenue Bar Chart (CSS) */}
            <div style={{background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:20,padding:24}}>
              <h3 style={{fontWeight:800,fontSize:14,color:'white',marginBottom:16}}>Tren Penjualan — 7 Hari Terakhir</h3>
              <div style={{display:'flex',alignItems:'flex-end',gap:12,height:120}}>
                {[65,80,45,90,70,55,100].map((v,i) => (
                  <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:6}}>
                    <div style={{width:'100%',background:`linear-gradient(180deg,#7c3aed,#4f46e5)`,borderRadius:'6px 6px 0 0',height:`${v}%`,transition:'height 0.5s ease',boxShadow:'0 -4px 12px rgba(124,58,237,0.3)',minHeight:4}}/>
                    <span style={{fontSize:9,color:'#334155',fontWeight:600}}>
                      {['Sen','Sel','Rab','Kam','Jum','Sab','Min'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ──────────────────────────────────────────
            VIEW: LOGISTIK
            ────────────────────────────────────────── */}
        {activeMenu === 'logistik' && (
          <div style={{flex:1,overflowY:'auto',padding:32}}>
            <div style={{marginBottom:24}}>
              <h2 style={{fontWeight:800,fontSize:22,color:'white',margin:0}}>Logistik & Mutasi Stok</h2>
              <p style={{fontSize:12,color:'#475569',margin:0,marginTop:4}}>Audit trail perpindahan inventori antar-outlet</p>
            </div>
            <div style={{background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:20,overflow:'hidden'}}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{background:'rgba(255,255,255,0.03)'}}>
                    {['SKU / Produk','Asal Outlet','Tujuan Outlet','Qty Mutasi','Status'].map(h => (
                      <th key={h} style={{padding:'12px 16px',textAlign:'left',fontSize:10,fontWeight:800,color:'#475569',textTransform:'uppercase',letterSpacing:'0.1em',borderBottom:'1px solid rgba(255,255,255,0.05)'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {sku:'KPS-888',name:'Kopi Susu Aren',from:'Gudang Pusat',to:'Toko Cirebon',qty:20,status:'COMPLETED',color:'#10b981'},
                    {sku:'RTG-001',name:'Roti Tawar Gandum',from:'Gudang Pusat',to:'Toko Bandung',qty:50,status:'IN TRANSIT',color:'#f59e0b'},
                    {sku:'CRW-002',name:'Croissant Keju',from:'Gudang Pusat',to:'Toko Jakarta',qty:30,status:'PENDING',color:'#64748b'},
                  ].map((row,i) => (
                    <tr key={i} style={{borderBottom:'1px solid rgba(255,255,255,0.04)'}}
                      onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                    >
                      <td style={{padding:'14px 16px'}}>
                        <div style={{fontSize:11,fontWeight:700,color:'#7c3aed',marginBottom:2}}>{row.sku}</div>
                        <div style={{fontSize:12,fontWeight:600,color:'#e2e8f0'}}>{row.name}</div>
                      </td>
                      <td style={{padding:'14px 16px',fontSize:12,color:'#94a3b8'}}>{row.from}</td>
                      <td style={{padding:'14px 16px',fontSize:12,color:'#94a3b8'}}>{row.to}</td>
                      <td style={{padding:'14px 16px',fontSize:14,fontWeight:900,color:'#a78bfa'}}>{row.qty} unit</td>
                      <td style={{padding:'14px 16px'}}>
                        <span style={{padding:'3px 10px',borderRadius:99,fontSize:10,fontWeight:700,background:`${row.color}15`,color:row.color,border:`1px solid ${row.color}30`}}>{row.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ──────────────────────────────────────────
            VIEW: LAPORAN
            ────────────────────────────────────────── */}
        {activeMenu === 'laporan' && (
          <div style={{flex:1,overflowY:'auto',padding:32}}>
            <div style={{marginBottom:24}}>
              <h2 style={{fontWeight:800,fontSize:22,color:'white',margin:0}}>Laporan Finansial</h2>
              <p style={{fontSize:12,color:'#475569',margin:0,marginTop:4}}>Jurnal transaksi & audit trail pembukuan komersial</p>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:16}}>
              {[
                {title:'Rekapitulasi Harian',desc:'Total penjualan hari ini berdasarkan timestamp transaksi',icon:'📋',value:'Rp 3.250.000'},
                {title:'Pajak Terhimpun',desc:'Akumulasi PPN 11% dari seluruh transaksi bulan berjalan',icon:'🏛️',value:'Rp 357.500'},
                {title:'Diskon Diberikan',desc:'Total nilai diskon yang diaplikasikan ke pembeli',icon:'🎫',value:'Rp 125.000'},
                {title:'Invoice Diterbitkan',desc:'Jumlah nota penjualan yang berhasil diproses kasir',icon:'🧾',value:'89 Invoice'},
              ].map((card,i) => (
                <div key={i} style={{background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:20,padding:24}}>
                  <div style={{fontSize:24,marginBottom:12}}>{card.icon}</div>
                  <div style={{fontSize:11,color:'#64748b',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:4}}>{card.title}</div>
                  <div style={{fontSize:20,fontWeight:900,color:'white',marginBottom:6}}>{card.value}</div>
                  <div style={{fontSize:11,color:'#334155',lineHeight:1.5}}>{card.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ──────────────────────────────────────────
            VIEW: PENGATURAN
            ────────────────────────────────────────── */}
        {activeMenu === 'pengaturan' && (
          <div style={{flex:1,overflowY:'auto',padding:32}}>
            <div style={{marginBottom:24}}>
              <h2 style={{fontWeight:800,fontSize:22,color:'white',margin:0}}>Pengaturan Sistem</h2>
              <p style={{fontSize:12,color:'#475569',margin:0,marginTop:4}}>Konfigurasi instansi SaaS & kebijakan perpajakan</p>
            </div>
            <div style={{maxWidth:520,display:'flex',flexDirection:'column',gap:16}}>
              {[
                {label:'Nama Instansi Bisnis',value:user.tenant_name||'Apex Bakery & Cafe',locked:false},
                {label:'Subdomain SaaS',value:'apexbakery.nexorapos.id',locked:true},
                {label:'Kebijakan Pajak PPN',value:'11% — UU Harmonisasi Peraturan Perpajakan',locked:true},
                {label:'Versi Platform',value:'Nexora POS v2.0 · Laravel 12 · React 19',locked:true},
              ].map((field,i) => (
                <div key={i} style={{background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:16,padding:20}}>
                  <label style={{display:'block',fontSize:10,fontWeight:800,color:'#475569',textTransform:'uppercase',letterSpacing:'0.12em',marginBottom:10}}>{field.label}</label>
                  <div style={{display:'flex',alignItems:'center',gap:10}}>
                    <input type="text" value={field.value} disabled={field.locked} readOnly={field.locked}
                      style={{flex:1,padding:'10px 14px',background: field.locked ? 'rgba(255,255,255,0.02)' : 'rgba(124,58,237,0.08)',border:`1px solid ${field.locked ? 'rgba(255,255,255,0.06)' : 'rgba(124,58,237,0.25)'}`,borderRadius:10,color: field.locked ? '#475569' : '#e2e8f0',fontWeight:600,fontSize:12,fontFamily:'monospace',outline:'none',cursor: field.locked ? 'not-allowed' : 'text'}}
                    />
                    {field.locked && <span style={{fontSize:10,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:6,padding:'3px 8px',color:'#334155',fontWeight:600,whiteSpace:'nowrap'}}>🔒 Read-only</span>}
                  </div>
                </div>
              ))}
              <div style={{padding:16,background:'rgba(124,58,237,0.08)',border:'1px solid rgba(124,58,237,0.15)',borderRadius:14,display:'flex',gap:12,alignItems:'flex-start'}}>
                <span style={{fontSize:18,flexShrink:0}}>ℹ️</span>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:'#a78bfa',marginBottom:4}}>Tentang Nexora POS</div>
                  <div style={{fontSize:11,color:'#64748b',lineHeight:1.6}}>Platform SaaS POS multi-tenant berbasis RESTful API. Backend Laravel 12 + Sanctum, Frontend React + Vite + Tailwind. Isolated data per tenant via Global Scope.</div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Receipt Modal */}
      {showReceipt && currentReceipt && (
        <ReceiptModal
          receipt={currentReceipt}
          userName={user.name || 'Kasir'}
          onClose={() => { setShowReceipt(false); setReceipt(null); }}
        />
      )}

      {/* Global Keyframe CSS */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.5 } }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 99px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.15); }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: hex to rgb for dynamic rgba() in inline styles
// ─────────────────────────────────────────────────────────────────────────────
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// EMPTY STATE (standalone, exported for use inside component)
// ─────────────────────────────────────────────────────────────────────────────
function EmptyState({ onRetry }) {
  return (
    <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:40,textAlign:'center',height:'100%'}}>
      <div style={{position:'relative',marginBottom:24}}>
        <div style={{width:100,height:100,borderRadius:28,background:'linear-gradient(135deg,rgba(124,58,237,0.12),rgba(79,70,229,0.06))',border:'1px solid rgba(124,58,237,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:44,boxShadow:'0 0 60px rgba(124,58,237,0.1)'}}>📦</div>
        <div style={{position:'absolute',top:-6,right:-6,width:28,height:28,borderRadius:'50%',background:'rgba(245,158,11,0.15)',border:'1px solid rgba(245,158,11,0.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14}}>🔍</div>
      </div>
      <h3 style={{fontWeight:800,fontSize:16,color:'#e2e8f0',marginBottom:8}}>Katalog Produk Kosong</h3>
      <p style={{fontSize:12,color:'#475569',lineHeight:1.7,maxWidth:280,marginBottom:24}}>
        Belum ada produk terdaftar untuk tenant ini. Tambahkan melalui endpoint Laravel atau klik Sinkronisasi.
      </p>
      <button onClick={onRetry} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 22px',background:'linear-gradient(135deg,#7c3aed,#4f46e5)',color:'white',border:'none',borderRadius:12,cursor:'pointer',fontSize:13,fontWeight:700,boxShadow:'0 6px 20px rgba(124,58,237,0.4)',transition:'all 0.2s'}}
        onMouseEnter={e=>e.currentTarget.style.boxShadow='0 8px 28px rgba(124,58,237,0.55)'}
        onMouseLeave={e=>e.currentTarget.style.boxShadow='0 6px 20px rgba(124,58,237,0.4)'}
      >
        <IconRefresh s={14}/> Sinkronisasi Database
      </button>
    </div>
  );
}