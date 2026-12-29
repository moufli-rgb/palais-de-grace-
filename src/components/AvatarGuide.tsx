import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserCheck } from 'lucide-react';

export interface AvatarGuideProps {
  src: string;
  alt: string;
  name: string;
  role: string;
  message?: string;
  size?: 'compact' | 'medium' | 'hero' | 'seal';
  priority?: boolean;
  className?: string;
}

export function AvatarGuide({
  src,
  alt,
  name,
  role,
  message,
  size = 'medium',
  priority = false,
  className = '',
}: AvatarGuideProps) {
  const [failed, setFailed] = useState(false);

  if (size === 'compact') {
    return (
      <div
        className={`flex items-start gap-3.5 rounded-2xl bg-[#F7F9F7] border border-[#C6A45C]/30 p-3.5 ${className}`}
      >
        <div className="relative shrink-0 w-14 h-16 rounded-t-full rounded-b-xl overflow-hidden bg-white border border-[#C6A45C]/45">
          {!failed ? (
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              loading={priority ? 'eager' : 'lazy'}
              onError={() => setFailed(true)}
              className="w-full h-full object-cover object-top avatar-breathe"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#EEF3EF] text-[#145A32]">
              <UserCheck className="w-5 h-5" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-[#506157]">
            <span className="font-semibold text-[#145A32]">{name}</span>
            <span aria-hidden="true">·</span>
            <span>{role}</span>
          </div>
          {message && (
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#16241C]">
              {message}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (size === 'seal') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-2 rounded-full border border-[#C6A45C]/35 avatar-ring-pulse"
          />
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-white border-2 border-[#C6A45C]/55">
            {!failed ? (
              <img
                src={src}
                alt={alt}
                referrerPolicy="no-referrer"
                loading="eager"
                onError={() => setFailed(true)}
                className="w-full h-full object-cover object-top avatar-breathe"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#EEF3EF] text-[#145A32]">
                <UserCheck className="w-9 h-9" />
              </div>
            )}
          </div>
        </div>
        <div className="mt-4 text-xs text-[#506157]">
          <span className="font-semibold text-[#145A32]">{name}</span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span>{role}</span>
        </div>
        {message && (
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#506157]">
            {message}
          </p>
        )}
      </div>
    );
  }

  if (size === 'hero') {
    return (
      <div className={`relative flex flex-col items-center ${className}`}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-[330px] sm:max-w-[380px] lg:max-w-[420px]"
        >
          {/* Architectural outer hairline arch echoing the sanctuary */}
          <div
            aria-hidden="true"
            className="absolute -inset-2.5 sm:-inset-3 rounded-t-[240px] rounded-b-3xl border border-[#C6A45C]/40 pointer-events-none"
          />
          <div className="relative aspect-[3/4] w-full rounded-t-[220px] rounded-b-2xl overflow-hidden bg-white border border-[#145A32]/12 shadow-[0_24px_60px_-28px_rgba(20,90,50,0.18)]">
            {!failed ? (
              <img
                src={src}
                alt={alt}
                referrerPolicy="no-referrer"
                loading="eager"
                onError={() => setFailed(true)}
                className="w-full h-full object-cover object-top avatar-breathe"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#F7F9F7] text-[#145A32] p-6 text-center">
                <UserCheck className="w-10 h-10 mb-3 opacity-80" />
                <span className="font-serif text-xl">{name}</span>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/75 via-white/20 to-transparent"
            />
          </div>

          {message && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative -mt-8 mx-3 sm:mx-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#C6A45C]/40 px-4 py-3.5 shadow-[0_14px_34px_-16px_rgba(20,90,50,0.16)]"
            >
              <p className="text-[13px] leading-relaxed text-[#16241C]">{message}</p>
              <div className="mt-1.5 text-[11.5px] text-[#506157]">
                <span className="font-medium text-[#145A32]">{name}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{role}</span>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col items-center text-center ${className}`}
    >
      <div className="relative w-full max-w-[260px]">
        <div
          aria-hidden="true"
          className="absolute -inset-2 rounded-t-[180px] rounded-b-2xl border border-[#C6A45C]/35 pointer-events-none"
        />
        <div className="relative aspect-[3/4] w-full rounded-t-[170px] rounded-b-xl overflow-hidden bg-white border border-[#145A32]/12">
          {!failed ? (
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setFailed(true)}
              className="w-full h-full object-cover object-top avatar-breathe"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#EEF3EF] text-[#145A32]">
              <UserCheck className="w-8 h-8" />
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-1.5 max-w-[280px]">
        <div className="text-xs text-[#506157]">
          <span className="font-semibold text-[#145A32]">{name}</span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span>{role}</span>
        </div>
        {message && (
          <p className="text-sm leading-relaxed text-[#506157]">{message}</p>
        )}
      </div>
    </motion.div>
  );
}
