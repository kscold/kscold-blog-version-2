'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SidebarMobileLink {
  label: string;
  href: string;
}

interface SidebarMobileNavProps {
  links: SidebarMobileLink[];
}

export function SidebarMobileNav({ links }: SidebarMobileNavProps) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="모바일 메뉴"
      className="lg:hidden pb-6 border-b border-surface-200/50 space-y-1 mt-2"
    >
      {links.map(link => (
        <Link
          key={link.href}
          href={link.href}
          prefetch={false}
          data-testid={`sidebar-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
          aria-current={
            pathname === link.href || pathname.startsWith(link.href + '/') ? 'page' : undefined
          }
          className="gallery-tab flex min-h-11 items-center px-4 text-base"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
