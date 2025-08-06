import React from 'react';

interface ToggleSwitchProps {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  activeColor?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  label,
  checked,
  onChange,
  className = '',
  activeColor = 'red',
}) => {
  const getActiveColorClasses = () => {
    const colorMap = {
      red: 'peer-checked:bg-red-500 peer-focus:ring-red-100',
      blue: 'peer-checked:bg-blue-500 peer-focus:ring-blue-100',
      green: 'peer-checked:bg-green-500 peer-focus:ring-green-100',
      purple: 'peer-checked:bg-purple-500 peer-focus:ring-purple-100',
    };
    return colorMap[activeColor as keyof typeof colorMap] || colorMap.red;
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {label && <span className="text-[#444444]">{label}</span>}
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div
          className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 
          rounded-full peer 
          peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full 
          peer-checked:after:border-white 
          after:content-[''] 
          after:absolute 
          after:top-[2px] 
          after:start-[2px] 
          after:bg-white 
          after:border-gray-300 
          after:border 
          after:rounded-full 
          after:h-5 
          after:w-5 
          after:transition-all
          ${getActiveColorClasses()}`}
        />
      </label>
    </div>
  );
};

export default ToggleSwitch; 