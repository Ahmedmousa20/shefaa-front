// One update of the shared drug list
export interface DrugImport {
  creationDate: string;
  // The file's name, or the address of the online source
  source: string;
  added: number;
  updated: number;
  rejected: number;
  // The reason is a translation key
  errors: { row: number; reason: string }[];
}

export interface DrugCatalogStatus {
  // Missing when only files update the list
  sourceUrl?: string;
  lastImport?: DrugImport;
}
