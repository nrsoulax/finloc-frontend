import React from 'react';
import Image from 'next/image';
import eyeIcon from '@/assets/svg/eye.svg';
import eyeOffIcon from '@/assets/svg/eye-off.svg';

interface EyeIconProps {
  visible: boolean;
}

const EyeIcon: React.FC<EyeIconProps> = ({ visible }) => (
  <Image
    src={visible ? eyeIcon : eyeOffIcon}
    alt={visible ? 'Hide password' : 'Show password'}
    width={22}
    height={22}
    draggable={false}
    style={{ display: 'inline-block', verticalAlign: 'middle' }}
  />
);

export default EyeIcon;
