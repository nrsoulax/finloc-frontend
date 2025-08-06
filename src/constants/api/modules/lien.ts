import { Endpoint } from "../config";

export type LienEndpointType =
  | "lienProcess"
  | "createLien"
  | "updateLien"
  | "deleteLien"
  | "getLienById"
  | "lienSummary"
  | "lienHistory"
  | "lienByVin"
  | "exportLien"
  | "bulkUpload";

export const lienEndpoints: Record<LienEndpointType, Endpoint> = {

  lienProcess: {
    url: "vins/",
  },
  createLien: {
    url: "vins/",
  },
  updateLien: {
    url: "lien-process/:id/",
  },
  deleteLien: {
    url: "lien-process/:id/",
  },
  getLienById: {
    url: "lien-process/:id/",
  },
  lienSummary: {
    url: "lien-summary/",
  },
  lienHistory: {
    url: "lien-history/",
  },
  lienByVin: {
    url: "lien-summary/:id/",
  },
  exportLien: {
    url: "lien-process/export/",
  },
  bulkUpload: {
    url: "lien-process/bulk-upload/",
  },
};
