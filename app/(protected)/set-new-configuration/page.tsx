'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHeader } from '@/contexts/HeaderContext';
import Image from 'next/image';
import infoIcon from '@/assets/images/icons/info.png';
import Button from '../../../components/common/Button/Button';

const eventOptions = [
    { value: '', label: 'Select event' },
    { value: 'lien_summary_creation', label: 'Lien Summary Creation' },
    { value: 'waiver_document_generation', label: 'Waiver Document Generation' },
];

const scopeOptions = [
    { value: '', label: 'Select notifications scope' },
    { value: 'own_actions', label: 'Own Actions Only' },
    { value: 'waiver_generation', label: 'Waiver Document Generation' },
];

export default function SetNewConfigurationPage() {
    const router = useRouter();
    const [event, setEvent] = useState('');
    const [selectedRoles, setSelectedRoles] = useState<{ [role: string]: boolean }>({});
    const [roleScopes, setRoleScopes] = useState<{ [role: string]: string }>({});

    const handleRoleCheck = (role: string) => {
        setSelectedRoles(prev => ({ ...prev, [role]: !prev[role] }));
    };

    const handleScopeChange = (role: string, value: string) => {
        setRoleScopes(prev => ({ ...prev, [role]: value }));
    };

    const inputClasses = 'w-full px-4 py-3 rounded-lg bg-white border border-[#D5D7DA] focus:outline-none focus:ring-1 focus:ring-gray-200 text-gray-600 text-sm font-lexend';

    return (
        <div>
            <div className="bg-white rounded-xl shadow-sm border border-[#E3E3E3] w-full p-8 pb-32">
                {/* Dropdowns */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div>
                        <label className="block text-[#444] text-[14px] font-lexend mb-2">Event</label>
                        <select
                            className="w-full px-4 py-3 rounded-lg bg-white border border-[#D5D7DA] focus:outline-none focus:ring-1 focus:ring-gray-200 text-gray-600 text-sm font-lexend"
                            value={event}
                            onChange={e => setEvent(e.target.value)}
                        >
                            {eventOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className='col-span-3 flex justify-start items-end'>
                        {/* Info text */}
                        <div className="flex items-center gap-2 mb-3">
                            <Image src={infoIcon} alt="Info" width={20} height={20} className='w-5 h-5 min-w-5 min-h-5' />
                            <span className="text-[#A1A1AA] text-[15px] font-lexend">Company Admin receives notifications for all actions by default.</span>
                        </div>
                    </div>
                </div>
                {/* Table-like section */}
                <div className="bg-[#FCFCFC] border border-[#FFD5D5] rounded-xl mb-8">
                    <div className="grid grid-cols-2 font-lexend font-medium text-[16px] text-[#444] bg-[#FFEEEE] rounded-t-xl">
                        <div className="px-6 py-3">Role</div>
                        <div className="px-6 py-3">Notifications Scope</div>
                    </div>
                    {/* Example roles, replace with dynamic if needed */}
                    {['Admin', 'Analyst', 'Viewer'].map(r => (
                        <div key={r} className="grid grid-cols-2 items-center border-t border-[#FFD5D5] px-6 py-3">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={!!selectedRoles[r]}
                                    onChange={() => handleRoleCheck(r)}
                                    className="appearance-none relative w-[20px] h-[20px] rounded-[6px] border border-gray-300 bg-white checked:bg-[#EC1415] checked:border-[#EC1415] cursor-pointer transition-colors duration-200 before:content-[''] before:block before:w-[6px] before:h-[10px] before:border-white before:border-r-2 before:border-b-2 before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-[60%] before:rotate-45 before:opacity-0 checked:before:opacity-100"
                                />
                                <span className="text-[16px] text-[#414651] font-lexend">{r}</span>
                            </label>
                            <div className="relative">
                                <select
                                    className={inputClasses + ' py-2'}
                                    value={roleScopes[r] || ''}
                                    onChange={e => handleScopeChange(r, e.target.value)}
                                >
                                    {scopeOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {/* Fixed action buttons at bottom */}
            <div className="fixed bottom-0 left-0 w-full bg-white shadow-[0_-2px_8px_0_rgba(16,30,54,0.04)] border-t border-[#E3E3E3] py-4 px-8 flex justify-end gap-4 z-30">
                <Button variant="outline" color="white" onClick={() => router.push('/notifications-settings')}>Cancel</Button>
                <Button variant="primary" color="red" onClick={() => router.push('/notifications-settings')}>Set Configuration</Button>
            </div>
        </div>
    );
} 