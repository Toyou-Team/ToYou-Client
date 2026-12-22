'use client';

import { useRouter } from 'next/navigation';

import { IcChevronLeft } from '@/assets/icons';
import { IconButton } from '../IconButton';

interface BackButtonProps {
  link?: string;
  // 기본 뒤로가기 대신 실행
  onClick?: () => void;
}

export function BackButton({ link, onClick }: BackButtonProps) {
  const router = useRouter();

  const handleClickBackButton = () => {
    if (link) {
      router.push(link);
    } else {
      router.back();
    }
  };

  return <IconButton icon={<IcChevronLeft />} label="뒤로가기" onClick={onClick ?? handleClickBackButton} />;
}
