import { BrandLoader } from '@/components/chrome/BrandLoader';

export default function Loading() {
  return (
    <div className="theme-plum flex min-h-[100svh] items-center justify-center bg-bg">
      <BrandLoader />
    </div>
  );
}
