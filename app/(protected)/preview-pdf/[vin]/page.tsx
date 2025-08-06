"use client";

import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useHeader } from '@/contexts/HeaderContext';

const PreviewPDF: React.FC = () => {
  const { vin } = useParams<{ vin: string }>();
  const { setBreadcrumb } = useHeader();

  // This would typically come from an API or state management
  const waiverData = {
    waiverId: 'WVR-CA-2025-00482',
    date: 'January 24',
    address: {
      bank: 'Canadian Imperial Bank of Commerce',
      street: 'CIBC Square, 81 Bay Street, 10th Floor',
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

  return (
    <div className="w-full">
      <div className="bg-white rounded-lg shadow-sm max-w-5xl mx-auto p-8">
        {/* Waiver ID */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-1">Waiver ID</p>
          <p className="p-2 bg-gray-100 rounded-md">{waiverData.waiverId}</p>
        </div>

        {/* Date */}
        <div className="text-right mb-8">
          <p className="text-red-500">{`${waiverData.date}th, 2025`}</p>
        </div>

        {/* Address */}
        <div className="mb-8 text-red-500">
          <p className="mb-2">{waiverData.address.bank}</p>
          <p className="mb-2">{waiverData.address.street}</p>
          <p>{waiverData.address.location}</p>
        </div>

        {/* RE: Section */}
        <div className="mb-8 text-red-500">
          <p className="mb-2">
            RE: <span className="underline">Waiver- {waiverData.debtor.name} ("Debtor")</span>
          </p>
          <p>Registration at PPSA # {waiverData.debtor.registration}</p>
        </div>

        {/* Main Content */}
        <div className="mb-8">
          <p className="mb-6 text-sm leading-relaxed">
            As security for certain leases made or to be made and/or credit facilities extended or to be extended by Finloc 2000 Inc. ("Finloc")
            to the Debtor, Finloc has or will obtain rights, title, interests, mortgages, hypothecs, charges or security interests (collectively a
            "Claim") in or to the property described below and all present and future attachments, accessories and accessions thereto and
            all spare parts, replacements, substitutions, exchanges and trade-ins therefore and all intangibles and proceeds (as defined by
            law, including, without limitation, rentals, receivables, arising from the leases and the rents of such movable) relating thereto,
            including, without limitation, all insurance payments and other indemnities or compensation for loss or damage thereto (the
            "Collateral").
          </p>

          {/* Vehicle Details Table */}
          <table className="w-full mb-6">
            <thead>
              <tr>
                <th className="border border-gray-300 px-4 py-2 text-left font-normal">Description</th>
                <th className="border border-gray-300 px-4 py-2 text-left font-normal">Make</th>
                <th className="border border-gray-300 px-4 py-2 text-left font-normal">Year</th>
                <th className="border border-gray-300 px-4 py-2 text-left font-normal">Model</th>
                <th className="border border-gray-300 px-4 py-2 text-left font-normal">Serial number</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-red-500">
                <td className="border border-gray-300 px-4 py-2">{waiverData.vehicle.description}</td>
                <td className="border border-gray-300 px-4 py-2">{waiverData.vehicle.make}</td>
                <td className="border border-gray-300 px-4 py-2">{waiverData.vehicle.year}</td>
                <td className="border border-gray-300 px-4 py-2">{waiverData.vehicle.model}</td>
                <td className="border border-gray-300 px-4 py-2">{waiverData.vehicle.serialNumber}</td>
              </tr>
            </tbody>
          </table>

          <p className="mb-6 text-sm leading-relaxed">
            Finloc wishes to ensure that it will have at all times a first-ranking Claim in the Collateral. Would you kindly agree to the terms
            provided below by signing and returning this letter to us by fax at 418 228-0334 or email.
          </p>

          <p className="mb-8 text-sm">We appreciate your cooperation in this matter.</p>

          {/* Signature Section */}
          <div className="mb-8">
            <p className="font-bold mb-4">FINLOC 2000 INC.</p>
            <p className="mb-4">By: _________________________</p>
            <div className="space-y-1">
              <p>Name and Title: {waiverData.contact.name}, {waiverData.contact.title}</p>
              <p>Phone: {waiverData.contact.phone}</p>
              <p>E-mail: {waiverData.contact.email}</p>
            </div>
          </div>

          {/* Acknowledgment Section */}
          <div className="mb-8 text-sm leading-relaxed">
            <p className="mb-6">
              We have not assigned or encumbered the Claim we may have in or to the Collateral and, for good and valuable consideration:
              We hereby confirm that we have no Claim in or to the Collateral and, to the extent that we have any Claim we hereby release,
              renounce, waive and disclaim any Claim we may have in or to the Collateral. We agree upon your request to amend or discharge
              any Claim granted by the Debtor in our favour and any registration made by us against the Debtor so as to discharge the
              Collateral from any such Claim or registration.
            </p>

            <p className="mb-6">
              We agree not to rely on any registration we have made either before or after Finloc has made a registration to claim, for any
              Claim that we may hold or take at any time hereafter, priority over the Claim of Finloc in or to the Collateral, whether affixed or
              not.
            </p>

            <p className="mb-8">
              This waiver shall be binding upon and shall ensure to the benefit of the parties and their respective successors and assigns.
            </p>

            <p className="font-bold mb-8 text-red-500">Acknowledged and accepted by CANADIAN IMPERIAL BANK OF COMMERCE</p>

            <div className="flex gap-16 mt-8">
              <div>
                <p className="mb-2">By: _________________________</p>
              </div>
              <div>
                <p className="mb-2">Date: _________________________</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewPDF; 