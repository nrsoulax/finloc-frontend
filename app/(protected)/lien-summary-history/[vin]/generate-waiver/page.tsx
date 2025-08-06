"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Button from '@/components/common/Button/Button';
import ToggleSwitch from '@/components/common/ToggleSwitch/ToggleSwitch';
import { useHeader } from '@/contexts/HeaderContext';
import Image from 'next/image';
import editRedIcon from '@/assets/images/icons/edit-red.png';
import downloadRedIcon from '@/assets/images/icons/download-red.png';
import eyeRedIcon from '@/assets/images/icons/Eye-red.png';
import plusIcon from '@/assets/images/icons/plus.png';

interface WaiverData {
  date: string;
  address: {
    bank: string;
    street: string;
    location: string;
  };
  debtor: {
    name: string;
    registration: string;
  };
  vehicle: {
    description: string;
    make: string;
    year: string;
    model: string;
    serialNumber: string;
  };
  contact: {
    name: string;
    title: string;
    phone: string;
    email: string;
  };
}

const GenerateWaiver: React.FC = () => {
  const { vin } = useParams<{ vin: string }>();
  const router = useRouter();
  const { setBreadcrumb } = useHeader();
  const [isFrenchlanguage, setIsFrenchlanguage] = useState(false);

  // Mock data - replace with actual API call
  const waiverData: WaiverData = {
    date: 'January 24',
    address: {
      bank: 'Canadian Imperial Bank of Commerce',
      street: 'CIBC Square, 81 Bay Street, 16th Floor',
      location: 'Toronto (Ontario) M5J 0E7'
    },
    debtor: {
      name: 'GTL Transportation Inc. / 9404-7800 Quebec Inc.',
      registration: '38134532'
    },
    vehicle: {
      description: 'Tractor Truck',
      make: 'Volvo',
      year: '2019',
      model: 'VNL64T',
      serialNumber: '4V4NC9EH0KN906076'
    },
    contact: {
      name: 'Gladys Pepin',
      title: 'Team Leader - Operations',
      phone: '1 866 634-4562',
      email: 'gladys.pepin@finloc.com'
    }
  };

  useEffect(() => {
    setBreadcrumb({
      items: [
        { label: 'VIN Record List', link: '/lien-process' },
        { label: vin || '', link: `/lien-summary-history/${vin}` },
        { label: 'Lien Summary History', link: `/lien-summary-history/${vin}` },
        { label: 'Generated Waiver', link: undefined }
      ]
    });

    return () => {
      setBreadcrumb(null);
    };
  }, [vin, setBreadcrumb]);

  const handleLanguageChange = (checked: boolean) => {
    setIsFrenchlanguage(checked);
  };

  return (
    <div className="w-full min-h-screen bg-[#FAFAFA] flex flex-col">
      {/* Header Section */}
      <div className="flex items-center justify-between bg-[#f8fafc] border border-dashed border-[#b6c2d9] rounded-t-lg px-8 py-4 mb-2">
        <div className="text-lg font-bold tracking-wide">{vin}</div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            icon={<Image src={editRedIcon} alt="Edit" width={20} height={20} className="w-5 h-5" />}
            onClick={() => router.push(`/lien-summary-history/${vin}/edit-waiver`)}
          >
            Edit Waiver
          </Button>
          <Button
            variant="outline"
            icon={<Image src={downloadRedIcon} alt="Download" width={20} height={20} className="w-5 h-5" />}
          >
            Download
          </Button>
          <Button
            variant="outline"
            icon={<Image src={eyeRedIcon} alt="Eye" width={20} height={20} className="w-5 h-5" />}
            onClick={() => router.push(`/lien-summary-history/${vin}/audit-logs`)}
          >
            View Audit Logs
          </Button>
        </div>
      </div>

      {/* Document Card */}
      <div className="bg-white rounded-b-lg shadow-sm max-w-3xl mx-auto p-10 border border-t-0 border-[#E3E3E3]  mt-0 flex flex-col">
        {/* Date */}
        <div className="text-right mb-4 text-red-500 text-base font-medium">
          {waiverData.date}<sup>th</sup>, 2025
        </div>
        {/* Address */}
        <div className="mb-4 text-red-500 text-base font-medium">
          <div>{waiverData.address.bank}</div>
          <div>{waiverData.address.street}</div>
          <div>{waiverData.address.location}</div>
        </div>
        {/* RE: Section */}
        <div className="mb-2 text-red-500 text-base font-medium">
          <span className="font-bold">RE: </span>
          <span className="underline">Waiver: {waiverData.debtor.name} ("Debtor")</span>
        </div>
        <div className="mb-4 text-red-500 text-base font-medium">
          Registration at PPSA # <span className="underline">{waiverData.debtor.registration}</span>
        </div>
        {/* Main Content */}
        <div className="mb-4 text-[15px] text-black leading-relaxed">
          As security for certain leases made or to be made and/or credit facilities extended or to be extended by Finloc 2000 Inc. ("Finloc") to the Debtor, Finloc has or will obtain rights, title, interests, mortgages, hypothecs, charges or security interests (collectively a "Claim") in or to the property described below and all present and future attachments, accessories and accessions thereto and all spare parts, replacements, substitutions, exchanges and trade-ins therefore and all intangibles and proceeds (as defined by law, including, without limitation, rentals, receivables, arising from the leases and the rents of such movable) relating thereto, including, without limitation, all insurance payments and other indemnities or compensation for loss or damage thereto (the "Collateral").
        </div>
        {/* Vehicle Table */}
        <div className="mb-4">
          <table className="w-full border border-red-500 text-[15px]">
            <thead>
              <tr className="bg-white text-red-500 font-bold">
                <th className="border border-red-500 px-2 py-1">Description</th>
                <th className="border border-red-500 px-2 py-1">Make</th>
                <th className="border border-red-500 px-2 py-1">Year</th>
                <th className="border border-red-500 px-2 py-1">Model</th>
                <th className="border border-red-500 px-2 py-1">Serial number</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-red-500 px-2 py-1 underline text-blue-900">{waiverData.vehicle.description}</td>
                <td className="border border-red-500 px-2 py-1">{waiverData.vehicle.make}</td>
                <td className="border border-red-500 px-2 py-1">{waiverData.vehicle.year}</td>
                <td className="border border-red-500 px-2 py-1">{waiverData.vehicle.model}</td>
                <td className="border border-red-500 px-2 py-1 text-red-500 underline">{waiverData.vehicle.serialNumber}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mb-4 text-[15px] text-black leading-relaxed">
          Finloc wishes to ensure that it will have at all times a first-ranking Claim in the Collateral. Would you kindly agree to the terms provided below by signing and returning this letter to us by fax at <span className="font-bold">418 228-0334</span> or email.
        </div>
        <div className="mb-4 text-[15px] text-black leading-relaxed">
          We appreciate your cooperation in this matter.
        </div>
        {/* Signature Section */}
        <div className="mb-4 text-[15px]">
          <div className="font-bold mb-2">FINLOC 2000 INC.</div>
          <div className="mb-2">By: _________________________</div>
          <div className="mb-1">Name and Title: <span className="font-medium">{waiverData.contact.name}, {waiverData.contact.title}</span></div>
          <div className="mb-1">Phone: <span className="text-blue-700 underline">{waiverData.contact.phone}</span></div>
          <div className="mb-1">E-mail: <a href={`mailto:${waiverData.contact.email}`} className="text-blue-700 underline">{waiverData.contact.email}</a></div>
        </div>
        {/* Acknowledgment Section */}
        <div className="mb-4 text-[15px] text-black leading-relaxed">
          We have not assigned or encumbered the Claim we may have in or to the Collateral and, for good and valuable consideration: We hereby confirm that we have no Claim in or to the Collateral and, to the extent that we have any Claim we hereby release, renounce, waive and disclaim any Claim we may have in or to the Collateral. We agree upon your request to amend or discharge any Claim granted by the Debtor in our favour and any registration made by us against the Debtor so as to discharge the Collateral from any such Claim or registration.
        </div>
        <div className="mb-4 text-[15px] text-black leading-relaxed">
          We agree not to rely on any registration we have made either before or after Finloc has made a registration to claim, for any Claim that we may hold or take at any time hereafter, priority over the Claim of Finloc in or to the Collateral, whether affixed or not.
        </div>
        <div className="mb-4 text-[15px] text-black leading-relaxed">
          This waiver shall be binding upon and shall ensure to the benefit of the parties and their respective successors and assigns.
        </div>
        <div className="font-bold text-[15px] text-red-500 mb-2 mt-2">Acknowledged and accepted by CANADIAN IMPERIAL BANK OF COMMERCE</div>
      </div>
    </div>
  );
};

export default GenerateWaiver; 