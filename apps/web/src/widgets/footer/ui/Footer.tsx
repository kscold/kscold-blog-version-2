import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const links = {
    social: [
      { label: 'GitHub', href: 'https://github.com/kscold' },
      { label: 'Instagram', href: 'https://www.instagram.com/ks_cold' },
      { label: 'Email', href: 'mailto:contact@coldcraft.dev' },
    ],
    quick: [
      { label: 'Blog', href: '/blog' },
      { label: 'Feed', href: '/feed' },
      { label: 'Product', href: '/product' },
      { label: 'Admin Night', href: '/admin-night' },
      { label: 'Vault', href: '/vault' },
      { label: '개발 지식 노트', href: '/notes' },
      { label: 'Guestbook', href: '/guestbook' },
      { label: 'Info', href: '/info' },
    ],
  };

  return (
    <footer className="mt-8 rounded-t-3xl border border-b-0 border-surface-200 bg-white sm:mt-12 lg:rounded-tr-none lg:rounded-tl-4xl lg:border-r-0 **:focus-visible:outline-2 **:focus-visible:outline-sky-700 **:focus-visible:outline-offset-2">
      <div className="max-w-7xl mx-auto px-5 py-9 sm:py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-[1.3fr_1fr_auto] md:gap-8 xl:grid-cols-[1.5fr_1fr_0.55fr]">
          {/* 브랜드 영역 */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <Image
                src="/logo.svg"
                alt=""
                width={28}
                height={28}
                className="opacity-90 group-hover:opacity-100"
              />
              <span className="text-2xl font-sans font-bold text-surface-900 group-hover:text-surface-700">
                KSCOLD
              </span>
            </Link>
            <p className="mt-1 text-xs text-surface-600">by Colding</p>
            <p className="mt-4 text-sm text-surface-700 leading-relaxed max-w-sm text-balance">
              지식을 기록하고, 기록을 연결하고,
              <br />
              <span className="text-surface-700 font-semibold">연결을 공유합니다.</span>
            </p>
            <p className="mt-3 max-w-md break-keep text-sm leading-relaxed text-surface-600">
              개발자{' '}
              <Link
                href="/info"
                className="text-surface-600 underline underline-offset-4 hover:text-surface-800"
              >
                김승찬
              </Link>
              이 운영하는 기술 블로그입니다.
            </p>
          </div>

          {/* 네비게이션 */}
          <div>
            <h2 className="mb-2 text-sm font-semibold text-surface-900">둘러보기</h2>
            <ul className="grid grid-flow-col grid-rows-4 gap-x-3 max-md:block">
              {links.quick.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-sm text-surface-600 pointer-fine:min-h-9 hover:text-surface-950 hover:underline active:text-sky-800"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 연결 정보 */}
          <div>
            <h2 className="mb-2 text-sm font-semibold text-surface-900">연락처</h2>
            <ul className="space-y-0">
              {links.social.map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-sm text-surface-600 pointer-fine:min-h-9 hover:text-surface-950 hover:underline active:text-sky-800"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 사업자 정보 */}
        <div className="mt-6 pt-6 border-t border-surface-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-surface-600 wrap-anywhere leading-relaxed">
            <div className="space-y-1">
              <p>
                <span className="text-surface-700 font-semibold">상호</span> 콜딩(Colding)
              </p>
              <p>
                <span className="text-surface-700 font-semibold">대표</span> 김승찬
              </p>
              <p>
                <span className="text-surface-700 font-semibold">사업자등록번호</span> 457-49-00942
              </p>
            </div>
            <div className="space-y-1">
              <p>
                <span className="text-surface-700 font-semibold">주소</span> 경기도 김포시
                김포한강9로75번길 66, 5층 (구래동, 국제프라자)
              </p>
              <p>
                <span className="text-surface-700 font-semibold">개발자</span>{' '}
                <a
                  href="mailto:developerkscold@gmail.com"
                  className="hover:text-surface-600 transition-colors"
                >
                  developerkscold@gmail.com
                </a>
              </p>
              <p>
                <span className="text-surface-700 font-semibold">사업자</span>{' '}
                <a
                  href="mailto:coldingcontact@gmail.com"
                  className="hover:text-surface-600 transition-colors"
                >
                  coldingcontact@gmail.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* 하단 줄 */}
        <div className="mt-6 pt-5 border-t border-surface-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pr-14 sm:pr-0">
            <p className="text-xs text-surface-600">
              &copy; {currentYear} Colding. All rights reserved.
            </p>
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center text-sm text-surface-700 hover:text-surface-900 font-semibold transition-colors"
            >
              개인정보 처리방침
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
