import { API_BASE_URL } from "../../config";
import React, { useEffect, useState } from "react";
import axios from "axios";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    category_name: "",
    slug: "",
    image: null,
  });
  const [editingId, setEditingId] = useState(null); // track editing mode
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/categories/admin/categories`);
      setCategories(res.data.categories);
    } catch (err) {
      console.error("Error fetching categories", err);
      alert("Failed to fetch categories. Check console for details.");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm({
      ...form,
      [name]: files ? files[0] : value,
    });
  };

  // Handle submit (Add or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("category_name", form.category_name);
    formData.append("slug", form.slug);
    if (form.image) formData.append("image", form.image);

    try {
      if (editingId) {
        // Update
        await axios.put(
          `${API_BASE_URL}/api/categories/admin/categories/${editingId}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        alert("Category updated successfully!");
        setIsModalOpen(false);
      } else {
        // Add new
        await axios.post(
          `${API_BASE_URL}/api/categories/admin/categories/add`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        alert("Category added successfully!");
      }

      // Reset form
      setForm({ category_name: "", slug: "", image: null });
      setEditingId(null);

      // Refresh list
      fetchCategories();
    } catch (err) {
      console.error("Error saving category:", err);
      alert(err.response?.data?.message || "Failed to save category");
    } finally {
      setLoading(false);
    }
  };

  // Toggle status
  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "available" ? "not_available" : "available";
    try {
      await axios.put(`${API_BASE_URL}/api/categories/admin/categories/${id}`, {
        status: newStatus,
      });
      fetchCategories();
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status.");
    }
  };

  // Delete category
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/categories/admin/categories/${id}`);
      fetchCategories();
    } catch (err) {
      console.error("Error deleting category:", err);
      alert("Failed to delete category.");
    }
  };

  // Edit category (prefill form)
  const handleEdit = (cat) => {
    setForm({
      category_name: cat.category_name,
      slug: cat.slug,
      image: null, // don't preload file input
    });
    setEditingId(cat.category_id);
    setIsModalOpen(true);
  };

  // Cancel editing
  const cancelEdit = () => {
    setForm({ category_name: "", slug: "", image: null });
    setEditingId(null);
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 bg-slate-50/50 min-h-screen">
      {/* Add Form Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
        <h2 className="text-lg font-medium text-slate-900 mb-4">
          Create New Category
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-widest pl-1">Category Name</label>
            <input
              type="text"
              name="category_name"
              value={editingId ? "" : form.category_name}
              onChange={handleChange}
              placeholder="e.g. Beverages"
              className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-widest pl-1">Slug (URL Path)</label>
            <input
              type="text"
              name="slug"
              value={editingId ? "" : form.slug}
              onChange={handleChange}
              placeholder="e.g. beverages-drinks"
              className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-widest pl-1">Category Image</label>
            <input
              type="file"
              name="image"
              onChange={handleChange}
              disabled={loading}
              className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || editingId}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all text-sm font-medium shadow-lg shadow-blue-100 disabled:opacity-50"
            >
              {loading && !editingId ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving...
                </span>
              ) : "Save Category"}
            </button>
          </div>
        </form>
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-medium text-slate-900">Edit Category Details</h2>
              <button onClick={cancelEdit} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-widest pl-1">Category Name</label>
                <input
                  type="text"
                  name="category_name"
                  value={form.category_name}
                  onChange={handleChange}
                  placeholder="e.g. Beverages"
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-widest pl-1">Slug (URL Path)</label>
                <input
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="e.g. beverages-drinks"
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[0.65rem] font-medium text-slate-400 uppercase tracking-widest pl-1">Category Image (Optional)</label>
                <input
                  type="file"
                  name="image"
                  onChange={handleChange}
                  disabled={loading}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all text-sm font-medium shadow-lg shadow-blue-100 disabled:opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Updating...
                    </span>
                  ) : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h2 className="text-xl font-medium text-slate-900">All Categories</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-xs font-medium uppercase tracking-wider border-b border-slate-50">
                <th className="px-8 py-4 font-medium">Image</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Slug</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-8 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-50">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center text-slate-400">
                    No categories registered in the system.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.category_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-4">
                      {cat.image ? (
                        <div className="w-12 h-12 rounded-xl border border-slate-100 overflow-hidden shadow-sm">
                          <img
                            src={cat.image.startsWith('http') ? cat.image : `${API_BASE_URL}/uploads/categories/${cat.image}`}
                            alt={cat.category_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-[10px] text-slate-300 border border-dashed border-slate-200">
                          N/A
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-900">{cat.category_name}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-[13px]">{cat.slug}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleStatus(cat.category_id, cat.status)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider transition-all ${
                          cat.status === "available" 
                            ? "bg-green-50 text-green-600 hover:bg-green-100" 
                            : "bg-red-50 text-red-600 hover:bg-red-100"
                        }`}
                      >
                        {cat.status === "available" ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-8 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(cat)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Categories;
