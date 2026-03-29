import { API_BASE_URL } from "../../config";
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Star,
  Package,
  Check,
  X,
  Upload,
  Tag,
  Camera,
  AlertCircle,
  Image as ImageIcon,
  DollarSign,
  Percent,
  Power,
  PowerOff,
} from "lucide-react";

const API_URL = `${API_BASE_URL}/api/adminproducts`;

const Products = () => {
  // State
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [taxRates, setTaxRates] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    product_name: "",
    description: "",
    category_id: "",
    brand_id: "",
    sku: "",
    price: "",
    discount: "0",
    stock: "",
    size: "",
    color: "",
    weight: "0",
    images: [],
    meta_title: "",
    meta_description: "",
    slug: "",
    product_status: "active",
    meta_tags: "",
    is_featured: false,
    is_deal: false, // ADD THIS
    // Tax-related fields - updated to match backend
    tax_id: "", // Backend uses tax_id instead of tax_rate_id
    // Note: Backend doesn't have tax_inclusive and tax_exempted fields
  });

  // Fetch Brands, Categories, Products, and Tax Rates once on mount
  useEffect(() => {
    fetchBrands();
    fetchCategories();
    fetchProducts();
    fetchTaxRates();
  }, []);

  const fetchTaxRates = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/taxes/`);
      if (!res.ok) throw new Error("Failed to fetch tax rates");
      const data = await res.json();
      setTaxRates(data);
    } catch {
      setError("Failed to fetch tax rates");
    }
  };

  const fetchBrands = async () => {
    try {
      const res = await fetch(`${API_URL}/brands`);
      if (!res.ok) throw new Error("Failed to fetch brands");
      const data = await res.json();
      setBrands(data);
    } catch {
      setError("Failed to fetch brands");
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/category`);
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      setCategories(data);
    } catch {
      setError("Failed to fetch categories");
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/Products`);

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to fetch products: ${text}`);
      }

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        throw new Error(`Expected JSON, got: ${text}`);
      }

      const data = await res.json();
      setProducts(data.products || []);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error("Fetch products error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate tax amount and final price - simplified for your backend
  const calculateTaxAmount = (price, taxRate) => {
    const numPrice = parseFloat(price) || 0;
    const rate = parseFloat(taxRate) || 0;
    return (numPrice * rate) / 100;
  };

  const calculateFinalPrice = (price, taxRate, discount = 0) => {
    const numPrice = parseFloat(price) || 0;
    const numDiscount = parseFloat(discount) || 0;
    const rate = parseFloat(taxRate) || 0;

    // Apply discount first
    const discountedPrice = numPrice - (numPrice * numDiscount) / 100;
    
    // Add tax to discounted price (your backend doesn't support tax-inclusive pricing)
    const taxAmount = (discountedPrice * rate) / 100;
    return discountedPrice + taxAmount;
  };

  // Handle form field changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle multiple image uploads and preview via FileReader
  const handleMultipleImageUpload = (e) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImage = {
          id: Date.now() + Math.random(),
          url: event.target.result,
          name: file.name,
          size: file.size,
          file: file,
          isPrimary: formData.images.length === 0,
        };
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, newImage],
        }));
      };
      reader.readAsDataURL(file);
    });

    e.target.value = null;
  };

  const removeImage = (id) => {
    setFormData((prev) => {
      const filtered = prev.images.filter((img) => img.id !== id);

      const updated = filtered.map((img, index) => {
        if (!filtered.some((i) => i.isPrimary) && index === 0) {
          return { ...img, isPrimary: true };
        }
        return img;
      });

      return { ...prev, images: updated };
    });
  };

  const setPrimaryImage = (id) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.map((img) => ({
        ...img,
        isPrimary: img.id === id,
      })),
    }));
  };

  // Function to properly parse and format image URLs
  const parseProductImages = (images) => {
    if (!images) return [];

    try {
      let imageArray = [];

      if (Array.isArray(images)) {
        imageArray = images;
      } else if (typeof images === "string") {
        try {
          const parsed = JSON.parse(images);
          imageArray = Array.isArray(parsed) ? parsed : [images];
        } catch {
          imageArray = images.includes(",") ? images.split(",") : [images];
        }
      } else {
        return [];
      }

      return imageArray.map((img, index) => {
        let imageUrl = img;

        if (typeof img === "string") {
          imageUrl = img.trim();

          // If it's already a full URL, use it as is
          if (
            imageUrl.startsWith("http://") ||
            imageUrl.startsWith("https://")
          ) {
            return {
              url: imageUrl,
              isPrimary: index === 0,
            };
          }

          // Handle different path formats
          if (
            imageUrl.startsWith("/uploads/products") ||
            imageUrl.startsWith("uploads")
          ) {
            const cleanPath = imageUrl.startsWith("/")
              ? imageUrl
              : `/${imageUrl}`;
            return {
              url: `${API_BASE_URL}${cleanPath}`,
              isPrimary: index === 0,
            };
          }

          // Default case - assume it's a filename in the uploads directory
          return {
            url: `${API_BASE_URL}/uploads/products/${imageUrl}`,
            isPrimary: index === 0,
          };
        }

        // If it's already an object with a url property
        return {
          url: img.url || img,
          isPrimary: index === 0,
        };
      });
    } catch (e) {
      console.error("Error parsing product images:", e);
      return [];
    }
  };

  // Get the correct image URL for display in the product table
  const getProductImageUrl = (product) => {
    if (!product.product_images) return null;

    const images = parseProductImages(product.product_images);
    if (images.length === 0) return null;

    return images[0].url;
  };

  // Open modal for adding or editing product
  const openModal = (product = null) => {
    if (product) {
      setIsEditMode(true);
      setSelectedProduct(product);

      // Parse images for editing
      const parsedImages = parseProductImages(product.product_images).map(
        (img, i) => ({
          ...img,
          id: i,
          name: `product-image-${i}`,
          isPrimary: i === 0,
        })
      );

      setFormData({
        product_name: product.product_name || "",
        description: product.description || "",
        category_id: product.category_id?.toString() || "",
        brand_id: product.brand_id?.toString() || "",
        sku: product.sku || "",
        price: product.price?.toString() || "",
        discount: product.discount?.toString() || "0",
        stock: product.stock?.toString() || "0",
        size: product.size || "",
        color: product.color || "",
        weight: product.weight?.toString() || "0",
        images: parsedImages,
        meta_title: product.meta_title || "",
        meta_description: product.meta_description || "",
        slug: product.slug || "",
        product_status: product.product_status || "active",
        meta_tags: product.meta_tags || "",
        is_featured: product.is_featured === 1 || product.is_featured === true,
        is_deal: product.is_deal === 1 || product.is_deal === true, // ADD THIS
        // Tax fields - updated to match backend
        tax_id: product.tax_id?.toString() || "",
      });
    } else {
      setIsEditMode(false);
      setSelectedProduct(null);
      setFormData({
        product_name: "",
        description: "",
        category_id: "",
        brand_id: "",
        sku: "",
        price: "",
        discount: "0",
        stock: "0",
        size: "",
        color: "",
        weight: "0",
        images: [],
        meta_title: "",
        meta_description: "",
        slug: "",
        product_status: "active",
        meta_tags: "",
        is_featured: false,
        is_deal: false, // ADD THIS
        // Tax fields - updated to match backend
        tax_id: "",
      });
    }
    setError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const method = isEditMode ? "PUT" : "POST";
      const url = isEditMode
        ? `${API_URL}/product/${selectedProduct.product_id}`
        : `${API_URL}/product`;

      const fd = new FormData();

      // Append all form fields - updated to match backend field names
      fd.append("product_name", formData.product_name || "");
      fd.append("description", formData.description || "");
      fd.append("category_id", formData.category_id || "");
      fd.append("brand_id", formData.brand_id || "");
      fd.append("sku", formData.sku || "");
      fd.append("price", formData.price || "0");
      fd.append("discount", formData.discount || "0");
      fd.append("size", formData.size || "");
      fd.append("color", formData.color || "");
      fd.append("weight", formData.weight || "0");
      fd.append("stock", formData.stock || "0");
      fd.append("meta_title", formData.meta_title || "");
      fd.append("meta_description", formData.meta_description || "");
      fd.append("slug", formData.slug || "");
      fd.append("product_status", formData.product_status || "active");
      fd.append("meta_tags", formData.meta_tags || "");
      fd.append("is_featured", formData.is_featured ? "1" : "0");
      fd.append("is_deal", formData.is_deal ? "1" : "0"); // ADD THIS

      // Tax fields - updated to match backend
      fd.append("tax_id", formData.tax_id || "");

      // Handle images properly
      formData.images.forEach((image) => {
        if (image.file) {
          // New file uploaded
          fd.append("product_images", image.file);
        } else if (image.url) {
          // Existing image: only send filename (not full URL)
          const parts = image.url.split("/");
          const filename = parts[parts.length - 1];
          fd.append("existing_images[]", filename);
        }
      });

      const response = await fetch(url, {
        method,
        body: fd,
      });

      if (!response.ok) {
        const responseClone = response.clone();
        let errorMessage = `Server error: ${response.status} ${response.statusText}`;
        try {
          const errorData = await responseClone.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch {
          try {
            const text = await responseClone.text();
            errorMessage = text || errorMessage;
          } catch {}
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log("Success:", result);

      closeModal();
      await fetchProducts();
    } catch (err) {
      console.error("Submit error:", err);
      setError(err.message);
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Toggle product status (active/inactive)
  const toggleProductStatus = async (product) => {
    const newStatus = product.product_status === "active" ? "inactive" : "active";
    
    if (!window.confirm(`Are you sure you want to ${newStatus === "active" ? "activate" : "deactivate"} this product?`))
      return;
    
    setLoading(true);
    setError(null);

    try {
      const fd = new FormData();
      // Append all existing product data
      fd.append("product_name", product.product_name || "");
      fd.append("description", product.description || "");
      fd.append("category_id", product.category_id || "");
      fd.append("brand_id", product.brand_id || "");
      fd.append("sku", product.sku || "");
      fd.append("price", product.price || "0");
      fd.append("discount", product.discount || "0");
      fd.append("size", product.size || "");
      fd.append("color", product.color || "");
      fd.append("weight", product.weight || "0");
      fd.append("stock", product.stock || "0");
      fd.append("meta_title", product.meta_title || "");
      fd.append("meta_description", product.meta_description || "");
      fd.append("slug", product.slug || "");
      fd.append("product_status", newStatus);
      fd.append("meta_tags", product.meta_tags || "");
      fd.append("is_featured", product.is_featured ? "1" : "0");
      fd.append("is_deal", product.is_deal ? "1" : "0"); // ADD THIS
      fd.append("tax_id", product.tax_id || "");

      // Handle existing images
      if (product.product_images) {
        const parsedImages = parseProductImages(product.product_images);
        parsedImages.forEach((image) => {
          if (image.url) {
            const parts = image.url.split("/");
            const filename = parts[parts.length - 1];
            fd.append("existing_images[]", filename);
          }
        });
      }

      const response = await fetch(`${API_URL}/product/${product.product_id}`, {
        method: "PUT",
        body: fd,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update product status");
      }

      await fetchProducts();
    } catch (err) {
      setError(err.message);
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Filter products by name or SKU
  const filteredProducts = products.filter(
    (prod) =>
      prod.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats for header cards
  const stats = {
    total: products.length,
    active: products.filter((p) => p.product_status === "active").length,
    featured: products.filter((p) => p.is_featured === 1 || p.is_featured === true).length,
    deals: products.filter((p) => p.is_deal === 1 || p.is_deal === true).length,
    lowStock: products.filter((p) => p.stock !== undefined && p.stock < 10)
      .length,
  };

  // Get tax rate for a product - updated for your backend
  const getTaxRate = (taxId) => {
    if (!taxId) return 0;

    const taxRate = taxRates.find(
      (rate) => rate.id === taxId || rate.id === parseInt(taxId)
    );
    return taxRate ? parseFloat(taxRate.rate) : 0;
  };

  // Get tax rate name for a product - updated for your backend
  const getTaxRateName = (taxId) => {
    if (!taxId) return "No Tax";

    const taxRate = taxRates.find(
      (rate) => rate.id === taxId || rate.id === parseInt(taxId)
    );
    return taxRate ? taxRate.tax_name : "No Tax";
  };

  if (loading && !isModalOpen) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-medium text-slate-900 tracking-tight">
              Product <span className="text-slate-400">Inventory</span>
            </h1>
            <p className="text-xs text-slate-500 font-normal">
              Manage your stock, pricing, and tax configurations
            </p>
          </div>
          <button
            onClick={() => openModal()}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all duration-200 flex items-center space-x-2 text-sm font-medium"
          >
            <Plus size={18} />
            <span>Add Product</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-blue-100">
              <Package size={20} />
            </div>
            <div>
              <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Total</p>
              <h3 className="text-xl font-medium text-slate-900 mt-0.5">{stats.total}</h3>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-green-100">
              <Check size={20} />
            </div>
            <div>
              <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Active</p>
              <h3 className="text-xl font-medium text-green-600 mt-0.5">{stats.active}</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-yellow-100">
              <Star size={20} />
            </div>
            <div>
              <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Featured</p>
              <h3 className="text-xl font-medium text-yellow-600 mt-0.5">{stats.featured}</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-orange-100">
              <Tag size={20} />
            </div>
            <div>
              <p className="text-[0.6rem] font-medium text-slate-400 uppercase tracking-widest">Deals</p>
              <h3 className="text-xl font-medium text-orange-600 mt-0.5">{stats.deals}</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
            <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-red-100">
              <AlertCircle size={20} />
            </div>
            <div>
              <p className="text-[0.75rem] font-medium text-slate-400 uppercase tracking-widest">Inactive</p>
              <h3 className="text-xl font-medium text-red-600 mt-0.5">{stats.total - stats.active}</h3>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm font-normal"
            />
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50">
          <h2 className="text-xl font-medium text-slate-900">Registered Products</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-xs font-medium uppercase tracking-[0.1em] border-b border-slate-50">
                <th className="px-8 py-4 font-medium">Product Details</th>
                <th className="px-6 py-4 font-medium">Identity (SKU)</th>
                <th className="px-6 py-4 font-medium">Categorization</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Pricing & Tax</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock Level</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Availability</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Deal</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-50">
              {filteredProducts.map((product) => {
                const imageUrl = getProductImageUrl(product);
                const taxRate = getTaxRate(product.tax_id);
                const taxRateName = getTaxRateName(product.tax_id);
                const finalPrice = calculateFinalPrice(
                  product.price,
                  taxRate,
                  product.discount
                );
                const taxAmount = calculateTaxAmount(product.price, taxRate);

                return (
                  <tr key={product.product_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-4">
                      <div className="flex items-center">
                        {imageUrl ? (
                          <div className="w-14 h-14 rounded-xl border border-slate-100 overflow-hidden shadow-sm mr-4">
                            <img
                              src={imageUrl}
                              alt={product.product_name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = "https://via.placeholder.com/80?text=No+Image";
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-slate-50 flex items-center justify-center mr-4 border border-dashed border-slate-200">
                            <Package className="text-slate-300" size={20} />
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-slate-900 leading-tight">
                            {product.product_name}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {product.color} • {product.size}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">
                      {product.sku}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-900">{product.brand_name}</span>
                        <span className="text-xs text-slate-400">{product.category_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900">
                            ₹ {Number(product.price || 0).toFixed(2)}
                          </span>
                          {product.discount > 0 && (
                            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                              -{product.discount}%
                            </span>
                          )}
                        </div>

                        {product.discount > 0 && (
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Sale Price</span>
                            <span className="text-sm font-bold text-emerald-600">
                              ₹ {(Number(product.price) - (Number(product.price) * Number(product.discount)) / 100).toFixed(2)}
                            </span>
                          </div>
                        )}

                        <div className="pt-1 flex flex-col gap-1">
                          {product.tax_id ? (
                            <>
                              <div className="text-[0.7rem] text-blue-500 font-medium bg-blue-50 px-2 py-0.5 rounded w-fit">
                                {taxRateName} ({taxRate}%)
                              </div>
                              <span className="text-[11px] font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded w-fit mt-1">
                                Total: ₹ {finalPrice.toFixed(2)}
                              </span>
                            </>
                          ) : (
                            <span className="text-[11px] font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded w-fit">
                              Final: ₹ {finalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${product.stock < 10 ? 'bg-red-500' : 'bg-green-500'}`} 
                            style={{ width: `${Math.min(100, (product.stock / 100) * 100)}%` }}
                          />
                        </div>
                        <span className={`text-[11px] font-medium ${product.stock < 10 ? "text-red-500" : "text-slate-500"}`}>
                          {product.stock} units
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleProductStatus(product)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider transition-all ${
                          product.product_status === "active"
                            ? "bg-green-50 text-green-600 hover:bg-green-100"
                            : "bg-red-50 text-red-600 hover:bg-red-100"
                        }`}
                      >
                        {product.product_status === "active" ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        product.is_deal 
                          ? "bg-orange-100 text-orange-800 border border-orange-200" 
                          : "bg-gray-100 text-gray-800 border border-gray-200"
                      }`}>
                        {product.is_deal ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openModal(product)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => toggleProductStatus(product)}
                          className={`p-2 rounded-lg transition-all ${
                            product.product_status === "active"
                              ? "text-slate-400 hover:text-red-600 hover:bg-red-50"
                              : "text-slate-400 hover:text-green-600 hover:bg-green-50"
                          }`}
                          title={product.product_status === "active" ? "Deactivate" : "Activate"}
                        >
                          {product.product_status === "active" ? (
                            <PowerOff size={16} />
                          ) : (
                            <Power size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white p-6 border-b border-gray-200 rounded-t-xl flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {isEditMode ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Package className="mr-2" size={20} /> Basic Information
                    </h3>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        name="product_name"
                        value={formData.product_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      ></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category *
                        </label>
                        <select
                          name="category_id"
                          value={formData.category_id}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Select Category</option>
                          {categories.map((cat) => (
                            <option
                              key={cat.category_id}
                              value={cat.category_id}
                            >
                              {cat.category_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Brand *
                        </label>
                        <select
                          name="brand_id"
                          value={formData.brand_id}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Select Brand</option>
                          {brands.map((brand) => (
                            <option key={brand.brand_id} value={brand.brand_id}>
                              {brand.brand_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        SKU *
                      </label>
                      <input
                        type="text"
                        name="sku"
                        value={formData.sku}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Slug *
                      </label>
                      <input
                        type="text"
                        name="slug"
                        value={formData.slug}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Pricing & Inventory */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                       Pricing & Inventory
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Price * (Without Tax)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          name="price"
                          value={formData.price}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Discount (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          name="discount"
                          value={formData.discount}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Sale Price Preview */}
                    {formData.price && (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between shadow-sm animate-in slide-in-from-top duration-300">
                        <div className="flex flex-col">
                          <span className="text-[0.6rem] font-black text-emerald-600 uppercase tracking-[0.2em] mb-1">Preview Sale Price</span>
                          <span className="text-2xl font-black text-emerald-800">
                            ₹ {(Number(formData.price) - (Number(formData.price) * (Number(formData.discount) || 0)) / 100).toFixed(2)}
                          </span>
                        </div>
                        {formData.discount > 0 && (
                          <div className="bg-emerald-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg shadow-emerald-100 flex items-center gap-1">
                            <Percent size={12} />
                            <span>-{formData.discount}% DISCOUNT</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Stock Quantity *
                      </label>
                      <input
                        type="number"
                        min="0"
                        name="stock"
                        value={formData.stock}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Size
                        </label>
                        <input
                          type="text"
                          name="size"
                          value={formData.size}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Color
                        </label>
                        <input
                          type="text"
                          name="color"
                          value={formData.color}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Weight (g)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          name="weight"
                          value={formData.weight}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tax Configuration Section - Simplified for your backend */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Percent className="mr-2" size={20} /> Tax Configuration
                    </h3>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tax Rate
                      </label>
                      <select
                        name="tax_id"
                        value={formData.tax_id}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Select</option>
                        {taxRates.map((rate) => (
                          <option key={rate.id} value={rate.id}>
                            {rate.tax_name} ({rate.rate}%)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Tax Calculation Preview */}
                    {formData.tax_id && formData.price && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">
                          Price Calculation Preview
                        </h4>
                        {(() => {
                          const selectedTaxRate = taxRates.find(
                            (rate) => rate.id === parseInt(formData.tax_id)
                          );
                          const rate = selectedTaxRate
                            ? parseFloat(selectedTaxRate.rate)
                            : 0;
                          const price = parseFloat(formData.price) || 0;
                          const discount = parseFloat(formData.discount) || 0;
                          const discountedPrice = price - (price * discount) / 100;
                          const taxAmount = (discountedPrice * rate) / 100;
                          const finalPrice = discountedPrice + taxAmount;

                          return (
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">
                                  Original Price:
                                </span>
                                <span>₹ {price.toFixed(2)}</span>
                              </div>
                              {discount > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    After {discount}% discount:
                                  </span>
                                  <span>₹ {discountedPrice.toFixed(2)}</span>
                                </div>
                              )}
                              <div className="flex justify-between">
                                <span className="text-gray-600">
                                  Tax ({rate}%):
                                </span>
                                <span>₹ {taxAmount.toFixed(2)}</span>
                              </div>
                              <hr className="border-gray-300" />
                              <div className="flex justify-between font-semibold">
                                <span>Final Price:</span>
                                <span>₹ {finalPrice.toFixed(2)}</span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column - Images */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Camera className="mr-2" size={20} /> Product Images
                  </h3>

                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center bg-gray-50 hover:bg-gray-100 transition-colors">
                    <input
                      type="file"
                      id="images-upload"
                      accept="image/*"
                      multiple
                      onChange={handleMultipleImageUpload}
                      className="hidden"
                    />
                    <label htmlFor="images-upload" className="cursor-pointer">
                      <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600 mb-1">
                        Click to upload multiple images
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, GIF up to 10MB each
                      </p>
                    </label>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-700">
                          Uploaded Images ({formData.images.length})
                        </h4>
                        <div className="text-xs text-gray-500">
                          Click star to set primary image
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {formData.images.map((image, index) => (
                          <div
                            key={image.id}
                            className={`relative group border-2 rounded-lg overflow-hidden transition-all duration-200 ${
                              image.isPrimary
                                ? "border-blue-500 ring-2 ring-blue-200 shadow-md"
                                : "border-gray-200 hover:border-gray-300"
                            }`}
                          >
                            <img
                              src={
                                image.url ||
                                (image.file
                                  ? URL.createObjectURL(image.file)
                                  : "https://via.placeholder.com/150?text=No+Image")
                              }
                              alt={`Product preview ${index + 1}`}
                              className="w-full h-32 object-cover"
                              onError={(e) => {
                                e.target.src =
                                  "https://via.placeholder.com/150?text=Error+Loading";
                                e.target.onerror = null;
                              }}
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center transition-opacity duration-200 opacity-0 group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={() => setPrimaryImage(image.id)}
                                className={`p-2 rounded-full transition-all duration-200 ${
                                  image.isPrimary
                                    ? "bg-blue-500 text-white shadow-lg"
                                    : "bg-white text-gray-600 hover:text-blue-500 hover:bg-blue-50"
                                }`}
                                title="Set as primary image"
                              >
                                <Star size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeImage(image.id)}
                                className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-200 shadow-lg ml-2"
                                title="Remove image"
                              >
                                <X size={14} />
                              </button>
                            </div>
                            {image.isPrimary && (
                              <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium shadow-sm">
                                Primary
                              </div>
                            )}
                            <div className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded-full font-medium">
                              {index + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-blue-900 mb-2 flex items-center">
                      <ImageIcon size={16} className="mr-1" />
                      Image Guidelines
                    </h4>
                    <ul className="text-xs text-blue-800 space-y-1">
                      <li>• Upload multiple product images at once</li>
                      <li>• Recommended size: 800x800px or higher</li>
                      <li>• Use high-quality, well-lit images</li>
                      <li>• Set one image as primary for main display</li>
                      <li>• Drag to reorder images if needed</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* SEO & Settings */}
              <div className="border-t pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Tag className="mr-2" size={20} /> SEO Settings
                    </h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Meta Title
                      </label>
                      <input
                        type="text"
                        name="meta_title"
                        value={formData.meta_title}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Meta Description
                      </label>
                      <textarea
                        name="meta_description"
                        value={formData.meta_description}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        {formData.meta_description.length}/160 characters
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Meta Tags
                      </label>
                      <input
                        type="text"
                        name="meta_tags"
                        value={formData.meta_tags}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="tag1, tag2, tag3"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Product Status
                    </h3>
                    <div className="space-y-3">
                      <label className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                        <input
                          type="radio"
                          name="product_status"
                          value="active"
                          checked={formData.product_status === "active"}
                          onChange={handleInputChange}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="ml-3">
                          <span className="text-sm font-medium text-gray-700">
                            Active Product
                          </span>
                          <p className="text-xs text-gray-500">
                            Product will be visible to customers
                          </p>
                        </div>
                      </label>
                      <label className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                        <input
                          type="radio"
                          name="product_status"
                          value="inactive"
                          checked={formData.product_status === "inactive"}
                          onChange={handleInputChange}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="ml-3">
                          <span className="text-sm font-medium text-gray-700">
                            Inactive Product
                          </span>
                          <p className="text-xs text-gray-500">
                            Product will be hidden from customers
                          </p>
                        </div>
                      </label>

                      {/* Featured Product Checkbox */}
                      <label className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                        <input
                          type="checkbox"
                          name="is_featured"
                          checked={formData.is_featured}
                          onChange={handleInputChange}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="ml-3">
                          <span className="text-sm font-medium text-gray-700">
                            Featured Product
                          </span>
                          <p className="text-xs text-gray-500">
                            Show this product in featured sections
                          </p>
                        </div>
                      </label>

                      {/* Deal Product Checkbox */}
                      <label className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                        <input
                          type="checkbox"
                          name="is_deal"
                          checked={formData.is_deal}
                          onChange={handleInputChange}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                        <div className="ml-3">
                          <span className="text-sm font-medium text-gray-700">
                            Deal Product
                          </span>
                          <p className="text-xs text-gray-500">
                            Show this product in deals sections
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end space-x-4 pt-6 border-t bg-gray-50 -mx-6 px-6 py-4 rounded-b-xl">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={loading}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    loading ||
                    !formData.product_name ||
                    !formData.sku ||
                    !formData.price ||
                    !formData.category_id ||
                    !formData.brand_id ||
                    !formData.slug
                  }
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center space-x-2"
                >
                  {loading && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  )}
                  <span>
                    {loading
                      ? isEditMode
                        ? "Updating..."
                        : "Saving..."
                      : isEditMode
                      ? "Update Product"
                      : "Create Product"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading &&
        Array.isArray(filteredProducts) &&
        filteredProducts.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center mt-6">
            <Package className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm
                ? "No products match your search."
                : "No products found."}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Start by adding a new product to your inventory.
            </p>
            <button
              onClick={openModal}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
            >
              Add Product
            </button>
          </div>
        )}
    </div>
  );
};

export default Products;
