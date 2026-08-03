import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRightIcon, ArrowDownIcon, CurrencyDollarIcon, ShieldCheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';

/**
 * Home page component
 */
export default function Home() {
  const [activeTab, setActiveTab] = useState('token');

  const features = [
    {
      name: 'Bảo mật cao',
      description: 'Được phát triển với các tiêu chuẩn bảo mật hàng đầu và tuân thủ các tiêu chuẩn ERC-20.',
      icon: ShieldCheckIcon,
    },
    {
      name: 'Staking linh hoạt',
      description: 'Stake token của bạn để nhận phần thưởng hấp dẫn với thời gian stake tối thiểu là 30 ngày.',
      icon: CurrencyDollarIcon,
    },
    {
      name: 'Quản trị phi tập trung',
      description: 'Tham gia vào việc quản trị dự án thông qua hệ thống DAO, nơi người nắm giữ token có thể đề xuất và bỏ phiếu.',
      icon: UserGroupIcon,
    },
  ];

  const tokenomics = {
    totalSupply: '100,000,000 VND',
    maxSupply: '1,000,000,000 VND',
    distribution: [
      { name: 'Đội ngũ phát triển', percentage: 15 },
      { name: 'Nhà đầu tư ban đầu', percentage: 20 },
      { name: 'Quỹ phát triển hệ sinh thái', percentage: 25 },
      { name: 'Staking và phần thưởng', percentage: 30 },
      { name: 'Dự trữ', percentage: 10 },
    ],
  };

  const roadmap = [
    {
      phase: 'Giai đoạn 1: Q4/2025',
      milestones: [
        'Phát triển và kiểm thử hợp đồng thông minh',
        'Kiểm toán bảo mật',
        'Phát hành token trên mạng thử nghiệm',
      ],
    },
    {
      phase: 'Giai đoạn 2: Q1/2026',
      milestones: [
        'Phát hành token trên mạng chính',
        'Ra mắt tính năng staking',
        'Niêm yết trên các sàn giao dịch phi tập trung',
      ],
    },
    {
      phase: 'Giai đoạn 3: Q2/2026',
      milestones: [
        'Ra mắt hệ thống quản trị DAO',
        'Mở rộng hệ sinh thái với các ứng dụng DeFi',
        'Phát triển các đối tác chiến lược',
      ],
    },
    {
      phase: 'Giai đoạn 4: Q3/2026',
      milestones: [
        'Niêm yết trên các sàn giao dịch tập trung',
        'Mở rộng sang các blockchain khác',
        'Phát triển các ứng dụng thực tế',
      ],
    },
  ];

  return (
    <div className="bg-white dark:bg-gray-900">
      {/* Hero section */}
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-800"></div>
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
              VND Token - Đồng Tiền Số Việt Nam
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
              Một dự án tiền mã hóa được xây dựng trên nền tảng Ethereum, với các tính năng staking, vesting và quản trị phi tập trung.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/token" className="btn btn-primary flex items-center space-x-2">
                <span>Khám phá ngay</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <a href="#features" className="btn btn-outline flex items-center space-x-2">
                <span>Tìm hiểu thêm</span>
                <ArrowDownIcon className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Features section */}
      <div id="features" className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Tính năng nổi bật
            </h2>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
              VND Token được thiết kế với nhiều tính năng hiện đại, đáp ứng nhu cầu của người dùng và nhà đầu tư.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.name} className="card p-6 flex flex-col">
                  <dt className="flex items-center gap-x-3 text-lg font-semibold leading-7 text-gray-900 dark:text-white">
                    <feature.icon className="h-6 w-6 flex-none text-primary-600 dark:text-primary-400" aria-hidden="true" />
                    {feature.name}
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600 dark:text-gray-300">
                    <p className="flex-auto">{feature.description}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Tokenomics and Roadmap Tabs */}
      <div className="py-16 sm:py-24 bg-gray-50 dark:bg-gray-800">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Thông tin dự án
            </h2>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
              Tìm hiểu thêm về tokenomics và lộ trình phát triển của VND Token.
            </p>
          </div>

          <div className="mt-10">
            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="-mb-px flex space-x-8 justify-center" aria-label="Tabs">
                <button
                  onClick={() => setActiveTab('token')}
                  className={`${
                    activeTab === 'token'
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  } whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium`}
                >
                  Tokenomics
                </button>
                <button
                  onClick={() => setActiveTab('roadmap')}
                  className={`${
                    activeTab === 'roadmap'
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  } whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium`}
                >
                  Lộ trình
                </button>
              </nav>
            </div>

            {/* Tab content */}
            <div className="mt-10">
              {activeTab === 'token' && (
                <div className="space-y-10">
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    <div className="card p-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Thông tin cơ bản</h3>
                      <dl className="mt-4 space-y-4">
                        <div className="flex justify-between">
                          <dt className="text-gray-600 dark:text-gray-300">Tên:</dt>
                          <dd className="font-medium text-gray-900 dark:text-white">Vietnam Digital Token</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-gray-600 dark:text-gray-300">Ký hiệu:</dt>
                          <dd className="font-medium text-gray-900 dark:text-white">VND</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-gray-600 dark:text-gray-300">Chuẩn:</dt>
                          <dd className="font-medium text-gray-900 dark:text-white">ERC-20</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-gray-600 dark:text-gray-300">Tổng cung ban đầu:</dt>
                          <dd className="font-medium text-gray-900 dark:text-white">{tokenomics.totalSupply}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-gray-600 dark:text-gray-300">Tổng cung tối đa:</dt>
                          <dd className="font-medium text-gray-900 dark:text-white">{tokenomics.maxSupply}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="card p-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Phân bổ token</h3>
                      <ul className="mt-4 space-y-4">
                        {tokenomics.distribution.map((item, index) => (
                          <li key={index} className="flex items-center justify-between">
                            <span className="text-gray-600 dark:text-gray-300">{item.name}</span>
                            <div className="flex items-center">
                              <div className="w-32 bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mr-2">
                                <div
                                  className="bg-primary-600 h-2.5 rounded-full dark:bg-primary-500"
                                  style={{ width: `${item.percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">{item.percentage}%</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'roadmap' && (
                <div className="space-y-8">
                  <ol className="relative border-l border-gray-200 dark:border-gray-700">
                    {roadmap.map((item, index) => (
                      <li key={index} className="mb-10 ml-6">
                        <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 ring-8 ring-white dark:bg-primary-900 dark:ring-gray-800">
                          <span className="text-primary-800 dark:text-primary-200">{index + 1}</span>
                        </span>
                        <h3 className="mb-1 flex items-center text-lg font-semibold text-gray-900 dark:text-white">
                          {item.phase}
                        </h3>
                        <ul className="mt-2 list-disc list-inside text-base text-gray-600 dark:text-gray-300">
                          {item.milestones.map((milestone, idx) => (
                            <li key={idx}>{milestone}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600 dark:bg-primary-900">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8 lg:py-40">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Sẵn sàng tham gia cùng chúng tôi?
          </h2>
          <p className="mt-6 text-lg leading-8 text-primary-100">
            Khám phá tiềm năng của VND Token và trở thành một phần của hệ sinh thái tiền mã hóa Việt Nam.
          </p>
          <div className="mt-10 flex items-center gap-x-6">
            <Link href="/token" className="btn bg-white text-primary-600 hover:bg-primary-50">
              Bắt đầu ngay
            </Link>
            <Link href="/docs" className="text-sm font-semibold leading-6 text-white">
              Xem tài liệu <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
