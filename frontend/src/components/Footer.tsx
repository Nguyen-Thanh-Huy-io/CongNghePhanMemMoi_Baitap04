import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiLinkedin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-dark text-white mt-16">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4">ShopHub</h3>
            <p className="text-gray-400 text-sm">
              Cửa hàng trực tuyến hàng đầu cung cấp các sản phẩm chất lượng với giá tốt nhất.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Về Chúng Tôi</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-primary">Trang Chủ</Link></li>
              <li><Link to="/" className="hover:text-primary">Về Shop</Link></li>
              <li><Link to="/" className="hover:text-primary">Liên Hệ</Link></li>
              <li><Link to="/" className="hover:text-primary">FAQ</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-semibold mb-4">Hỗ Trợ Khách Hàng</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-primary">Chính Sách Bán Hàng</Link></li>
              <li><Link to="/" className="hover:text-primary">Chính Sách Bảo Mật</Link></li>
              <li><Link to="/" className="hover:text-primary">Điều Khoản Dịch Vụ</Link></li>
              <li><Link to="/" className="hover:text-primary">Hoàn Trả Hàng</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Liên Hệ</h4>
            <p className="text-sm text-gray-400 mb-2">
              Email: <a href="mailto:info@shophub.com" className="text-primary hover:underline">info@shophub.com</a>
            </p>
            <p className="text-sm text-gray-400 mb-4">
              Phone: <a href="tel:+1234567890" className="text-primary hover:underline">+1 234 567 890</a>
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-primary">
                <FiFacebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary">
                <FiTwitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary">
                <FiInstagram size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary">
                <FiLinkedin size={20} />
              </a>
            </div>
          </div>
        </div>

        <hr className="border-gray-700 mb-8" />

        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
          <p>&copy; 2026 ShopHub. All rights reserved.</p>
          <p>Designed and developed with ❤️</p>
        </div>
      </div>
    </footer>
  );
}
