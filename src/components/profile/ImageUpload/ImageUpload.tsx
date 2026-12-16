'use client';

import { useState, type CSSProperties } from 'react';

import { IcProfileImage, IcTrashCan } from '@/assets/icons';
import { usePhotoPicker } from '@/common/hooks/usePhotoPicker';
import { ImageActionSheet } from '@/components/common/ImageActionSheet/ImageActionSheet';

import * as styles from './imageUpload.css';

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

interface ImageUploadProps {
  value: string | null;
  onChange: (value: string | null) => void;
  onSelectFile?: (file: File) => void;
  onRemove?: () => void;
  size?: number;
  topSpacing?: number;
}

export function ImageUpload({
  value,
  onChange,
  onSelectFile,
  onRemove,
  size = 20,
  topSpacing = 6.3,
}: ImageUploadProps) {
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);

  const handleSelectImage = async (file: File) => {
    onChange(await readFileAsDataUrl(file));
    onSelectFile?.(file);
  };

  const { fileInputRef, openPicker, handleFileChange } = usePhotoPicker(handleSelectImage);

  const handleImageClick = () => {
    if (value) {
      setIsActionSheetOpen(true);
      return;
    }
    openPicker();
  };

  const handleChangeImage = () => {
    setIsActionSheetOpen(false);
    openPicker();
  };

  const handleDeleteImage = () => {
    setIsActionSheetOpen(false);
    onChange(null);
    onRemove?.();
  };

  return (
    <section
      className={styles.profileWrapper}
      style={
        {
          '--profile-wrapper-top-spacing': `${topSpacing}rem`,
          '--profile-image-size': `${size}rem`,
          '--profile-image-button-size': `${size * 0.24}rem`,
        } as CSSProperties
      }
    >
      <div className={styles.profileImageWrapper}>
        {value ? (
          <img
            src={value}
            alt="선택한 프로필 사진"
            className={styles.profileImage}
            decoding="sync"
            onClick={handleImageClick}
          />
        ) : (
          <IcProfileImage className={styles.profileImage} onClick={handleImageClick} />
        )}

        <button
          type="button"
          className={styles.imageChangeButton}
          onClick={handleImageClick}
          aria-label={value ? '프로필 사진 변경 또는 삭제' : '프로필 사진 선택'}
        >
          {value ? <IcTrashCan /> : '+'}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenInput}
        onChange={handleFileChange}
      />

      <ImageActionSheet
        isOpen={isActionSheetOpen}
        onClose={() => setIsActionSheetOpen(false)}
        onChangeImage={handleChangeImage}
        onDeleteImage={handleDeleteImage}
      />
    </section>
  );
}

export default ImageUpload;
