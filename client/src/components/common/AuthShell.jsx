import SafeImage from './SafeImage';
import Logo from './Logo';
import { IMAGES } from '@/utils/images';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-8rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Logo className="mb-8 inline-block lg:hidden" />
          <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-stone">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-stone">{footer}</div>}
        </div>
      </div>
      <div className="relative hidden lg:block">
        <SafeImage src={IMAGES.story} alt="A calm, sunlit living room with natural wood furniture" className="absolute inset-0 h-full w-full object-cover" />
      </div>
    </div>
  );
}