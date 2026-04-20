import { useState, useEffect } from 'react';
import { Plus, Heart, DollarSign, Gavel, Gift, Filter, X } from 'lucide-react';
import { MarketplaceItem } from '../../../shared/types';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { processAuctionPayment, processSalePayment, sendSMSNotification, mockNotifications } from '../utils/mockApis';

type Condition = 'excellent' | 'good' | 'fair' | 'poor';
export function Marketplace() {
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'donation' | 'auction' | 'sale'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [notification, setNotification] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    type: 'donation' as 'donation' | 'auction' | 'sale',
    price: '',
    minBid: '',
    condition: 'good',
    location: '',
  });

  // Mock images for different item types
  const mockImages = [
    'https://images.unsplash.com/photo-1654078054613-a56cfcabdb84?w=400',
    'https://images.unsplash.com/photo-1683747095517-12bcc2308c72?w=400',
    'https://images.unsplash.com/photo-1769029265788-d7921a103403?w=400',
    'https://images.unsplash.com/photo-1768321611664-dd695a3ca382?w=400',
  ];

  useEffect(() => {
    const savedItems = getFromStorage<MarketplaceItem[]>(STORAGE_KEYS.MARKETPLACE_ITEMS, []);
    
    // Add some mock data if empty
    if (savedItems.length === 0) {
      const mockItems: MarketplaceItem[] = [
        {
          id: '1',
          title: 'Recycled Wooden Desk',
          description: 'Beautiful desk made from reclaimed wood. Sturdy and eco-friendly.',
          category: 'Furniture',
          type: 'sale',
          price: 150,
          imageUrl: mockImages[3],
          condition: 'excellent',
          location: 'Downtown',
          userId: 'user456',
          status: 'active',
          createdDate: new Date().toISOString(),
        },
        {
          id: '2',
          title: 'Winter Clothing Bundle',
          description: 'Gently used winter coats, sweaters, and accessories. Great condition.',
          category: 'Clothing',
          type: 'donation',
          imageUrl: mockImages[1],
          condition: 'good',
          location: 'Northside',
          userId: 'user789',
          status: 'active',
          createdDate: new Date().toISOString(),
        },
        {
          id: '3',
          title: 'Vintage Book Collection',
          description: 'Rare vintage books from the 1960s. Collector\'s items.',
          category: 'Books',
          type: 'auction',
          currentBid: 75,
          minBid: 50,
          imageUrl: mockImages[2],
          condition: 'good',
          location: 'Eastside',
          userId: 'user101',
          status: 'active',
          createdDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '4',
          title: 'Upcycled Plastic Containers',
          description: 'Creative storage solutions made from recycled plastic bottles.',
          category: 'Home & Garden',
          type: 'sale',
          price: 25,
          imageUrl: mockImages[0],
          condition: 'excellent',
          location: 'Westside',
          userId: 'user202',
          status: 'active',
          createdDate: new Date().toISOString(),
        },
      ];
      setItems(mockItems);
      saveToStorage(STORAGE_KEYS.MARKETPLACE_ITEMS, mockItems);
    } else {
      setItems(savedItems);
    }
  }, []);

  const handleAddItem = () => {
    const newItem: MarketplaceItem = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      category: formData.category,
      type: formData.type,
      price: formData.type === 'sale' ? parseFloat(formData.price) : undefined,
      minBid: formData.type === 'auction' ? parseFloat(formData.minBid) : undefined,
      currentBid: formData.type === 'auction' ? parseFloat(formData.minBid) : undefined,
      imageUrl: mockImages[Math.floor(Math.random() * mockImages.length)],
      condition: formData.condition as 'excellent' | 'good' | 'fair' | 'poor',
      location: formData.location,
      userId: 'currentUser',
      status: 'active',
      createdDate: new Date().toISOString(),
      endDate: formData.type === 'auction' ? 
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : undefined,
    };

    const updated = [newItem, ...items];
    setItems(updated);
    saveToStorage(STORAGE_KEYS.MARKETPLACE_ITEMS, updated);

    setShowAddForm(false);
    setFormData({
      title: '',
      description: '',
      category: '',
      type: 'donation',
      price: '',
      minBid: '',
      condition: 'good',
      location: '',
    });

    setNotification('Item added successfully!');
    setTimeout(() => setNotification(''), 3000);
  };

  const handlePurchase = async (item: MarketplaceItem) => {
    if (item.type === 'sale' && item.price) {
      const result = await processSalePayment(item.id, item.price);
      if (result.success) {
        setNotification(`Purchase successful! Payment ID: ${result.paymentId}`);
        setTimeout(() => setNotification(''), 5000);
      }
    }
  };

  const handlePlaceBid = async () => {
    if (!selectedItem || !bidAmount) return;
    
    const bid = parseFloat(bidAmount);
    if (bid <= (selectedItem.currentBid || selectedItem.minBid || 0)) {
      setNotification('Bid must be higher than current bid!');
      setTimeout(() => setNotification(''), 3000);
      return;
    }

    const result = await processAuctionPayment(selectedItem.id, bid);
    if (result.success) {
      const updatedItems = items.map(item =>
        item.id === selectedItem.id ? { ...item, currentBid: bid } : item
      );
      setItems(updatedItems);
      saveToStorage(STORAGE_KEYS.MARKETPLACE_ITEMS, updatedItems);
      
      setNotification(`Bid placed successfully! You are now the highest bidder.`);
      setSelectedItem(null);
      setBidAmount('');
      setTimeout(() => setNotification(''), 5000);
    }
  };

  const handleRequestDonation = async (item: MarketplaceItem) => {
    const notifications = mockNotifications();
    await sendSMSNotification(
      '+1234567890',
      notifications.donationConfirmed(item.title)
    );
    
    setNotification(`Donation request sent for "${item.title}"! You'll receive a confirmation SMS.`);
    setTimeout(() => setNotification(''), 5000);
  };

  const filteredItems = filterType === 'all' 
    ? items 
    : items.filter(item => item.type === filterType);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl mb-2">Marketplace</h1>
            <p className="text-gray-600">Donate, auction, or sell your items</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            List Item
          </button>
        </div>

        {notification && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
            {notification}
          </div>
        )}

        {/* Add Item Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl">List New Item</h2>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-2">Item Type</label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        onClick={() => setFormData({ ...formData, type: 'donation' })}
                        className={`p-3 border rounded-lg flex flex-col items-center gap-2 ${
                          formData.type === 'donation' ? 'border-purple-600 bg-purple-50' : 'border-gray-300'
                        }`}
                      >
                        <Gift className="w-6 h-6" />
                        <span className="text-sm">Donation</span>
                      </button>
                      <button
                        onClick={() => setFormData({ ...formData, type: 'auction' })}
                        className={`p-3 border rounded-lg flex flex-col items-center gap-2 ${
                          formData.type === 'auction' ? 'border-purple-600 bg-purple-50' : 'border-gray-300'
                        }`}
                      >
                        <Gavel className="w-6 h-6" />
                        <span className="text-sm">Auction</span>
                      </button>
                      <button
                        onClick={() => setFormData({ ...formData, type: 'sale' })}
                        className={`p-3 border rounded-lg flex flex-col items-center gap-2 ${
                          formData.type === 'sale' ? 'border-purple-600 bg-purple-50' : 'border-gray-300'
                        }`}
                      >
                        <DollarSign className="w-6 h-6" />
                        <span className="text-sm">Sale</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm mb-2">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={e => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder="Item name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows={3}
                      placeholder="Describe your item..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm mb-2">Category</label>
                      <input
                        type="text"
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="e.g., Furniture, Clothing"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm mb-2">Condition</label>
                      <select
                        value={formData.condition}
                        onChange={e => setFormData({ ...formData, condition: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="excellent">Excellent</option>
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                        <option value="poor">Poor</option>
                      </select>
                    </div>
                  </div>

                  {formData.type === 'sale' && (
                    <div>
                      <label className="block text-sm mb-2">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  )}

                  {formData.type === 'auction' && (
                    <div>
                      <label className="block text-sm mb-2">Minimum Bid ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.minBid}
                        onChange={e => setFormData({ ...formData, minBid: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm mb-2">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={e => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder="City or neighborhood"
                      required
                    />
                  </div>

                  <button
                    onClick={handleAddItem}
                    className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    List Item
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bid Modal */}
        {selectedItem && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl">Place Bid</h2>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-4">
                <h3 className="font-medium mb-2">{selectedItem.title}</h3>
                <p className="text-sm text-gray-600">Current bid: ${selectedItem.currentBid || selectedItem.minBid}</p>
              </div>

              <div className="mb-4">
                <label className="block text-sm mb-2">Your Bid ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={bidAmount}
                  onChange={e => setBidAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder={`Minimum: ${(selectedItem.currentBid || selectedItem.minBid || 0) + 1}`}
                />
              </div>

              <button
                onClick={handlePlaceBid}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Place Bid
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              filterType === 'all' ? 'bg-purple-600 text-white' : 'bg-white border border-gray-300'
            }`}
          >
            <Filter className="w-4 h-4" />
            All Items
          </button>
          <button
            onClick={() => setFilterType('donation')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              filterType === 'donation' ? 'bg-purple-600 text-white' : 'bg-white border border-gray-300'
            }`}
          >
            <Gift className="w-4 h-4" />
            Donations
          </button>
          <button
            onClick={() => setFilterType('auction')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              filterType === 'auction' ? 'bg-purple-600 text-white' : 'bg-white border border-gray-300'
            }`}
          >
            <Gavel className="w-4 h-4" />
            Auctions
          </button>
          <button
            onClick={() => setFilterType('sale')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              filterType === 'sale' ? 'bg-purple-600 text-white' : 'bg-white border border-gray-300'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            For Sale
          </button>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(item => (
            <div key={item.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative h-48 bg-gray-200">
               <img 
  src={item.imageUrl} 
  className="w-full h-48 object-cover rounded-lg" 
/>
                <div className="absolute top-3 right-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    item.type === 'donation' ? 'bg-green-100 text-green-700' :
                    item.type === 'auction' ? 'bg-blue-100 text-blue-700' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {item.type}
                  </span>
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-medium text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                  <span>{item.category}</span>
                  <span className="capitalize">{item.condition}</span>
                </div>

                {item.type === 'sale' && (
                  <div className="mb-3">
                    <span className="text-2xl font-bold text-purple-600">${item.price}</span>
                  </div>
                )}

                {item.type === 'auction' && (
                  <div className="mb-3">
                    <div className="text-sm text-gray-600">Current Bid</div>
                    <span className="text-2xl font-bold text-blue-600">${item.currentBid || item.minBid}</span>
                  </div>
                )}

                <div className="flex gap-2">
                  {item.type === 'donation' && (
                    <button
                      onClick={() => handleRequestDonation(item)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                    >
                      Request
                    </button>
                  )}
                  {item.type === 'auction' && (
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Place Bid
                    </button>
                  )}
                  {item.type === 'sale' && (
                    <button
                      onClick={() => handlePurchase(item)}
                      className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                    >
                      Purchase
                    </button>
                  )}
                </div>

                <div className="mt-3 text-xs text-gray-500">
                  {item.location} • {new Date(item.createdDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-500">No items found in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}
