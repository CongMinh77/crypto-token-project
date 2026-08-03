import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useWeb3Modal } from '@web3modal/react';
import { ethers } from 'ethers';
import { ArrowPathIcon } from '@heroicons/react/24/outline';

// Giả lập địa chỉ hợp đồng VND Token
const TOKEN_CONTRACT_ADDRESS = '0x1234567890123456789012345678901234567890';

// ABI của hợp đồng VND Token (phần quan trọng)
const TOKEN_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function transferFrom(address from, address to, uint256 amount) returns (bool)',
  'function mint(address to, uint256 amount)',
  'function burn(uint256 amount)',
  'function pause()',
  'function unpause()',
  'function paused() view returns (bool)',
  'function cap() view returns (uint256)'
];

/**
 * Token page component
 */
export default function Token() {
  const { address, isConnected } = useAccount();
  const { open } = useWeb3Modal();
  
  const [tokenInfo, setTokenInfo] = useState({
    name: 'Vietnam Digital Token',
    symbol: 'VND',
    decimals: 18,
    totalSupply: '100,000,000',
    cap: '1,000,000,000',
    paused: false
  });
  
  const [userBalance, setUserBalance] = useState('0');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [txStatus, setTxStatus] = useState({ type: '', message: '' });
  
  // Giả lập việc lấy thông tin token
  useEffect(() => {
    if (isConnected) {
      // Trong môi trường thực tế, chúng ta sẽ kết nối với blockchain và lấy dữ liệu thực
      setUserBalance('1,000.00');
    }
  }, [isConnected, address]);
  
  // Xử lý chuyển token
  const handleTransfer = async (e) => {
    e.preventDefault();
    
    if (!isConnected) {
      open();
      return;
    }
    
    if (!transferTo || !ethers.isAddress(transferTo)) {
      setTxStatus({ type: 'error', message: 'Địa chỉ không hợp lệ' });
      return;
    }
    
    if (!transferAmount || parseFloat(transferAmount) <= 0) {
      setTxStatus({ type: 'error', message: 'Số lượng không hợp lệ' });
      return;
    }
    
    setIsLoading(true);
    setTxStatus({ type: '', message: '' });
    
    try {
      // Giả lập giao dịch thành công
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setTxStatus({ 
        type: 'success', 
        message: `Đã chuyển ${transferAmount} VND đến ${transferTo.substring(0, 6)}...${transferTo.substring(transferTo.length - 4)}` 
      });
      
      // Cập nhật số dư (giả lập)
      const currentBalance = parseFloat(userBalance.replace(/,/g, ''));
      const newBalance = (currentBalance - parseFloat(transferAmount)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      setUserBalance(newBalance);
      
      // Reset form
      setTransferAmount('');
      setTransferTo('');
    } catch (error) {
      console.error('Transfer error:', error);
      setTxStatus({ type: 'error', message: 'Giao dịch thất bại. Vui lòng thử lại.' });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="bg-white dark:bg-gray-900">
      {/* Hero section */}
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-800"></div>
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              VND Token
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
              Quản lý và giao dịch token VND của bạn một cách dễ dàng và an toàn.
            </p>
          </div>
        </div>
      </div>

      {/* Token info section */}
      <div className="py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Thông tin Token
            </h2>
            
            <div className="mt-6 card p-6">
              <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Tên</dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">{tokenInfo.name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Ký hiệu</dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">{tokenInfo.symbol}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Tổng cung</dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">{tokenInfo.totalSupply} {tokenInfo.symbol}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Tổng cung tối đa</dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">{tokenInfo.cap} {tokenInfo.symbol}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Số thập phân</dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">{tokenInfo.decimals}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Trạng thái</dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${
                      tokenInfo.paused 
                        ? 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20 dark:bg-red-900/30 dark:text-red-400' 
                        : 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      {tokenInfo.paused ? 'Đã tạm dừng' : 'Đang hoạt động'}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* User balance and transfer section */}
      <div className="py-12 bg-gray-50 dark:bg-gray-800">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {/* Balance card */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Số dư của bạn</h3>
                
                {isConnected ? (
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Địa chỉ</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {address.substring(0, 6)}...{address.substring(address.length - 4)}
                      </span>
                    </div>
                    
                    <div className="mt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Số dư</span>
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">
                          {userBalance} {tokenInfo.symbol}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex justify-center">
                    <button
                      onClick={() => open()}
                      className="btn btn-primary"
                    >
                      Kết nối ví để xem số dư
                    </button>
                  </div>
                )}
              </div>
              
              {/* Transfer card */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Chuyển Token</h3>
                
                <form onSubmit={handleTransfer} className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="recipient" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Địa chỉ người nhận
                    </label>
                    <input
                      type="text"
                      id="recipient"
                      value={transferTo}
                      onChange={(e) => setTransferTo(e.target.value)}
                      placeholder="0x..."
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Số lượng
                    </label>
                    <div className="relative mt-1 rounded-md shadow-sm">
                      <input
                        type="number"
                        id="amount"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        placeholder="0.00"
                        className="block w-full rounded-md border-gray-300 pr-12 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        required
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <span className="text-gray-500 dark:text-gray-400 sm:text-sm">{tokenInfo.symbol}</span>
                      </div>
                    </div>
                  </div>
                  
                  {txStatus.message && (
                    <div className={`rounded-md p-4 ${
                      txStatus.type === 'error' 
                        ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
                        : txStatus.type === 'success' 
                          ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                          : ''
                    }`}>
                      <p className="text-sm">{txStatus.message}</p>
                    </div>
                  )}
                  
                  <div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full btn btn-primary flex justify-center items-center"
                    >
                      {isLoading ? (
                        <>
                          <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                          Đang xử lý...
                        </>
                      ) : (
                        'Chuyển Token'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
