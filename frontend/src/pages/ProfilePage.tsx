import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI, orderAPI } from '../utils/api';
import { useAuthStore } from '../store/auth';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiMapPin, FiEdit2, FiPackage } from 'react-icons/fi';

interface UserProfile {
  id: number;
  email: string;
  username: string;
  fullName: string;
  phone?: string;
  address?: string;
  avatar?: string;
  role: string;
}

interface Order {
  id: number;
  orderNumber: string;
  totalPrice: number;
  status: string;
  createdAt: string;
  items: any[];
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
  });

  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfileAndOrders();
  }, []);

  const fetchProfileAndOrders = async () => {
    try {
      setIsLoading(true);
      const [profileRes, ordersRes] = await Promise.all([
        userAPI.getProfile(),
        orderAPI.getAll(),
      ]);

      setProfile(profileRes.data);
      setOrders(ordersRes.data.orders);
      setFormData({
        fullName: profileRes.data.fullName,
        phone: profileRes.data.phone || '',
        address: profileRes.data.address || '',
      });
    } catch (error: any) {
      toast.error('Failed to load profile');
      if (error.response?.status === 401) {
        logout();
        navigate('/login');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await userAPI.updateProfile(formData);
      setProfile(response.data.user);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  if (isLoading) {
    return (
      <div className="container py-12 flex items-center justify-center">
        <div className="animate-spin text-primary text-5xl">⏳</div>
      </div>
    );
  }

  return (
    <div className="bg-light py-12 min-h-screen">
      <div className="container max-w-4xl">
        {/* Profile Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card p-6 text-center">
              {profile?.avatar && (
                <img
                  src={profile.avatar}
                  alt={profile.fullName}
                  className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                />
              )}
              <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl">
                {profile?.fullName.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold mb-2">{profile?.fullName}</h2>
              <p className="text-sm text-gray-600 mb-4">@{profile?.username}</p>
              <div className="space-y-2 text-sm text-gray-600 mb-6">
                <p className="flex items-center gap-2">
                  <FiMail size={16} />
                  {profile?.email}
                </p>
                {profile?.phone && (
                  <p className="flex items-center gap-2">
                    <FiPhone size={16} />
                    {profile.phone}
                  </p>
                )}
                {profile?.address && (
                  <p className="flex items-center gap-2">
                    <FiMapPin size={16} />
                    {profile.address}
                  </p>
                )}
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <FiEdit2 size={16} />
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
          </div>

          {/* Edit Form or Info */}
          <div className="lg:col-span-2">
            {isEditing ? (
              <div className="card p-6">
                <h3 className="text-lg font-bold mb-6">Edit Profile</h3>
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Address
                    </label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="input"
                      rows={3}
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">
                    Save Changes
                  </button>
                </form>
              </div>
            ) : (
              <div className="card p-6 space-y-4">
                <h3 className="text-lg font-bold mb-6">Account Information</h3>

                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Email
                  </label>
                  <p className="text-lg">{profile?.email}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Username
                  </label>
                  <p className="text-lg">@{profile?.username}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Full Name
                  </label>
                  <p className="text-lg">{profile?.fullName}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Phone
                  </label>
                  <p className="text-lg">{profile?.phone || 'Not provided'}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Address
                  </label>
                  <p className="text-lg">{profile?.address || 'Not provided'}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Role
                  </label>
                  <p className="text-lg uppercase">{profile?.role}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Orders Section */}
        <div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <FiPackage className="text-primary" />
            My Orders
          </h2>

          {orders.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-gray-600 mb-6">You haven't placed any orders yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="card p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Order Number</p>
                      <p className="font-semibold">{order.orderNumber}</p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Total</p>
                      <p className="font-semibold text-primary text-lg">
                        ${order.totalPrice.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <span
                        className={`px-3 py-1 rounded text-xs font-semibold ${
                          order.status === 'DELIVERED'
                            ? 'bg-green-100 text-green-700'
                            : order.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-semibold">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="border-t pt-4">
                    <p className="text-sm font-semibold mb-2">
                      Items: {order.items.length}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-gray-100 px-3 py-1 rounded text-gray-700"
                        >
                          {item.product.name} x{item.quantity}
                        </span>
                      ))}
                      {order.items.length > 3 && (
                        <span className="text-xs bg-gray-100 px-3 py-1 rounded text-gray-700">
                          +{order.items.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
