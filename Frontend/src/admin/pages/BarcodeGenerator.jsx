import { API_BASE_URL } from "../../config";
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Barcode from "react-barcode";
import { FaPrint, FaSearch, FaBarcode, FaTags, FaBoxOpen, FaTrash, FaPlus, FaCheck } from "react-icons/fa";
import { toast } from "react-toastify";

const BarcodeGenerator = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // New state: List of products selected for printing
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [printMode, setPrintMode] = useState(false);
  const printRef = useRef(null);

  // General settings that apply to all (like size) - kept simple for now
  const [globalSettings, setGlobalSettings] = useState({
    showPrice: true,
    showName: true,
    width: 2,
    height: 50,
    fontSize: 14,
    margin: 10
  });

  const previewRef = useRef(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/adminproducts/Products?limit=100`);
      const loadedProducts = (response.data.products || []).map(p => ({
        id: p.product_id,
        name: p.product_name,
        sku: p.sku || `SKU-${p.product_id}`, 
        price: parseFloat(p.price) || 0
      }));
      setProducts(loadedProducts);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAddProduct = (product) => {
    // Check if already added
    if (selectedProducts.find(p => p.id === product.id)) {
        toast.info("Product already in print list");
        return;
    }

    const newLabel = {
      ...product,
      printQuantity: 1, // Default quantity
      uniqueId: Date.now() // For key
    };
    setSelectedProducts([...selectedProducts, newLabel]);
    toast.success("Added to print list");
  };

  const handleRemoveProduct = (id) => {
      setSelectedProducts(selectedProducts.filter(p => p.id !== id));
  };

  const updateQuantity = (id, newQty) => {
      const qty = parseInt(newQty) || 1;
      setSelectedProducts(selectedProducts.map(p => p.id === id ? { ...p, printQuantity: qty } : p));
  };

  const handlePrint = () => {
    if (selectedProducts.length === 0) {
        toast.warn("No products selected to print");
        return;
    }

    // We need to generate the HTML for ALL selected labels
    // We can iterate through selectedProducts and replicate logic
    
    // Helper to generate SVG (this is tricky in raw HTML string, easier to just rely on the React render for preview, 
    // but for print window we often re-render. 
    // A simpler approach for "Print Window" is to capture the CURRENTLY RENDERED Preview div.
    // However, our Preview div now needs to show ALL selected labels.
    
    if (!selectedProducts.length) return;

    setPrintMode(true);
    setTimeout(() => {
        if (printRef.current) {
             const content = printRef.current.innerHTML;
             const printWindow = window.open('', '', 'width=800,height=600');
             printWindow.document.write(`
               <html>
                 <head>
                   <title>Print Labels</title>
                   <style>
                     @page { size: 50mm 25mm; margin: 0; }
                     body { font-family: sans-serif; margin: 0; padding: 0; }
                     .label-grid { display: flex; flex-wrap: wrap; gap: 0; }
                     .label-item { width: 50mm; height: 25mm; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; page-break-inside: avoid; }
                     .label-name { font-size: 8px; font-weight: bold; text-align: center; max-width: 48mm; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-transform: uppercase; line-height: 1; margin-bottom: 2px;}
                     .label-price { font-size: 10px; font-weight: 900; margin-top: 0px; line-height: 1; }
                     @media print { .no-print { display: none; } }
                   </style>
                 </head>
                 <body>
                   <div class="label-grid">${content}</div>
                   <script>
                      window.onload = function() {
                        window.print();
                        window.onafterprint = function() {
                            window.close();
                        }
                      }
                   </script>
                 </body>
               </html>
             `);
             printWindow.document.close();
        }
        setPrintMode(false);
    }, 500);
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen flex gap-6">
      
      {/* LEFT SIDE: Product Selection */}
      <div className="w-1/3 flex flex-col gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm h-[calc(100vh-3rem)] flex flex-col">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FaSearch className="text-blue-500" /> Add Products
          </h2>
          <div className="relative mb-4">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
            />
          </div>
          <div className="overflow-y-auto flex-1 space-y-2 pr-2 scrollbar-thin">
            {loading ? (
              <p className="text-center text-slate-400 py-4">Loading...</p>
            ) : filteredProducts.length === 0 ? (
               <p className="text-center text-slate-400 py-4">No products found</p>
            ) : (
              filteredProducts.map(p => {
                const isSelected = selectedProducts.some(sp => sp.id === p.id);
                return (
                    <div 
                    key={p.id} 
                    onClick={() => handleAddProduct(p)}
                    className={`flex justify-between items-center p-3 rounded-xl cursor-pointer border transition-all group ${isSelected ? 'bg-blue-50 border-blue-200' : 'hover:bg-slate-50 border-transparent'}`}
                    >
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? 'bg-blue-200 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                            {isSelected ? <FaCheck /> : <FaPlus />}
                        </div>
                        <div>
                            <p className="font-bold text-slate-800 text-sm">{p.name}</p>
                            <p className="text-xs text-slate-500">SKU: {p.sku}</p>
                        </div>
                    </div>
                    <span className="font-bold text-slate-900">₹{p.price}</span>
                    </div>
              )})
            )}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Print Queue & Preview */}
      <div className="w-2/3 flex flex-col gap-6">
        
        {/* Settings Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-6 items-center justify-between">
           <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={globalSettings.showName} onChange={e => setGlobalSettings({...globalSettings, showName: e.target.checked})} className="w-4 h-4 rounded text-blue-600"/>
                    <span className="text-sm font-medium text-slate-700">Show Name</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={globalSettings.showPrice} onChange={e => setGlobalSettings({...globalSettings, showPrice: e.target.checked})} className="w-4 h-4 rounded text-blue-600"/>
                    <span className="text-sm font-medium text-slate-700">Show Price</span>
                </label>
           </div>
           <button 
                onClick={selectedProducts.length > 0 ? handlePrint : null}
                className={`px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all ${selectedProducts.length > 0 ? 'bg-slate-900 text-white hover:bg-black shadow-lg shadow-slate-900/10' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
            >
                <FaPrint /> Print All Labels
            </button>
        </div>

        {/* Selected List (Queue) */}
        {selectedProducts.length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Print Queue ({selectedProducts.length})</h3>
                <div className="space-y-3 max-h-60 overflow-y-auto mb-4 scrollbar-thin">
                    {selectedProducts.map(p => (
                        <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                             <div className="flex items-center gap-4">
                                <span className="font-bold text-slate-700">{p.name}</span>
                                <span className="text-xs bg-slate-200 px-2 py-1 rounded text-slate-600 font-mono">{p.sku}</span>
                             </div>
                             <div className="flex items-center gap-4">
                                <div className="flex items-center bg-white rounded-lg border border-slate-300">
                                    <button onClick={() => updateQuantity(p.id, Math.max(1, p.printQuantity - 1))} className="px-3 py-1 text-slate-500 hover:bg-slate-50 rounded-l-lg">-</button>
                                    <span className="px-2 font-mono text-sm font-bold w-8 text-center">{p.printQuantity}</span>
                                    <button onClick={() => updateQuantity(p.id, p.printQuantity + 1)} className="px-3 py-1 text-slate-500 hover:bg-slate-50 rounded-r-lg">+</button>
                                </div>
                                <button onClick={() => handleRemoveProduct(p.id)} className="text-red-400 hover:text-red-600 p-2">
                                    <FaTrash size={14} />
                                </button>
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* Live Preview of Layout */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex-1 overflow-hidden flex flex-col">
             <h2 className="text-xl font-bold text-slate-900 mb-4">Print Layout Preview</h2>
             <div className="flex-1 overflow-y-auto bg-slate-100 rounded-xl p-8 border-inner">
                {selectedProducts.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <FaTags size={48} className="mb-4 opacity-50" />
                        <p>Select products to generate labels</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full">
                        <p className="mb-4 text-slate-400 text-sm">Previewing single label (All {selectedProducts.reduce((acc, p) => acc + (parseInt(p.printQuantity) || 1), 0)} labels will print)</p>
                        
                        {/* Only show the first selected product as a sample */}
                        <div ref={previewRef} className="bg-white p-3 rounded-lg border border-slate-300 flex flex-col items-center shadow-sm w-[50mm] h-[25mm] justify-center overflow-hidden">
                             {globalSettings.showName && (
                                 <p className="text-[10px] font-bold text-black mb-1 max-w-[48mm] whitespace-nowrap overflow-hidden text-ellipsis uppercase text-center leading-tight">
                                     {selectedProducts[0].name}
                                 </p>
                             )}
                             <div className="transform scale-90 origin-center">
                                <Barcode 
                                    value={selectedProducts[0].sku} 
                                    width={1.5}
                                    height={30}
                                    fontSize={12}
                                    margin={0}
                                    displayValue={true}
                                />
                             </div>
                             {globalSettings.showPrice && (
                                 <p className="text-[10px] font-black text-black mt-0 leading-tight">
                                     ₹{selectedProducts[0].price}
                                 </p>
                             )}
                        </div>
                    </div>
                )}
             </div>
        </div>

      </div>

         {/* Hidden Print Container - This renders ALL labels when print is triggered */}
         <div style={{ position: 'absolute', top: '-10000px', left: '-10000px' }}>
            <div ref={printRef} className="flex flex-wrap gap-0 justify-start content-start" style={{ width: '50mm' }}>
                {selectedProducts.map(product => (
                        Array(parseInt(product.printQuantity || 1)).fill(0).map((_, idx) => (
                        <div key={`${product.id}-${idx}`} className="bg-white flex flex-col items-center justify-center overflow-hidden" 
                            style={{ 
                                width: '50mm', 
                                height: '25mm',
                                pageBreakInside: 'avoid'
                            }}
                        >
                            {globalSettings.showName && (
                                <p style={{ 
                                    fontSize: '10px', 
                                    fontWeight: 'bold', 
                                    marginBottom: '0px', 
                                    maxWidth: '48mm', 
                                    whiteSpace: 'nowrap', 
                                    overflow: 'hidden', 
                                    textOverflow: 'ellipsis', 
                                    textTransform: 'uppercase', 
                                    textAlign: 'center',
                                    lineHeight: '1.1'
                                }}>
                                    {product.name}
                                </p>
                            )}
                            <div style={{ transform: 'scale(0.8)', transformOrigin: 'center' }}>
                                <Barcode 
                                    value={product.sku} 
                                    width={1.5}
                                    height={35}
                                    fontSize={14}
                                    margin={0}
                                    displayValue={true}
                                />
                            </div>
                            {globalSettings.showPrice && (
                                <p style={{ 
                                    fontSize: '12px', 
                                    fontWeight: '900', 
                                    marginTop: '0px',
                                    lineHeight: '1'
                                }}>
                                    ₹{product.price}
                                </p>
                            )}
                        </div>
                        ))
                ))}
            </div>
         </div>

    </div>
  );
};

export default BarcodeGenerator;
