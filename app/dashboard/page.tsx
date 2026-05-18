'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, Product } from '../../store/useStore';
import { ShoppingCart, LogOut, Package, CheckCircle, AlertCircle } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  
  // Zustand State
  const { token, logout, cart, addToCart, clearCart, cartTotal } = useStore();
  
  // Local State
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactionStatus, setTransactionStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // 1. Authentication Check & Fetch Products
  useEffect(() => {
    // Kick user out if no token is found
    if (!token) {
      router.push('/');
      return;
    }

    fetchProducts();
  }, [token, router]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
        headers: {
          'Authorization': `Bearer ${token}` // <--- TIKET MASUK JWT!
        }
      });

      if (res.status === 401) {
        // Token expired or invalid
        handleLogout();
        return;
      }

      const data = await res.json();
      setProducts(data || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Checkout Logic (Concurrent processing for multiple items)
  const processCheckout = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    setTransactionStatus(null);

    try {
      const checkoutPromises = cart.map(item => {
        return fetch(`${process.env.NEXT_PUBLIC_API_URL}/checkout`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({
            product_id: item.id,
            quantity: item.cartQuantity
          })
        }).then(async res => {
          if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || `Gagal memproses ${item.name}`);
          }
          return res;
        });
      });

      // Wait for all items to be processed securely by the Go backend
      await Promise.all(checkoutPromises);
      
      setTransactionStatus({ type: 'success', message: 'Transaksi Berhasil! Stok telah dipotong.' });
      clearCart();
      fetchProducts(); // Refresh catalog to get updated stock
      
    } catch (error: any) {
      setTransactionStatus({ type: 'error', message: error.message });
    } finally {
      setIsProcessing(false);
      setTimeout(() => setTransactionStatus(null), 4000); // Clear message after 4s
    }
  };

  const handleLogout = () => {
    logout(); // Hapus token dari Zustand
    router.push('/'); // Kembali ke halaman login
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 font-medium">Memuat Brankas Sistem...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Package size={24} />
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">Global POS</h1>
        </div>
        <button 
          onClick={handleLogout} 
          className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 font-bold rounded-lg transition"
        >
          <LogOut size={18} /> Logout
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* PANEL KIRI: KATALOG PRODUK */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 pb-2 border-b border-slate-200">
            Katalog Produk
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((product) => (
              <div 
                key={product.id} 
                onClick={() => product.stock > 0 && addToCart(product)}
                className={`bg-white rounded-xl shadow-sm border p-5 transition cursor-pointer flex flex-col justify-between
                  ${product.stock === 0 ? 'border-red-200 opacity-60 bg-red-50/50' : 'border-slate-200 hover:shadow-md hover:border-blue-300 active:scale-[0.98]'}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg leading-tight">{product.name}</h3>
                    <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">{product.sku}</span>
                  </div>
                  <p className="text-blue-600 font-extrabold text-xl">Rp {product.price.toLocaleString('id-ID')}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                  <p className={`text-sm font-bold ${product.stock <= 5 ? 'text-red-500' : 'text-emerald-600'}`}>
                    Stok: {product.stock}
                  </p>
                  {product.stock === 0 && <span className="text-xs font-bold text-red-500 bg-red-100 px-2 py-1 rounded">Habis</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PANEL KANAN: KERANJANG & CHECKOUT */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 h-fit sticky top-24">
          <h2 className="text-xl font-bold mb-4 border-b border-slate-200 pb-2 flex items-center justify-between">
            <span>Keranjang</span>
            <ShoppingCart size={20} className="text-blue-600" />
          </h2>
          
          {transactionStatus && (
            <div className={`mb-4 p-3 rounded-lg text-sm font-bold flex items-center gap-2 
              ${transactionStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {transactionStatus.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {transactionStatus.message}
            </div>
          )}

          {cart.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center text-slate-400">
              <ShoppingCart size={48} className="mb-3 opacity-20" />
              <p className="font-medium">Belum ada barang dipilih.</p>
            </div>
          ) : (
            <div className="space-y-4 mb-6 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between items-center border-b border-slate-50 pb-3">
                  <div>
                    <p className="font-bold text-sm text-slate-800">{item.name}</p>
                    <p className="text-xs font-medium text-slate-500 mt-1">Rp {item.price.toLocaleString('id-ID')} x {item.cartQuantity}</p>
                  </div>
                  <span className="font-extrabold text-sm text-blue-600">Rp {(item.price * (item.cartQuantity || 1)).toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-slate-200 pt-4 mt-auto">
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold text-slate-500">Total Pembayaran</span>
              <span className="text-2xl font-black text-slate-800">Rp {cartTotal().toLocaleString('id-ID')}</span>
            </div>
            
            <button 
              onClick={processCheckout}
              disabled={cart.length === 0 || isProcessing}
              className={`w-full py-4 rounded-xl font-extrabold text-white transition shadow-md flex justify-center items-center gap-2
                ${cart.length === 0 || isProcessing ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'}`}
            >
              {isProcessing ? 'Memproses Transaksi...' : 'Bayar Sekarang'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}