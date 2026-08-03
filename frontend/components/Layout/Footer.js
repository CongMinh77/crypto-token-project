import Link from 'next/link';

/**
 * Footer component
 */
const Footer = () => {
  return (
    <footer className="bg-white shadow dark:bg-gray-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <img
                className="h-8 w-auto"
                src="/logo.png"
                alt="VND Token"
              />
              <span className="text-xl font-bold text-primary-600 dark:text-primary-400">VND Token</span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              VND Token là một dự án tiền mã hóa được xây dựng trên nền tảng Ethereum, tuân theo chuẩn ERC-20.
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-300">
                Sản phẩm
              </h3>
              <div className="mt-4 space-y-4">
                <Link href="/token" className="block text-base text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  Token
                </Link>
                <Link href="/staking" className="block text-base text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  Staking
                </Link>
                <Link href="/vesting" className="block text-base text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  Vesting
                </Link>
                <Link href="/governance" className="block text-base text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  Quản trị
                </Link>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-300">
                Hỗ trợ
              </h3>
              <div className="mt-4 space-y-4">
                <Link href="/docs" className="block text-base text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  Tài liệu
                </Link>
                <Link href="/faq" className="block text-base text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  FAQ
                </Link>
                <a href="https://github.com/vnd-token" target="_blank" rel="noopener noreferrer" className="block text-base text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  GitHub
                </a>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-300">
              Đăng ký nhận tin
            </h3>
            <p className="mt-4 text-base text-gray-500 dark:text-gray-400">
              Nhận thông báo mới nhất về dự án.
            </p>
            <form className="mt-4 sm:flex sm:max-w-md">
              <label htmlFor="email-address" className="sr-only">
                Địa chỉ email
              </label>
              <input
                type="email"
                name="email-address"
                id="email-address"
                autoComplete="email"
                required
                className="w-full min-w-0 appearance-none rounded-md border border-gray-300 bg-white py-2 px-4 text-base text-gray-900 placeholder-gray-500 shadow-sm focus:border-primary-500 focus:placeholder-gray-400 focus:outline-none focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                placeholder="Nhập email của bạn"
              />
              <div className="mt-3 rounded-md sm:mt-0 sm:ml-3 sm:flex-shrink-0">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center rounded-md border border-transparent bg-primary-600 py-2 px-4 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:bg-primary-500 dark:hover:bg-primary-600"
                >
                  Đăng ký
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <div className="mt-8 border-t border-gray-200 pt-8 dark:border-gray-700">
          <p className="text-base text-gray-400 dark:text-gray-300 text-center">
            &copy; {new Date().getFullYear()} VND Token. Đã đăng ký bản quyền.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
