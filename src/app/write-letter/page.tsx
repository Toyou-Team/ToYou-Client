'use client';

import { use, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';

import { trackEvent } from '@/common/analytics/gtm';
import Button from '@/components/common/Button/Button';
import * as styles from './write-letter.css';
import { IcClose, IcImage, IcMusic } from '@/assets/icons';
import { ImageActionSheet } from '@/components/common/ImageActionSheet/ImageActionSheet';
import { LetterScrollBar } from '@/components/letter/LetterScrollBar/LetterScrollBar';
import { MusicPicker } from '@/components/write-letter/MusicPicker/MusicPicker';
import { SelectedTrackChip } from '@/components/write-letter/SelectedTrackChip/SelectedTrackChip';
import type { SpotifyTrack } from '@/common/apis/music';
import { useContentCheckMutation, useCreateLetterMutation, useWritingPromptQuery } from '@/common/apis/letter';
import { useAccountStatusQuery } from '@/common/apis/auth';
import { ApiError, hasErrorCode, hasErrorStatus } from '@/common/apis/client';
import { ACCOUNT_SUSPENDED_EVENT } from '@/components/restriction/AccountStatusGate/AccountStatusGate';
import { ACCOUNT_SUSPENDED, CONTENT_ERROR_CODE } from '@/common/apis/constants/error-code';
import { HTTP_STATUS_CODE } from '@/common/apis/constants/http';
import { useSendMessageMutation } from '@/common/apis/conversation';
import { useReplyMutation } from '@/common/apis/delivery';
import { useAlertModal } from '@/common/hooks/useAlertModal';
import { useConfirmModal } from '@/common/hooks/useConfirmModal';
import { useLetterImage } from '@/common/hooks/useLetterImage';
import { usePhotoPicker } from '@/common/hooks/usePhotoPicker';
import { showToast } from '@/components/common/Toast/Toast';
import { countChars, sliceChars } from '@/utils/text';
import { useRouter } from 'next/navigation';

const MIN_LENGTH = 30;
const MAX_LENGTH = 500;

interface WriteLetterPageProps {
  // replyTo: 첫 답장할 편지의 deliveryId, conversationId: 대화방에서 이어 보내는 답장
  searchParams: Promise<{ replyTo?: string; conversationId?: string }>;
}

export default function WriteLetterPage({ searchParams }: WriteLetterPageProps) {
  const { replyTo, conversationId } = use(searchParams);
  const router = useRouter();
  const openConfirm = useConfirmModal();
  const openAlert = useAlertModal();
  const { data: writingPrompt } = useWritingPromptQuery();
  const { mutate: createLetter, isPending: isCreating } = useCreateLetterMutation();
  const { mutate: sendReply, isPending: isReplying } = useReplyMutation();
  const { mutate: sendMessage, isPending: isSendingMessage } = useSendMessageMutation();
  const { mutate: checkContent, isPending: isCheckingContent } = useContentCheckMutation();
  const isSending = isCreating || isReplying || isSendingMessage || isCheckingContent;

  const [message, setMessage] = useState('');
  const [isImageActionSheetOpen, setIsImageActionSheetOpen] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<SpotifyTrack | null>(null);
  const [isMusicPickerOpen, setIsMusicPickerOpen] = useState(false);

  const messageRef = useRef<HTMLTextAreaElement>(null);
  // 같은 답장을 재전송할 때는 같은 id 를 쓰고, 내용을 고치면 새로 만든다
  const clientMessageIdRef = useRef<string | null>(null);

  const {
    backgroundImage,
    imageObjectKey,
    isDarkImage,
    isUploadingImage,
    selectImage,
    removeImage,
    discardUploadedImage,
  } = useLetterImage();

  const messageLength = countChars(message);
  const isValidBody = countChars(message.trim()) >= MIN_LENGTH;

  // 제재 중이면 편지작성 탭 클릭 시 안내 시트 노출
  const { data: accountStatus } = useAccountStatusQuery();
  const isRestricted = accountStatus?.restricted === true;

  useEffect(() => {
    if (!isRestricted) return;
    window.dispatchEvent(new Event(ACCOUNT_SUSPENDED_EVENT));
    router.back();
  }, [isRestricted, router]);

  const leave = () => {
    discardUploadedImage();
    router.back();
  };

  // 작성중인 편지 존재 시 모달창으로 확인
  const handleClose = () => {
    if (!message.trim() && !backgroundImage && !selectedTrack) {
      leave();
      return;
    }

    openConfirm({
      title: '편지 쓰기를 그만둘까요?',
      description: '작성 중인 내용은 저장되지 않아요.',
      cancelText: '계속 쓰기',
      confirmText: '나가기',
      onConfirm: leave,
    });
  };

  // 한글 조합 중에 글자를 자르면 앞 글자가 지워져서, 조합이 끝난 뒤에 자른다
  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    clientMessageIdRef.current = null;
    const { value } = e.target;
    setMessage((e.nativeEvent as InputEvent).isComposing ? value : sliceChars(value, MAX_LENGTH));
  };

  const handleSelectTrack = (track: SpotifyTrack | null) => {
    clientMessageIdRef.current = null;
    setSelectedTrack(track);
  };

  const openForbiddenWordModal = (error: Error) => {
    if (!hasErrorCode(error, CONTENT_ERROR_CODE.FORBIDDEN_WORD)) return false;

    const words = error.details?.forbiddenWords;
    openAlert({
      title: '전송 불가',
      description: words?.length
        ? `${words.join(', ')}은(는) 보낼 수 없는 표현이에요.\n다른 표현으로 작성해 주세요.`
        : error.message,
    });
    return true;
  };

  const submit = () => {
    const body = message.trim();
    const spotifyTrackId = selectedTrack?.id;
    const attachment = {
      spotifyTrackId,
      imageObjectKey: imageObjectKey ?? undefined,
      isDarkImage: imageObjectKey ? isDarkImage : undefined,
    };
    const trackSend = () =>
      trackEvent({
        event: 'letter_send',
        attach_type:
          imageObjectKey && spotifyTrackId ? 'both' : imageObjectKey ? 'image' : spotifyTrackId ? 'music' : 'none',
      });

    if (!replyTo && !conversationId) {
      createLetter(
        { body, ...attachment },
        {
          onSuccess: ({ bonusChocolateAmount }) => {
            trackSend();
            if (bonusChocolateAmount > 0) showToast(`${bonusChocolateAmount}초코가 지급됐어요.`, { isExpanding: true });
            router.push('/home');
          },
          onError: (error) => {
            if (openForbiddenWordModal(error)) return;
            if (hasErrorStatus(error, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY)) {
              openAlert({ title: '편지를 보내지 못했어요', description: error.message });
            }
          },
        },
      );
      return;
    }

    clientMessageIdRef.current ??= crypto.randomUUID();
    const clientMessageId = clientMessageIdRef.current;

    // 답장은 성공·실패 모두 답장 화면을 열기 직전 페이지로 돌아간다
    const replyOptions = {
      onSuccess: () => {
        trackSend();
        router.back();
      },
      onError: (error: Error) => {
        if (!(error instanceof ApiError) || openForbiddenWordModal(error)) return;

        if (error.status === HTTP_STATUS_CODE.CONFLICT) {
          openAlert({ title: '답장을 보낼 수 없어요', description: error.message, onConfirm: () => router.back() });
          return;
        }

        if (error.status === HTTP_STATUS_CODE.NOT_FOUND) {
          openAlert({ title: '답장할 수 없어요', description: error.message, onConfirm: () => router.back() });
          return;
        }

        openAlert({ title: '답장을 보내지 못했어요', description: error.message });
      },
    };

    if (conversationId) {
      sendMessage({ conversationId, clientMessageId, body, ...attachment }, replyOptions);
    } else if (replyTo) {
      sendReply({ deliveryId: replyTo, clientMessageId, body, ...attachment }, replyOptions);
    }
  };

  const handleImageSelect = (file: File) => {
    clientMessageIdRef.current = null;
    selectImage(file);
  };

  const { fileInputRef, openPicker, handleFileChange } = usePhotoPicker(handleImageSelect);

  const handlePhotoButtonClick = () => {
    if (backgroundImage) {
      setIsImageActionSheetOpen(true);
      return;
    }

    openPicker();
  };

  const handleChangeImage = () => {
    setIsImageActionSheetOpen(false);
    openPicker();
  };

  const handleDeleteImage = () => {
    clientMessageIdRef.current = null;
    removeImage();
    setIsImageActionSheetOpen(false);
  };

  const openSendConfirm = () =>
    openConfirm({
      title: '편지 보내기',
      description: (
        <>
          보낸 편지는 수정하거나 되돌릴 수 없어요.
          <br />
          이대로 보낼까요?
        </>
      ),
      confirmText: '보내기',
      cancelText: '다음에',
      onConfirm: submit,
    });

  // 편지 보내기 전 사전 검사 추가
  const handleSubmitClick = () => {
    checkContent(message.trim(), {
      onSuccess: openSendConfirm,
      onError: (error) => {
        if (openForbiddenWordModal(error)) return;

        // 정지 안내는 전역에서 표시
        if (hasErrorCode(error, ACCOUNT_SUSPENDED)) return;
        if (hasErrorCode(error, CONTENT_ERROR_CODE.EXTERNAL_CONTACT)) {
          openAlert({
            title: replyTo || conversationId ? '답장을 보내지 못했어요' : '편지를 보내지 못했어요',
            description: error.message,
          });
          return;
        }
        openSendConfirm();
      },
    });
  };

  if (isRestricted) return null;

  return (
    <main
      className={styles.page}
      style={
        backgroundImage
          ? {
              backgroundImage: `url(${backgroundImage})`,
            }
          : undefined
      }
    >
      <button
        type="button"
        className={clsx(styles.closeButton, backgroundImage && isDarkImage && styles.closeButtonOnDark)}
        aria-label="편지 쓰기 닫기"
        onClick={handleClose}
      >
        <IcClose />
      </button>

      <section className={styles.letter}>
        <div className={styles.messageWrapper}>
          <div className={styles.messageField} data-value={message || writingPrompt || ''}>
            <textarea
              ref={messageRef}
              value={message}
              onChange={handleMessageChange}
              onCompositionEnd={(e) => setMessage(sliceChars(e.currentTarget.value, MAX_LENGTH))}
              placeholder={writingPrompt ?? undefined}
              className={styles.message}
            />
            <LetterScrollBar targetRef={messageRef} text={message} />
          </div>

          <span className={styles.characterCount}>
            {messageLength === 0
              ? `${MIN_LENGTH}자 이상 써야 보낼 수 있어요`
              : `${messageLength} / ${messageLength > MIN_LENGTH ? MAX_LENGTH : MIN_LENGTH}`}
          </span>
        </div>

        {selectedTrack && <SelectedTrackChip track={selectedTrack} onRemove={() => handleSelectTrack(null)} />}

        <div className={styles.attachments}>
          <button
            type="button"
            className={styles.attachmentButton({ active: Boolean(backgroundImage) })}
            onClick={handlePhotoButtonClick}
          >
            <IcImage />
            사진
          </button>

          <button
            type="button"
            className={styles.attachmentButton({ active: Boolean(selectedTrack) })}
            onClick={() => setIsMusicPickerOpen(true)}
          >
            <IcMusic />
            음악
          </button>
        </div>
      </section>

      <div className={styles.submitButtonWrapper}>
        <Button type="button" disabled={!isValidBody || isSending || isUploadingImage} onClick={handleSubmitClick}>
          보내기
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenInput}
        onChange={handleFileChange}
      />
      <ImageActionSheet
        isOpen={isImageActionSheetOpen}
        onClose={() => setIsImageActionSheetOpen(false)}
        onChangeImage={handleChangeImage}
        onDeleteImage={handleDeleteImage}
      />

      {isMusicPickerOpen && (
        <MusicPicker
          initialTrack={selectedTrack}
          onClose={() => setIsMusicPickerOpen(false)}
          onConfirm={(track) => {
            handleSelectTrack(track);
            setIsMusicPickerOpen(false);
          }}
        />
      )}
    </main>
  );
}
