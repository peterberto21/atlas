'use client';

import React from 'react';
import type { AvatarConfig } from '@/server/db';

interface PixelAvatarProps {
  avatar: AvatarConfig;
  size?: number;
  className?: string;
}

const FRAME_COLORS: Record<NonNullable<AvatarConfig['frame']>, string> = {
  default: 'var(--line)',
  gold: '#e6c47a',
  cyan: '#62b9e8',
  emerald: '#76bd52',
  coral: '#ef6f61',
  violet: '#b48ede',
};

export function PixelAvatar({ avatar, size = 48, className = '' }: PixelAvatarProps) {
  const skin = avatar.skin || '#f3c69f';
  const hairColor = avatar.hairColor || '#4a2e1b';
  const outfit = avatar.outfit || '#2c7fb0';
  const accent = avatar.accentColor || '#e6c47a';
  const bg = avatar.bg || '#172640';

  const legacyHairFromHat =
    !avatar.hairStyle && (avatar.hat === 'spiky' || avatar.hat === 'bob')
      ? avatar.hat
      : undefined;
  const hairStyle = avatar.hairStyle ?? legacyHairFromHat ?? 'short';
  const hat =
    legacyHairFromHat ? 'none' : avatar.hat;

  const eyes = avatar.eyes || 'classic';
  const mouth = avatar.mouth || 'smile';
  const facialHair = avatar.facialHair || 'none';
  const outfitStyle = avatar.outfitStyle || 'explorer';
  const accessory = avatar.accessory || 'none';
  const bgPattern = avatar.bgPattern || 'stars';
  const frame = avatar.frame || 'default';
  const borderColor = FRAME_COLORS[frame] ?? 'var(--line)';

  const k = '#0b0e13';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 border-2 ${className}`}
      style={{ background: bg, borderColor }}
      aria-label="Avatar"
    >
      {/* 1. Background Pattern */}
      {bgPattern === 'stars' && (
        <>
          <rect x={2} y={2} width={1} height={1} fill="#eef4fa" opacity={0.55} />
          <rect x={16} y={3} width={1} height={1} fill="#e6c47a" opacity={0.65} />
          <rect x={3} y={10} width={1} height={1} fill="#62b9e8" opacity={0.45} />
          <rect x={17} y={12} width={1} height={1} fill="#eef4fa" opacity={0.45} />
          <rect x={1} y={16} width={1} height={1} fill="#e6c47a" opacity={0.35} />
        </>
      )}
      {bgPattern === 'grid' && (
        <>
          <rect x={0} y={5} width={20} height={1} fill="#62b9e8" opacity={0.14} />
          <rect x={0} y={10} width={20} height={1} fill="#62b9e8" opacity={0.14} />
          <rect x={0} y={15} width={20} height={1} fill="#62b9e8" opacity={0.14} />
          <rect x={5} y={0} width={1} height={20} fill="#62b9e8" opacity={0.14} />
          <rect x={10} y={0} width={1} height={20} fill="#62b9e8" opacity={0.14} />
          <rect x={15} y={0} width={1} height={20} fill="#62b9e8" opacity={0.14} />
        </>
      )}
      {bgPattern === 'planet' && (
        <>
          <rect x={2} y={3} width={1} height={1} fill="#eef4fa" opacity={0.4} />
          <rect x={15} y={2} width={3} height={3} fill="#e6c47a" opacity={0.7} />
          <rect x={14} y={3} width={5} height={1} fill="#62b9e8" opacity={0.65} />
        </>
      )}
      {bgPattern === 'stripes' && (
        <>
          <rect x={2} y={0} width={2} height={20} fill="#ffffff" opacity={0.07} />
          <rect x={8} y={0} width={2} height={20} fill="#ffffff" opacity={0.07} />
          <rect x={14} y={0} width={2} height={20} fill="#ffffff" opacity={0.07} />
        </>
      )}
      {bgPattern === 'horizon' && (
        <>
          <rect x={0} y={11} width={20} height={2} fill={accent} opacity={0.22} />
          <rect x={0} y={13} width={20} height={7} fill="#62b9e8" opacity={0.18} />
        </>
      )}

      {/* 2. Back Gear (Cape / Backpack) */}
      {accessory === 'cape' && (
        <>
          <rect x={1} y={14} width={18} height={6} fill="#7c2020" />
          <rect x={2} y={13} width={16} height={7} fill="#a83630" />
        </>
      )}
      {accessory === 'backpack' && (
        <>
          <rect x={1} y={12} width={3} height={7} fill="#5a4326" />
          <rect x={16} y={12} width={3} height={7} fill="#5a4326" />
          <rect x={2} y={13} width={1} height={5} fill={accent} />
          <rect x={17} y={13} width={1} height={5} fill={accent} />
        </>
      )}

      {/* 3. Outfit Styles & Shoulders */}
      <rect x={3} y={14} width={14} height={6} fill={k} />
      <rect x={4} y={15} width={12} height={5} fill={outfitStyle === 'labcoat' ? '#eef4fa' : outfit} />

      {outfitStyle === 'explorer' && (
        <>
          <rect x={8} y={15} width={4} height={5} fill={accent} opacity={0.85} />
          <rect x={7} y={15} width={6} height={1} fill="#ffffff" opacity={0.22} />
          <rect x={5} y={17} width={2} height={2} fill={k} opacity={0.35} />
          <rect x={13} y={17} width={2} height={2} fill={k} opacity={0.35} />
        </>
      )}
      {outfitStyle === 'spacesuit' && (
        <>
          <rect x={4} y={15} width={12} height={1} fill="#cad6e2" />
          <rect x={7} y={16} width={6} height={3} fill="#d9dfe6" />
          <rect x={8} y={17} width={2} height={1} fill="#62b9e8" />
          <rect x={11} y={17} width={1} height={1} fill="#ef6f61" />
          <rect x={5} y={15} width={2} height={5} fill={accent} opacity={0.85} />
          <rect x={13} y={15} width={2} height={5} fill={accent} opacity={0.85} />
        </>
      )}
      {outfitStyle === 'hoodie' && (
        <>
          <rect x={6} y={15} width={8} height={2} fill={k} opacity={0.22} />
          <rect x={8} y={16} width={1} height={3} fill={accent} />
          <rect x={11} y={16} width={1} height={3} fill={accent} />
          <rect x={6} y={18} width={8} height={2} fill={k} opacity={0.18} />
        </>
      )}
      {outfitStyle === 'suit' && (
        <>
          <rect x={8} y={15} width={4} height={4} fill="#eef4fa" />
          <rect x={9} y={15} width={2} height={5} fill={accent} />
          <rect x={7} y={15} width={1} height={3} fill={k} opacity={0.4} />
          <rect x={12} y={15} width={1} height={3} fill={k} opacity={0.4} />
        </>
      )}
      {outfitStyle === 'captain' && (
        <>
          <rect x={4} y={15} width={3} height={1} fill={accent} />
          <rect x={13} y={15} width={3} height={1} fill={accent} />
          <rect x={8} y={16} width={1} height={1} fill={accent} />
          <rect x={11} y={16} width={1} height={1} fill={accent} />
          <rect x={8} y={18} width={1} height={1} fill={accent} />
          <rect x={11} y={18} width={1} height={1} fill={accent} />
        </>
      )}
      {outfitStyle === 'labcoat' && (
        <>
          <rect x={8} y={15} width={4} height={5} fill={outfit} />
          <rect x={13} y={17} width={2} height={2} fill="#9aa8b8" opacity={0.4} />
          <rect x={13} y={16} width={1} height={1} fill={accent} />
        </>
      )}
      {outfitStyle === 'armor' && (
        <>
          <rect x={4} y={15} width={3} height={2} fill={accent} />
          <rect x={13} y={15} width={3} height={2} fill={accent} />
          <rect x={8} y={16} width={4} height={3} fill={accent} opacity={0.9} />
          <rect x={9} y={17} width={2} height={1} fill="#62b9e8" />
        </>
      )}

      {/* 4. Neck, Ears & Head */}
      <rect x={8} y={13} width={4} height={2} fill={skin} />
      <rect x={8} y={13} width={4} height={1} fill={k} opacity={0.18} />
      <rect x={4} y={8} width={1} height={3} fill={skin} />
      <rect x={15} y={8} width={1} height={3} fill={skin} />
      <rect x={5} y={5} width={10} height={9} fill={k} />
      <rect x={6} y={6} width={8} height={7} fill={skin} />

      {/* 5. Hairstyles (hidden inside full astronaut dome) */}
      {hat !== 'astronaut' && (
        <>
          {hairStyle === 'bald' && (
            <rect x={7} y={6} width={2} height={1} fill="#ffffff" opacity={0.22} />
          )}
          {hairStyle === 'short' && (
            <>
              <rect x={5} y={4} width={10} height={2} fill={hairColor} />
              <rect x={5} y={6} width={1} height={3} fill={hairColor} />
              <rect x={14} y={6} width={1} height={3} fill={hairColor} />
            </>
          )}
          {hairStyle === 'spiky' && (
            <>
              <rect x={5} y={4} width={10} height={2} fill={hairColor} />
              <rect x={6} y={2} width={2} height={2} fill={hairColor} />
              <rect x={9} y={1} width={2} height={3} fill={hairColor} />
              <rect x={12} y={2} width={2} height={2} fill={hairColor} />
              <rect x={5} y={6} width={1} height={2} fill={hairColor} />
              <rect x={14} y={6} width={1} height={2} fill={hairColor} />
            </>
          )}
          {hairStyle === 'bob' && (
            <>
              <rect x={5} y={4} width={10} height={2} fill={hairColor} />
              <rect x={4} y={5} width={2} height={7} fill={hairColor} />
              <rect x={14} y={5} width={2} height={7} fill={hairColor} />
            </>
          )}
          {hairStyle === 'long' && (
            <>
              <rect x={5} y={4} width={10} height={2} fill={hairColor} />
              <rect x={4} y={5} width={2} height={10} fill={hairColor} />
              <rect x={14} y={5} width={2} height={10} fill={hairColor} />
            </>
          )}
          {hairStyle === 'curly' && (
            <>
              <rect x={5} y={3} width={10} height={3} fill={hairColor} />
              <rect x={4} y={4} width={2} height={5} fill={hairColor} />
              <rect x={14} y={4} width={2} height={5} fill={hairColor} />
              <rect x={7} y={2} width={2} height={1} fill={hairColor} />
              <rect x={11} y={2} width={2} height={1} fill={hairColor} />
            </>
          )}
          {hairStyle === 'mohawk' && (
            <>
              <rect x={8} y={1} width={4} height={5} fill={hairColor} />
              <rect x={9} y={0} width={2} height={1} fill={hairColor} />
            </>
          )}
          {hairStyle === 'bun' && (
            <>
              <rect x={5} y={4} width={10} height={2} fill={hairColor} />
              <rect x={8} y={1} width={4} height={3} fill={hairColor} />
              <rect x={5} y={6} width={1} height={2} fill={hairColor} />
              <rect x={14} y={6} width={1} height={2} fill={hairColor} />
            </>
          )}
        </>
      )}

      {/* 6. Facial Hair & Face Marks */}
      {facialHair === 'stubble' && (
        <>
          <rect x={6} y={11} width={1} height={1} fill={hairColor} opacity={0.45} />
          <rect x={8} y={12} width={1} height={1} fill={hairColor} opacity={0.45} />
          <rect x={11} y={12} width={1} height={1} fill={hairColor} opacity={0.45} />
          <rect x={13} y={11} width={1} height={1} fill={hairColor} opacity={0.45} />
        </>
      )}
      {facialHair === 'mustache' && (
        <>
          <rect x={7} y={10} width={6} height={1} fill={hairColor} />
          <rect x={7} y={11} width={1} height={1} fill={hairColor} />
          <rect x={12} y={11} width={1} height={1} fill={hairColor} />
        </>
      )}
      {facialHair === 'beard' && (
        <>
          <rect x={6} y={10} width={1} height={3} fill={hairColor} />
          <rect x={13} y={10} width={1} height={3} fill={hairColor} />
          <rect x={7} y={12} width={6} height={2} fill={hairColor} />
        </>
      )}
      {facialHair === 'goatee' && (
        <>
          <rect x={8} y={12} width={4} height={2} fill={hairColor} />
          <rect x={8} y={10} width={4} height={1} fill={hairColor} />
        </>
      )}
      {facialHair === 'freckles' && (
        <>
          <rect x={6} y={9} width={1} height={1} fill="#b86f4c" opacity={0.65} />
          <rect x={8} y={10} width={1} height={1} fill="#b86f4c" opacity={0.55} />
          <rect x={11} y={10} width={1} height={1} fill="#b86f4c" opacity={0.55} />
          <rect x={13} y={9} width={1} height={1} fill="#b86f4c" opacity={0.65} />
        </>
      )}
      {facialHair === 'scar' && (
        <>
          <rect x={11} y={6} width={1} height={1} fill="#a8453b" />
          <rect x={12} y={7} width={1} height={1} fill="#a8453b" />
          <rect x={12} y={9} width={1} height={1} fill="#a8453b" />
          <rect x={13} y={10} width={1} height={1} fill="#a8453b" />
        </>
      )}

      {/* 7. Eyes / Eyewear */}
      {eyes === 'classic' && (
        <>
          <rect x={7} y={8} width={1} height={1} fill={k} />
          <rect x={12} y={8} width={1} height={1} fill={k} />
        </>
      )}
      {eyes === 'happy' && (
        <>
          <rect x={7} y={8} width={1} height={1} fill={k} />
          <rect x={12} y={8} width={1} height={1} fill={k} />
          <rect x={6} y={9} width={1} height={1} fill="#ef6f61" opacity={0.65} />
          <rect x={13} y={9} width={1} height={1} fill="#ef6f61" opacity={0.65} />
        </>
      )}
      {eyes === 'wink' && (
        <>
          <rect x={7} y={8} width={1} height={1} fill={k} />
          <rect x={11} y={8} width={2} height={1} fill={k} />
        </>
      )}
      {eyes === 'cool' && (
        <>
          <rect x={6} y={8} width={2} height={1} fill={k} />
          <rect x={12} y={8} width={2} height={1} fill={k} />
        </>
      )}
      {eyes === 'starry' && (
        <>
          <rect x={7} y={7} width={2} height={2} fill={k} />
          <rect x={11} y={7} width={2} height={2} fill={k} />
          <rect x={7} y={7} width={1} height={1} fill="#62b9e8" />
          <rect x={11} y={7} width={1} height={1} fill="#62b9e8" />
        </>
      )}
      {eyes === 'glasses' && (
        <>
          <rect x={6} y={7} width={3} height={2} fill="#e6ebf0" opacity={0.9} />
          <rect x={9} y={8} width={2} height={1} fill={k} />
          <rect x={11} y={7} width={3} height={2} fill="#e6ebf0" opacity={0.9} />
          <rect x={7} y={8} width={1} height={1} fill={k} />
          <rect x={12} y={8} width={1} height={1} fill={k} />
        </>
      )}
      {eyes === 'sunglasses' && (
        <>
          <rect x={5} y={7} width={4} height={2} fill="#0b0e13" />
          <rect x={9} y={7} width={2} height={1} fill="#0b0e13" />
          <rect x={11} y={7} width={4} height={2} fill="#0b0e13" />
          <rect x={6} y={7} width={1} height={1} fill="#62b9e8" opacity={0.85} />
          <rect x={12} y={7} width={1} height={1} fill="#62b9e8" opacity={0.85} />
        </>
      )}
      {eyes === 'visor' && (
        <>
          <rect x={6} y={7} width={8} height={2} fill="#62b9e8" />
          <rect x={7} y={7} width={3} height={1} fill="#e6ebf0" opacity={0.75} />
        </>
      )}
      {eyes === 'monocle' && (
        <>
          <rect x={7} y={8} width={1} height={1} fill={k} />
          <rect x={11} y={7} width={3} height={3} fill="none" stroke="#e6c47a" strokeWidth={1} />
          <rect x={12} y={8} width={1} height={1} fill={k} />
          <rect x={13} y={10} width={1} height={3} fill="#e6c47a" opacity={0.75} />
        </>
      )}
      {eyes === 'eyepatch' && (
        <>
          <rect x={7} y={8} width={1} height={1} fill={k} />
          <rect x={6} y={7} width={8} height={1} fill="#1e1b18" opacity={0.5} />
          <rect x={11} y={7} width={3} height={3} fill="#0b0e13" />
        </>
      )}

      {/* Mouth */}
      {mouth === 'smile' && (
        <rect x={9} y={11} width={2} height={1} fill="#9e5e3b" opacity={0.8} />
      )}
      {mouth === 'grin' && (
        <rect x={8} y={11} width={4} height={1} fill="#eef4fa" />
      )}
      {mouth === 'neutral' && (
        <rect x={9} y={11} width={3} height={1} fill={k} opacity={0.55} />
      )}
      {mouth === 'smirk' && (
        <>
          <rect x={9} y={11} width={2} height={1} fill={k} opacity={0.6} />
          <rect x={11} y={10} width={1} height={1} fill={k} opacity={0.6} />
        </>
      )}
      {mouth === 'surprised' && (
        <rect x={9} y={10} width={2} height={2} fill="#5c2d23" />
      )}
      {mouth === 'cat' && (
        <>
          <rect x={8} y={11} width={1} height={1} fill={k} opacity={0.65} />
          <rect x={10} y={10} width={1} height={1} fill={k} opacity={0.65} />
          <rect x={11} y={11} width={1} height={1} fill={k} opacity={0.65} />
        </>
      )}
      {mouth === 'mask' && (
        <>
          <rect x={6} y={10} width={8} height={3} fill={accent} />
          <rect x={7} y={10} width={6} height={1} fill="#ffffff" opacity={0.22} />
        </>
      )}

      {/* 8. Front Accessories */}
      {accessory === 'scarf' && (
        <>
          <rect x={6} y={13} width={8} height={2} fill={accent} />
          <rect x={11} y={15} width={2} height={3} fill={accent} />
        </>
      )}
      {accessory === 'bowtie' && (
        <>
          <rect x={8} y={14} width={1} height={2} fill={accent} />
          <rect x={9} y={14} width={2} height={1} fill={accent} />
          <rect x={11} y={14} width={1} height={2} fill={accent} />
        </>
      )}
      {accessory === 'medal' && (
        <>
          <rect x={9} y={15} width={2} height={1} fill="#ef6f61" />
          <rect x={9} y={16} width={2} height={2} fill="#e6c47a" />
        </>
      )}
      {accessory === 'compass' && (
        <>
          <rect x={9} y={14} width={2} height={1} fill="#b8843a" />
          <rect x={9} y={15} width={2} height={2} fill="#e6c47a" />
          <rect x={10} y={16} width={1} height={1} fill="#62b9e8" />
        </>
      )}

      {/* 9. Hats & Headgear */}
      {hat === 'explorer' && (
        <>
          <rect x={3} y={4} width={14} height={1} fill="#b8843a" />
          <rect x={6} y={2} width={8} height={2} fill="#e6c47a" />
          <rect x={6} y={3} width={8} height={1} fill="#5c9a3c" />
        </>
      )}
      {hat === 'astronaut' && (
        <>
          <rect x={4} y={2} width={12} height={3} fill="#eef4fa" />
          <rect x={4} y={5} width={1} height={8} fill="#cad6e2" />
          <rect x={15} y={5} width={1} height={8} fill="#cad6e2" />
          <rect x={5} y={13} width={10} height={1} fill="#9aa8b8" />
          <rect x={6} y={5} width={8} height={8} fill="#62b9e8" opacity={0.18} />
          <rect x={6} y={5} width={2} height={1} fill="#ffffff" opacity={0.6} />
        </>
      )}
      {hat === 'headphones' && (
        <>
          <rect x={5} y={2} width={10} height={1} fill={accent} />
          <rect x={4} y={3} width={1} height={4} fill={accent} />
          <rect x={15} y={3} width={1} height={4} fill={accent} />
          <rect x={3} y={7} width={2} height={4} fill="#2c7fb0" />
          <rect x={15} y={7} width={2} height={4} fill="#2c7fb0" />
          <rect x={3} y={8} width={1} height={2} fill="#62b9e8" />
          <rect x={16} y={8} width={1} height={2} fill="#62b9e8" />
        </>
      )}
      {hat === 'pirate' && (
        <>
          <rect x={3} y={4} width={14} height={1} fill="#1b1c22" />
          <rect x={4} y={2} width={12} height={2} fill="#262830" />
          <rect x={7} y={1} width={6} height={1} fill="#e6c47a" />
          <rect x={9} y={2} width={2} height={2} fill="#eef4fa" />
        </>
      )}
      {hat === 'wizard' && (
        <>
          <rect x={3} y={4} width={14} height={1} fill="#3d2c6e" />
          <rect x={6} y={2} width={8} height={2} fill="#533d94" />
          <rect x={8} y={0} width={4} height={2} fill="#6b50b8" />
          <rect x={6} y={3} width={8} height={1} fill="#e6c47a" />
        </>
      )}
      {hat === 'bandana' && (
        <>
          <rect x={5} y={5} width={10} height={1} fill={accent} />
          <rect x={15} y={5} width={2} height={1} fill={accent} />
          <rect x={16} y={6} width={1} height={1} fill={accent} />
        </>
      )}
      {hat === 'crown' && (
        <>
          <rect x={5} y={4} width={10} height={1} fill="#e6c47a" />
          <rect x={5} y={2} width={2} height={2} fill="#f6e29a" />
          <rect x={9} y={1} width={2} height={3} fill="#ef6f61" />
          <rect x={13} y={2} width={2} height={2} fill="#f6e29a" />
        </>
      )}
      {hat === 'cap' && (
        <>
          <rect x={5} y={2} width={10} height={2} fill="#ef6f61" />
          <rect x={5} y={4} width={12} height={1} fill="#a8453b" />
        </>
      )}
      {hat === 'visor' && (
        <>
          <rect x={5} y={3} width={10} height={1} fill="#62b9e8" />
          <rect x={6} y={2} width={8} height={1} fill="#2c7fb0" />
        </>
      )}
      {hat === 'beret' && (
        <>
          <rect x={5} y={3} width={10} height={1} fill="#9bd65c" />
          <rect x={6} y={2} width={9} height={1} fill="#5c9a3c" />
        </>
      )}
      {hat === 'beanie' && (
        <>
          <rect x={5} y={2} width={10} height={2} fill="#b48ede" />
          <rect x={5} y={4} width={10} height={1} fill="#8a63b8" />
          <rect x={9} y={1} width={2} height={1} fill="#f6e29a" />
        </>
      )}
    </svg>
  );
}
