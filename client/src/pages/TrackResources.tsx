import { useState, useEffect } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { ResourceEntry } from '../../../shared/types';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { RESOURCE_CATEGORIES } from '../utils/mockData';
import { getWasteReductionSuggestions, AISuggestion } from '../utils/mockApis';
import React from "react";
export default function TrackResources() {
  const [resources, setResources] = useState<ResourceEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  
  const [formData, setFormData] = useState({
    type: 'food' as 'food' | 'water' | 'material',
    category: '',
    quantity: '',
    unit: 'kg',
    wasteAmount: '',
    notes: '',
  });

  useEffect(() => {
    const savedResources = getFromStorage<ResourceEntry[]>(STORAGE_KEYS.RESOURCES, []);
    setResources(savedResources);
  }, []);

 const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const quantity = parseFloat(formData.quantity);
  const waste = parseFloat(formData.wasteAmount);

  if (!formData.category || isNaN(quantity) || isNaN(waste)) {
    alert("Please fill all required fields correctly");
    return;
  }

  const newResource: ResourceEntry = {
    id: Date.now().toString(),
    type: formData.type,
    category: formData.category,
    quantity,
    unit: formData.unit,
    wasteAmount: waste,
    date: new Date().toISOString(),
    notes: formData.notes || "",
  };

  const updatedResources = [newResource, ...resources];

  console.log("NEW RESOURCE:", newResource); // DEBUG

  setResources(updatedResources);
  saveToStorage(STORAGE_KEYS.RESOURCES, updatedResources);

  // AI Suggestions
  if (waste > 0) {
    setLoadingSuggestions(true);
    const suggestions = await getWasteReductionSuggestions(formData.type, waste);
    setAiSuggestions(suggestions);
    setLoadingSuggestions(false);
  }

  // RESET FORM
  setFormData({
    type: 'food',
    category: '',
    quantity: '',
    unit: 'kg',
    wasteAmount: '',
    notes: '',
  });

  setShowForm(false);
};

  const handleDelete = (id: string) => {
    const updatedResources = resources.filter(r => r.id !== id);
    setResources(updatedResources);
    saveToStorage(STORAGE_KEYS.RESOURCES, updatedResources);
  };

  const categories = RESOURCE_CATEGORIES[formData.type];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl mb-2">Track Resources</h1>
            <p className="text-gray-600">Log your food, water, and material usage</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Resource
          </button>
        </div>

        {/* Add Resource Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl mb-4">New Resource Entry</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2">Resource Type</label>
                  <select
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value as any, category: '' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    required
                  >
                    <option value="food">Food</option>
                    <option value="water">Water</option>
                    <option value="material">Material</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-2">Total Quantity</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.1"
                      value={formData.quantity}
                      onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                      required
                      placeholder="0.0"
                    />
                    <select
                      value={formData.unit}
                      onChange={e => setFormData({ ...formData, unit: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="kg">kg</option>
                      <option value="L">L</option>
                      <option value="units">units</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">Waste Amount ({formData.unit})</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.wasteAmount}
                    onChange={e => setFormData({ ...formData, wasteAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    required
                    placeholder="0.0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2">Notes (optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  rows={3}
                  placeholder="Add any additional details..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Save Entry
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* AI Suggestions */}
        {aiSuggestions.length > 0 && (
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h2 className="text-xl">AI-Powered Suggestions</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {aiSuggestions.map((suggestion, idx) => (
                <div key={idx} className="bg-white rounded-lg p-4">
                  <div className="text-sm text-purple-600 font-medium mb-2 uppercase">
                    {suggestion.type}
                  </div>
                  <h3 className="font-medium mb-2">{suggestion.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                  <div className="text-sm text-green-600 font-medium">{suggestion.impact}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {loadingSuggestions && (
          <div className="bg-white rounded-lg p-6 mb-6 text-center">
            <div className="animate-pulse">Getting AI suggestions...</div>
          </div>
        )}

        {/* Resources List */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b">
            <h2 className="text-xl">Resource History</h2>
          </div>
          <div className="divide-y">
            {resources.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No resources tracked yet. Click "Add Resource" to get started.
              </div>
            ) : (
              resources.map(resource => (
                <div key={resource.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          resource.type === 'food' ? 'bg-green-100 text-green-700' :
                          resource.type === 'water' ? 'bg-blue-100 text-blue-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {resource.type}
                        </span>
                        <span className="font-medium">{resource.category}</span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>Total: {resource.quantity} {resource.unit}</div>
                      <div>
  Waste: {resource.wasteAmount} {resource.unit} (
  {resource.quantity > 0
    ? ((resource.wasteAmount / resource.quantity) * 100).toFixed(1)
    : "0"}
  %)
</div>
                        {resource.notes && <div className="italic">"{resource.notes}"</div>}
                        <div className="text-xs text-gray-500">
                          {new Date(resource.date).toLocaleDateString()} at {new Date(resource.date).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(resource.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
