import Image, { StaticImageData } from 'next/image';
import clsx from 'clsx';

import { IcProfileImage } from '@/assets/icons';

import * as styles from './letterCard.css';
import { LetterSong } from '@/types/letterCardTypes';

// 재진입/스와이프 시 빈 화면 방지
const IMAGE_PROPS = { fill: true, unoptimized: true, loading: 'eager', decoding: 'sync' } as const;

interface LetterCardProps {
  nickname: string;
  message: string;
  profileImage?: string | StaticImageData;
  backgroundImage?: string | StaticImageData;
  isDarkBackground?: boolean;
  profileImageSize?: number;
  showProfileIcon?: boolean;
  expiresText?: string;
  width?: number;
  height?: number;
  song?: LetterSong;
  // 열었지만 답장하지 않은 편지는 흑백으로 표시
  isMuted?: boolean;
}

export function LetterCard({
  nickname,
  message,
  profileImage,
  backgroundImage,
  isDarkBackground = false,
  profileImageSize = 4.1,
  showProfileIcon = false,
  expiresText = '3일 후 사라져요!',
  width,
  height = 40,
  song,
  isMuted = false,
}: LetterCardProps) {
  return (
    <div
      className={clsx(styles.letterCardWrapper, isMuted && styles.letterCardMuted)}
      style={{
        width: width ? `${width}rem` : '100%',
        height: `${height}rem`,
      }}
    >
      {backgroundImage && (
        <Image
          {...IMAGE_PROPS}
          src={backgroundImage}
          alt=""
          // 정적 이미지만 최적화
          unoptimized={typeof backgroundImage === 'string'}
          sizes={`${(width ?? 39) * 10}px`}
          className={styles.letterCardBackground}
        />
      )}

      <section className={styles.profileWrapper}>
        <div
          className={clsx(styles.profileImage, !profileImage && showProfileIcon && styles.profileImageWithIcon)}
          style={{
            width: `${profileImageSize}rem`,
            height: `${profileImageSize}rem`,
          }}
        >
          {profileImage ? (
            <Image {...IMAGE_PROPS} src={profileImage} alt={`${nickname}의 프로필`} className={styles.profileImg} />
          ) : (
            showProfileIcon && <IcProfileImage className={styles.profileIcon} />
          )}
        </div>

        <span className={clsx(styles.nickname, isDarkBackground && styles.textOnDark)}>{nickname}</span>
        <span className={clsx(styles.expiresText, isDarkBackground && styles.textOnDark)}>{expiresText}</span>
      </section>

      <section className={styles.messageWrapper}>
        <p className={styles.message}>{message}</p>

        {song && (
          <div className={styles.songWrapper}>
            <div className={styles.songImageWrapper}>
              {song.albumImage && <Image {...IMAGE_PROPS} src={song.albumImage} alt="" className={styles.songImage} />}
            </div>

            <div className={styles.songInfo}>
              <p className={styles.songTitle}>{song.title}</p>
              <p className={styles.songArtist}>{song.artist}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
