import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// 운영 빌드와 기존 사용자 훅을 건드리지 않는다.
if (
  !process.env.CI &&
  process.env.HUSKY !== '0' &&
  existsSync('.git') &&
  existsSync('node_modules/husky')
) {
  const hooks = execFileSync('git', ['config', '--get', '--default', '', 'core.hooksPath'], {
    encoding: 'utf8',
  }).trim();
  if (!hooks || hooks === '.husky/_') {
    const { default: install } = await import('husky');
    const result = install();
    if (result) console.warn(result);
  }
}
