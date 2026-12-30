import { motion } from 'framer-motion';
import { Arches, EASE } from './motion';

export interface AvatarGuideProps {
  name: string;
  role: string;
  message?: string;
  size?: 'compact' | 'medium' | 'hero' | 'seal';
  priority?: boolean;
  className?: string;
}

export function AvatarGuide({ name, role, message, size = 'medium', className = '' }: AvatarGuideProps) {
  const caption = (
    <>
      <div className="text-xs text-[#506157]">
        <span className="font-semibold text-[#145A32]">{name}</span>
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span>{role}</span>
      </div>
      {message && <p className="mt-1.5 text-sm leading-relaxed text-[#506157]">{message}</p>}
    </>
  );

  if (size === 'compact') {
    return (
      <motion.div
        key={name}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className={`border-l-2 border-[#C6A45C] pl-4 py-1 ${className}`}
      >
        {caption}
      </motion.div>
    );
  }

  const width = size === 'hero' ? 'w-[340px]' : size === 'seal' ? 'w-28' : 'w-40';

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div className={`relative ${width} max-w-full`}>
        <div className="halo" aria-hidden="true" />
        <Arches key={name + role} check={size === 'seal'} className="relative w-full h-auto" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6, ease: EASE }}
        className="mt-4 max-w-xs"
      >
        {caption}
      </motion.div>
    </div>
  );
}
