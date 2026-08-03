import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useWeb3Modal } from '@web3modal/react';
import { useAccount, useDisconnect } from 'wagmi';
import { Disclosure } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

interface NavigationItem {
  name: string;
  href: string;
}

/**
 * Header component with navigation and wallet connection
 */
const Header = () => {
  const router = useRouter();
  const { open } = useWeb3Modal();
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const [mounted, setMounted] = useState(false);

  // Format address for display
  const formatAddress = (addr: string | undefined): string => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  // When mounted on client, now we can show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  // Navigation items
  const navigation: NavigationItem[] = [
    { name: 'Trang chủ', href: '/' },
    { name: 'Token', href: '/token' },
    { name: 'Staking', href: '/staking' },
    { name: 'Vesting', href: '/vesting' },
    { name: 'Quản trị', href: '/governance' },
  ];

  // Check if a nav item is active
  const isActive = (path: string): boolean => {
    return router.pathname === path;
  };

  if (!mounted) return null;

  return (
    <Disclosure as="nav" className="bg-white shadow dark:bg-gray-800">
      {({ open }) => (
        <>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 justify-between">
              <div className="flex">
                <div className="flex flex-shrink-0 items-center">
                  <Link href="/" className="flex items-center space-x-2">
                    <img
                      className="h-8 w-auto"
                      src="/logo.png"
                      alt="VND Token"
                    />
                    <span className="text-xl font-bold text-primary-600 dark:text-primary-400">VND Token</span>
                  </Link>
                </div>
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`inline-flex items-center px-1 pt-1 text-sm font-medium ${
                        isActive(item.href)
                          ? 'border-b-2 border-primary-500 text-gray-900 dark:text-white'
                          : 'border-b-2 border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white'
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:items-center">
                <div className="flex items-center space-x-4">
                  {isConnected ? (
                    <div className="flex items-center space-x-4">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {formatAddress(address)}
                      </span>
                      <button
                        onClick={() => disconnect()}
                        className="btn btn-outline text-sm"
                      >
                        Ngắt kết nối
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => open()}
                      className="btn btn-primary"
                    >
                      Kết nối ví
                    </button>
                  )}
                </div>
              </div>
              <div className="-mr-2 flex items-center sm:hidden">
                {/* Mobile menu button */}
                <Disclosure.Button className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 dark:hover:bg-gray-700">
                  <span className="sr-only">Mở menu</span>
                  {open ? (
                    <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                  )}
                </Disclosure.Button>
              </div>
            </div>
          </div>

          <Disclosure.Panel className="sm:hidden">
            <div className="space-y-1 pb-3 pt-2">
              {navigation.map((item) => (
                <Disclosure.Button
                  key={item.name}
                  as="a"
                  href={item.href}
                  className={`block border-l-4 py-2 pl-3 pr-4 text-base font-medium ${
                    isActive(item.href)
                      ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-gray-700 dark:text-primary-300'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white'
                  }`}
                >
                  {item.name}
                </Disclosure.Button>
              ))}
            </div>
            <div className="border-t border-gray-200 pb-3 pt-4 dark:border-gray-700">
              <div className="flex items-center px-4">
                {isConnected ? (
                  <div className="flex flex-col space-y-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {formatAddress(address)}
                    </span>
                    <button
                      onClick={() => disconnect()}
                      className="btn btn-outline text-sm"
                    >
                      Ngắt kết nối
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => open()}
                    className="btn btn-primary w-full"
                  >
                    Kết nối ví
                  </button>
                )}
              </div>
            </div>
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );
};

export default Header;
