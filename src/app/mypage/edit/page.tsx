'use client';

import { useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';

import { hasErrorCode } from '@/common/apis/client';
import { ACCOUNT_SUSPENDED } from '@/common/apis/constants/error-code';
import { useAlertModal } from '@/common/hooks/useAlertModal';
import { useConfirmModal } from '@/common/hooks/useConfirmModal';
import { useNicknameCheck } from '@/common/hooks/useNicknameCheck';
import { Header } from '@/components/common/Header/Header';
import { BackButton } from '@/components/common/BackButton/BackButton';
import { NavBar } from '@/components/common/NavBar/NavBar';
import TextField from '@/components/common/TextField/TextField';
import { ImageUpload } from '@/components/profile/ImageUpload/ImageUpload';
import {
  GENDER_LABEL,
  useDeleteProfileImageMutation,
  useProfileQuery,
  useUpdateProfileMutation,
  useUploadProfileImageMutation,
} from '@/common/apis/profile';
import { getNicknameError, getNicknameServerError, NICKNAME_LENGTH_ERROR, NICKNAME_MAX_LENGTH } from '@/utils/nickname';
import { countChars, sliceChars } from '@/utils/text';

import * as styles from './edit.css';

const isSuspended = (error: Error) => hasErrorCode(error, ACCOUNT_SUSPENDED);

export default function MyPageEditPage() {
  const router = useRouter();
  const openAlert = useAlertModal();
  const openConfirm = useConfirmModal();

  const { data: profile } = useProfileQuery();
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfileMutation();
  const { mutate: uploadProfileImage, isPending: isUploading } = useUploadProfileImageMutation();
  const { mutate: deleteProfileImage, isPending: isDeleting } = useDeleteProfileImageMutation();
  const isSaving = isUpdating || isUploading || isDeleting;

  // 사용자가 바꾸기 전까지는 프로필 값을 그대로 보여준다
  const [nicknameInput, setNicknameInput] = useState<string | null>(null);
  const [imageInput, setImageInput] = useState<string | null | undefined>(undefined);
  // 저장을 눌러야 반영
  const [imageFile, setImageFile] = useState<File | null | undefined>(undefined);
  const [serverError, setServerError] = useState<string | null>(null);

  const nickname = nicknameInput ?? profile?.nickname ?? '';
  const profileImageUrl = imageInput === undefined ? (profile?.profileImage?.url ?? null) : imageInput;

  const trimmed = nickname.trim();
  // 기존 닉네임은 그대로 유지할 수 있어서 바꿀 때만 검사한다
  const isChanged = trimmed !== profile?.nickname;
  const localError = isChanged ? getNicknameError(nickname) : null;
  const { checkError } = useNicknameCheck(trimmed, isChanged && !localError);
  const nicknameError = serverError ?? localError ?? checkError ?? null;
  const isValidNickname = !nicknameError;
  const isFull = nicknameInput !== null && countChars(nickname) >= NICKNAME_MAX_LENGTH;
  const isError = (nickname !== '' && !isValidNickname) || isFull;

  const handleNicknameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setNicknameInput(sliceChars(e.target.value, NICKNAME_MAX_LENGTH));
    setServerError(null);
  };

  // 실패하면 기존 사진으로 되돌리고 안내
  const handleImageError = (error: Error) => {
    setImageInput(undefined);
    setImageFile(undefined);
    if (isSuspended(error)) return;

    openAlert({ title: '사진을 변경하지 못했어요', description: error.message });
  };

  const saveNickname = () => {
    if (!isChanged) {
      router.back();
      return;
    }

    updateProfile(
      { nickname: trimmed },
      {
        onSuccess: () => router.back(),
        onError: (error) => {
          if (!isSuspended(error)) setServerError(getNicknameServerError(error));
        },
      },
    );
  };

  // 변경사항 반영 후 마이페이지 닫기 / 사진 저장에 실패하면 닫지 않고 안내
  const handleSave = () => {
    if (!isValidNickname) return;

    if (imageFile === undefined) {
      saveNickname();
      return;
    }

    const options = {
      onSuccess: () => {
        setImageFile(undefined);
        saveNickname();
      },
      onError: handleImageError,
    };

    if (imageFile) uploadProfileImage(imageFile, options);
    else deleteProfileImage(undefined, options);
  };

  // 바꾼 닉네임이나 사진이 있으면 정말 나갈지 묻는다
  const handleBack = () => {
    if (!isChanged && imageFile === undefined) {
      router.back();
      return;
    }

    openConfirm({
      title: '프로필 수정을 그만둘까요?',
      description: '변경한 내용은 저장되지 않아요.',
      cancelText: '계속 수정',
      confirmText: '나가기',
      onConfirm: () => router.back(),
    });
  };

  if (!profile) return null;

  return (
    <div className={styles.pageWrapper}>
      <Header
        left={<BackButton onClick={handleBack} />}
        center="프로필 수정"
        right={
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSave}
            disabled={!isValidNickname || isSaving}
          >
            저장
          </button>
        }
        bordered
      />

      <main className={styles.content}>
        <ImageUpload
          value={profileImageUrl}
          onChange={setImageInput}
          onSelectFile={setImageFile}
          onRemove={() => setImageFile(null)}
          size={14.8}
          topSpacing={3.6}
        />

        <div className={styles.nicknameFieldWrapper}>
          <span className={styles.fieldLabel}>닉네임</span>
          <TextField
            isError={isError}
            value={nickname}
            onChange={handleNicknameChange}
            helperText={nicknameError ?? NICKNAME_LENGTH_ERROR}
            helperTextType={isError ? 'error' : 'default'}
          />
        </div>

        <section className={styles.infoSection}>
          <h2 className={styles.infoTitle}>기본 정보</h2>

          <div className={styles.infoRowWrapper}>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>성별</span>
              <span className={styles.infoValue}>{profile.gender ? GENDER_LABEL[profile.gender] : '-'}</span>
            </div>

            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>생년</span>
              <span className={styles.infoValue}>{profile.birthDate?.slice(0, 4) ?? '-'}</span>
            </div>
          </div>
        </section>
      </main>

      <NavBar />
    </div>
  );
}
