import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { FaPlus, FaTrash, FaEdit, FaUpload } from "react-icons/fa";
import { toast } from "react-toastify";

const CarouselManager = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);
  const [formData, setFormData] = useState({
    status: "active",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const fetchSlides = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/carousel`);
      if (response.data.success) {
        setSlides(response.data.slides);
      }
    } catch (error) {
      console.error("Error fetching slides:", error);
      toast.error("Failed to load slides");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("status", formData.status);
    
    // Send empty strings for removed fields to maintain backend compatibility if needed
    data.append("title", "");
    data.append("subtitle", "");
    data.append("tag", "");
    data.append("button_text", "");
    data.append("link", "");
    
    if (imageFile) {
      data.append("carousel_image", imageFile);
    }

    try {
      if (editingSlide) {
        await axios.put(`${API_BASE_URL}/api/admin/carousel/${editingSlide.id}`, data);
        toast.success("Slide updated");
      } else {
        if (!imageFile) return toast.error("Please select an image");
        await axios.post(`${API_BASE_URL}/api/admin/carousel`, data);
        toast.success("Slide created");
      }
      setShowModal(false);
      resetForm();
      fetchSlides();
    } catch (error) {
      console.error("Error saving slide:", error);
      toast.error(error.response?.data?.message || "Failed to save");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this slide?")) {
      try {
        await axios.delete(`${API_BASE_URL}/api/admin/carousel/${id}`);
        toast.success("Slide removed");
        fetchSlides();
      } catch (error) {
        console.error("Error deleting slide:", error);
        toast.error("Failed to delete");
      }
    }
  };

  const handleEdit = (slide) => {
    setEditingSlide(slide);
    setFormData({
      status: slide.status || "active",
    });
    setImagePreview(`${API_BASE_URL}/uploads/carousel/${slide.image}`);
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingSlide(null);
    setFormData({
      status: "active",
    });
    setImageFile(null);
    setImagePreview(null);
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Banner Management</h1>
            <p className="text-slate-500 mt-1">Manage your homepage carousel images and visibility.</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowModal(true); }}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-bold rounded-2xl hover:bg-green-700 transition-all shadow-xl shadow-green-600/20 active:scale-95"
          >
            <FaPlus className="text-sm" /> Add New Banner
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-10 h-10 border-4 border-green-600/20 border-t-green-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {slides.map((slide) => (
              <div key={slide.id} className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-slate-100 group transition-all hover:shadow-xl hover:shadow-slate-200/50">
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={`${API_BASE_URL}/uploads/carousel/${slide.image}`}
                    alt="Carousel Banner"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={() => handleEdit(slide)}
                      className="w-10 h-10 bg-white/90 backdrop-blur-md text-slate-700 rounded-xl flex items-center justify-center hover:bg-green-600 hover:text-white transition-all shadow-sm"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(slide.id)}
                      className="w-10 h-10 bg-white/90 backdrop-blur-md text-red-500 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                    >
                      <FaTrash />
                    </button>
                  </div>
                  
                  <div className="absolute bottom-4 left-4">
                    <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${
                      slide.status === 'active' 
                        ? 'bg-green-500/10 text-green-600 border-green-500/20 backdrop-blur-md' 
                        : 'bg-slate-500/10 text-slate-600 border-slate-500/20 backdrop-blur-md'
                    }`}>
                      {slide.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-300 border border-slate-100 overflow-hidden">
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {editingSlide ? "Edit Banner" : "Add Banner"}
                  </h2>
                  <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full hover:bg-slate-50 flex items-center justify-center text-slate-400 transition-colors text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="relative">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-3 block px-1">Banner Image</label>
                      <div 
                        className="group relative h-64 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] overflow-hidden cursor-pointer hover:border-green-500 transition-all flex flex-col items-center justify-center"
                        onClick={() => document.getElementById('slideImage').click()}
                      >
                        {imagePreview ? (
                          <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                        ) : (
                          <div className="text-center p-6 text-slate-400 group-hover:text-green-600 transition-colors">
                            <FaUpload className="mx-auto text-3xl mb-3 opacity-20" />
                            <p className="text-sm font-bold">Select Image</p>
                            <p className="text-[10px] uppercase font-bold tracking-widest mt-1 opacity-50">High resolution recommended</p>
                          </div>
                        )}
                      </div>
                      <input
                        type="file"
                        id="slideImage"
                        className="hidden"
                        onChange={handleImageChange}
                        accept="image/*"
                      />
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-1">Visibility Status</label>
                      <div className="grid grid-cols-2 gap-4">
                        {['active', 'inactive'].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setFormData({ status })}
                            className={`py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border transition-all ${
                              formData.status === status 
                                ? "bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20" 
                                : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="flex-1 py-4 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-600 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-[2] py-4 bg-green-600 text-white font-bold rounded-2xl hover:bg-green-700 transition-all shadow-xl shadow-green-600/30 active:scale-95"
                      >
                        {editingSlide ? "Update Banner" : "Create Banner"}
                      </button>
                    </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CarouselManager;
