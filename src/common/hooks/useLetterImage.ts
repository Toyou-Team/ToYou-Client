'use client';

import { useEffect, useRef, useState } from 'react';

import { deleteLetterImage, useUploadLetterImageMutation } from '@/common/apis/letter';
import { useAlertModal } from '@/common/hooks/useAlertModal';
import { decodeImage, isDarkImageTop } from '@/utils/image';

// 편지 사진: 미리보기, 업로드, 편지에 연결되지 않은 업로드 사진 삭제
export function useLetterImage() {
  const openAlert = useAlertModal();
  const { mutate: uploadImage, isPending: isUploadingImage } = useUploadLetterImageMutation();

  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  // 업로드가 끝난 사진의 key. 편지를 보내기 전까지는 편지에 연결되지 않은 상태
  const [imageObjectKey, setImageObjectKey] = useState<string | null>(null);
  const [isDarkImage, setIsDarkImage] = useState<boolean>();
  // 마지막으로 고른 사진의 미리보기 주소
  const latestPreviewRef = useRef<string | null>(null);

  // 교체된 미리보기 메모리 해제
  useEffect(
    () => () => {
      if (backgroundImage) URL.revokeObjectURL(backgroundImage);
    },
    [backgroundImage],
  );

  // 사진을 지우거나 바꾸거나 작성을 취소하면, 편지에 연결되지 않은 업로드 사진을 지운다
  const discardUploadedImage = () => {
    if (imageObjectKey) deleteLetterImage(imageObjectKey);
    setImageObjectKey(null);
  };

  const clearPreview = () => {
    latestPreviewRef.current = null;
    setBackgroundImage(null);
  };

  const selectImage = (file: File) => {
    discardUploadedImage();

    const previewUrl = URL.createObjectURL(file);
    latestPreviewRef.current = previewUrl;
    decodeImage(previewUrl).then(() => {
      if (latestPreviewRef.current === previewUrl) setBackgroundImage(previewUrl);
      else URL.revokeObjectURL(previewUrl);
    });
    isDarkImageTop(file).then(setIsDarkImage);

    uploadImage(file, {
      onSuccess: ({ key }) => setImageObjectKey(key),
      onError: (error) => {
        clearPreview();
        openAlert({ title: '사진을 올리지 못했어요', description: error.message });
      },
    });
  };

  const removeImage = () => {
    discardUploadedImage();
    clearPreview();
  };

  return {
    backgroundImage,
    imageObjectKey,
    isDarkImage,
    isUploadingImage,
    selectImage,
    removeImage,
    discardUploadedImage,
  };
}
