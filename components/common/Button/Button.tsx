import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  color?: 'red' | 'blue' | 'green' | 'purple' | 'white';
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'outline',
  color = 'red',
  icon,
  children,
  className = '',
  ...props
}) => {
  const getColorClasses = () => {
    const colorMap = {
      red: {
        outline: '!text-[#FE0000] !border-[#FE0000] !bg-[#FFEEEE] !font-medium !text-[14px] !rounded-[8px]',
        primary: '!bg-[#FE0000] text-white',
        secondary: 'bg-[#ffffff] text-[#FE0000]',
      },
      blue: {
        outline: 'text-blue-500 border-blue-500 hover:bg-blue-50',
        primary: 'bg-blue-500 text-white hover:bg-blue-600',
        secondary: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
      },
      green: {
        outline: 'text-green-500 border-green-500 hover:bg-green-50',
        primary: 'bg-green-500 text-white hover:bg-green-600',
        secondary: 'bg-green-100 text-green-700 hover:bg-green-200',
      },
      purple: {
        outline: 'text-purple-500 border-purple-500 hover:bg-purple-50',
        primary: 'bg-purple-500 text-white hover:bg-purple-600',
        secondary: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
      },
      white: {
        outline: 'text-[#444444] !border-[#E3E3E3] !bg-[#ffffff]',
        primary: 'bg-white text-red-500 hover:bg-white',
        secondary: 'bg-white text-red-500 hover:bg-white',
      },
    };

    return colorMap[color][variant];
  };

  const baseClasses = 'inline-flex items-center gap-2 px-4 py-2 rounded-md transition-colors border h-[44px]';
  const variantClasses = variant === 'outline' ? 'bg-white border' : 'border-transparent';
  
  return (
    <button
      className={`${baseClasses} ${variantClasses} ${getColorClasses()} ${className}`}
      {...props}
    >
      {icon && <span className="h-5 w-5">{icon}</span>}
      {children}
    </button>
  );
};

export default Button; 